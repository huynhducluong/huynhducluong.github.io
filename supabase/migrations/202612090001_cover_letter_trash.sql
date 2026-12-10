-- Reversible 30-day Trash for private Cover Letters.
-- Apply after 202610270001_revoke_rpc_default_execute.sql.

alter table public.cover_letters
  add column if not exists deleted_at timestamptz,
  add column if not exists deleted_by uuid references auth.users(id) on delete set null,
  add column if not exists purge_after timestamptz;

alter table public.cover_letters drop constraint if exists cover_letters_trash_state;
alter table public.cover_letters add constraint cover_letters_trash_state check (
  (deleted_at is null and purge_after is null and deleted_by is null)
  or
  (deleted_at is not null and purge_after is not null and purge_after >= deleted_at)
);

create index if not exists cover_letters_trash_purge_idx
on public.cover_letters (purge_after)
where deleted_at is not null;

-- Final and Archived letter content stays immutable. Preserve internal_title
-- as editable library metadata (202610090001). Trash changes only its three
-- columns and the managed updated_at. A Final letter may still become Archived.
create or replace function public.protect_final_cover_letter()
returns trigger language plpgsql set search_path = '' as $$
begin
  if old.status = 'archived' then
    if new.status <> 'archived' then
      raise exception 'Archived cover letters are immutable';
    end if;
    if (to_jsonb(new) - array['internal_title', 'updated_at', 'deleted_at', 'deleted_by', 'purge_after']) is distinct from
       (to_jsonb(old) - array['internal_title', 'updated_at', 'deleted_at', 'deleted_by', 'purge_after']) then
      raise exception 'Archived cover letters are immutable';
    end if;
  end if;

  if old.status = 'final' then
    if new.status not in ('final', 'archived') then
      raise exception 'Final cover letters may only be archived';
    end if;
    if (to_jsonb(new) - array['status', 'internal_title', 'updated_at', 'deleted_at', 'deleted_by', 'purge_after']) is distinct from
       (to_jsonb(old) - array['status', 'internal_title', 'updated_at', 'deleted_at', 'deleted_by', 'purge_after']) then
      raise exception 'Final cover letter content is immutable';
    end if;
  end if;

  return new;
end;
$$;

-- A stale browser tab must not be able to edit a Draft after another tab has
-- moved it to Trash. finalize_cover_letter_draft calls this function first, so
-- the same guard also blocks finalizing a trashed Draft.
create or replace function public.save_cover_letter_draft(
  p_letter_id uuid,
  p_letter jsonb,
  p_project_ids text[],
  p_tool_ids text[]
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_portfolio_admin() then raise exception 'Portfolio admin access is required'; end if;
  update public.cover_letters set
    internal_title = p_letter->>'internal_title', company_name = p_letter->>'company_name',
    position_title = p_letter->>'position_title', recipient_name = p_letter->>'recipient_name',
    recipient_title = p_letter->>'recipient_title', company_address = p_letter->>'company_address',
    application_date = coalesce(nullif(p_letter->>'application_date', '')::date, current_date),
    salutation = p_letter->>'salutation', opening_paragraph = p_letter->>'opening_paragraph',
    fit_paragraph = p_letter->>'fit_paragraph', company_paragraph = p_letter->>'company_paragraph',
    closing_paragraph = p_letter->>'closing_paragraph', sign_off = p_letter->>'sign_off',
    private_notes = p_letter->>'private_notes', theme_id = p_letter->>'theme_id',
    theme_primary = p_letter->>'theme_primary', theme_accent = p_letter->>'theme_accent'
  where id = p_letter_id and status = 'draft' and deleted_at is null;
  if not found then raise exception 'Active Draft cover letter was not found'; end if;
  perform public.replace_cover_letter_evidence(p_letter_id, p_project_ids, p_tool_ids);
  return p_letter_id;
end;
$$;

revoke all on function public.save_cover_letter_draft(uuid, jsonb, text[], text[]) from public, anon;
grant execute on function public.save_cover_letter_draft(uuid, jsonb, text[], text[]) to authenticated;

-- Direct deletion is replaced by the authenticated purge RPC below.
drop policy if exists "admins delete draft cover letters" on public.cover_letters;

create or replace function public.move_admin_item_to_trash(target_type text, target_id text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_portfolio_admin() then
    raise exception 'Portfolio admin access is required';
  end if;

  if target_type = 'project' then
    update public.projects
    set deleted_from_status = status,
        status = 'draft',
        deleted_at = now(),
        deleted_by = (select auth.uid()),
        purge_after = now() + interval '30 days'
    where id = target_id and deleted_at is null;
  elsif target_type = 'tool' then
    update public.automation_tools
    set deleted_from_status = status,
        status = 'draft',
        deleted_at = now(),
        deleted_by = (select auth.uid()),
        purge_after = now() + interval '30 days'
    where id = target_id and deleted_at is null;
  elsif target_type = 'cover_letter' then
    update public.cover_letters
    set deleted_at = now(),
        deleted_by = (select auth.uid()),
        purge_after = now() + interval '30 days'
    where id = target_id::uuid and deleted_at is null;
  else
    raise exception 'Unsupported admin item type: %', target_type;
  end if;

  if not found then
    raise exception 'Active % was not found', target_type;
  end if;
end;
$$;

create or replace function public.restore_admin_item_from_trash(target_type text, target_id text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_portfolio_admin() then
    raise exception 'Portfolio admin access is required';
  end if;

  if target_type = 'project' then
    update public.projects
    set status = 'draft',
        deleted_at = null,
        deleted_by = null,
        purge_after = null,
        deleted_from_status = null
    where id = target_id and deleted_at is not null;
  elsif target_type = 'tool' then
    update public.automation_tools
    set status = 'draft',
        deleted_at = null,
        deleted_by = null,
        purge_after = null,
        deleted_from_status = null
    where id = target_id and deleted_at is not null;
  elsif target_type = 'cover_letter' then
    update public.cover_letters
    set deleted_at = null,
        deleted_by = null,
        purge_after = null
    where id = target_id::uuid and deleted_at is not null;
  else
    raise exception 'Unsupported admin item type: %', target_type;
  end if;

  if not found then
    raise exception 'Trashed % was not found', target_type;
  end if;
end;
$$;

create or replace function public.purge_admin_item(target_type text, target_id text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_portfolio_admin() then
    raise exception 'Portfolio admin access is required';
  end if;

  if target_type = 'project' then
    delete from public.projects where id = target_id and deleted_at is not null;
  elsif target_type = 'tool' then
    delete from public.automation_tools where id = target_id and deleted_at is not null;
  elsif target_type = 'cover_letter' then
    delete from public.cover_letters where id = target_id::uuid and deleted_at is not null;
  else
    raise exception 'Unsupported admin item type: %', target_type;
  end if;

  if not found then
    raise exception 'Trashed % was not found', target_type;
  end if;
end;
$$;

revoke all on function public.move_admin_item_to_trash(text, text) from public, anon;
revoke all on function public.restore_admin_item_from_trash(text, text) from public, anon;
revoke all on function public.purge_admin_item(text, text) from public, anon;
grant execute on function public.move_admin_item_to_trash(text, text) to authenticated;
grant execute on function public.restore_admin_item_from_trash(text, text) to authenticated;
grant execute on function public.purge_admin_item(text, text) to authenticated;

grant select, delete on table public.cover_letters to service_role;

notify pgrst, 'reload schema';
