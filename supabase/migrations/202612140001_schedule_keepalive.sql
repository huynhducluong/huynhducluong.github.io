-- Read the published releases daily through the same public API used by the Website.
-- 19:40 UTC is 02:40 the following day in Asia/Bangkok (UTC+7).

create extension if not exists pg_net with schema extensions;
create extension if not exists pg_cron;

select cron.unschedule(jobid)
from cron.job
where jobname = 'keepalive-daily';

select cron.schedule(
  'keepalive-daily',
  '40 19 * * *',
  $cron$
    with request_headers as (
      select jsonb_build_object(
        'apikey', publishable_key,
        'Authorization', 'Bearer ' || publishable_key
      ) as headers
      from (values ('sb_publishable_SgGfshKSEGYjUJV0sTi1FA_VvG3f-o4')) as config(publishable_key)
    )
    select
      net.http_get(
        url := 'https://xktfazwwenqhsncoovjw.supabase.co/rest/v1/website_releases?select=id&limit=1',
        headers := request_headers.headers,
        timeout_milliseconds := 10000
      ) as website_request_id,
      net.http_get(
        url := 'https://xktfazwwenqhsncoovjw.supabase.co/rest/v1/cv_releases?select=id&limit=1',
        headers := request_headers.headers,
        timeout_milliseconds := 10000
      ) as cv_request_id,
      net.http_get(
        url := 'https://xktfazwwenqhsncoovjw.supabase.co/rest/v1/portfolio_releases?select=id&limit=1',
        headers := request_headers.headers,
        timeout_milliseconds := 10000
      ) as portfolio_request_id
    from request_headers;
  $cron$
);

do $$
begin
  if (select count(*) from cron.job where jobname = 'keepalive-daily') <> 1
    or not exists (
      select 1
      from cron.job
      where jobname = 'keepalive-daily'
        and active
        and schedule = '40 19 * * *'
    )
  then
    raise exception 'keepalive-daily Cron job was not created correctly';
  end if;
end;
$$;
