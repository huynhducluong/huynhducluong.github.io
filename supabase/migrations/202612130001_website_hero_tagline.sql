alter table public.website_content add column if not exists hero_tagline jsonb;

-- Preserve the publish transaction and access check from 202610050003.
create or replace function public.publish_website(p_version text, p_payload jsonb)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  content jsonb := p_payload->'content';
  release_id uuid;
begin
  if not public.is_portfolio_admin() then raise exception 'Portfolio admin access is required'; end if;
  if content is null or jsonb_typeof(content) <> 'object' then raise exception 'Website payload is invalid'; end if;
  insert into public.website_content (
    id, version, seo_title, seo_description, navigation, hero_eyebrow, hero_tagline, focus,
    specialization, expertise_title, experience_title, projects_title, automation_title,
    projects_page, tools_page, contact_kicker, contact_title, footer_text,
    theme, content_selection, sections
  ) values (
    'primary', p_version, content->'seoTitle', content->'seoDescription',
    '{"expertise":{"en":"Expertise","vi":"Chuyên môn"},"experience":{"en":"Experience","vi":"Kinh nghiệm"},"projects":{"en":"Projects","vi":"Dự án"},"automation":{"en":"Automation","vi":"Tự động hóa"}}'::jsonb,
    content->'heroEyebrow', content->'heroTagline', content->'focus', content->'specialization',
    content->'expertiseTitle', content->'experienceTitle', content->'projectsTitle',
    content->'automationTitle', content->'projectsPage', content->'toolsPage',
    content->'contactKicker', content->'contactTitle', content->'footerText',
    content->'theme', content->'contentSelection', content->'sections'
  )
  on conflict (id) do update set
    version = excluded.version, seo_title = excluded.seo_title,
    seo_description = excluded.seo_description, hero_eyebrow = excluded.hero_eyebrow,
    hero_tagline = excluded.hero_tagline,
    focus = excluded.focus, specialization = excluded.specialization,
    expertise_title = excluded.expertise_title, experience_title = excluded.experience_title,
    projects_title = excluded.projects_title, automation_title = excluded.automation_title,
    projects_page = excluded.projects_page, tools_page = excluded.tools_page,
    contact_kicker = excluded.contact_kicker, contact_title = excluded.contact_title,
    footer_text = excluded.footer_text, theme = excluded.theme,
    content_selection = excluded.content_selection, sections = excluded.sections;
  insert into public.website_releases (version, payload, published_by)
  values (p_version, p_payload, (select auth.uid()))
  returning id into release_id;
  return release_id;
end;
$$;

-- Reassert the anonymous restriction from 202610270001.
revoke execute on function public.publish_website(text, jsonb) from anon;
