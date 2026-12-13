-- GD3-84: make restore work when new tables have no default Data API grants.
-- Public-site, Admin and RPC callers are covered by the existing grants.
grant select, insert, update, delete on table
  public.automation_tools,
  public.cover_letter_projects,
  public.cover_letter_tools,
  public.cover_letters,
  public.credential_assets,
  public.credential_media_crops,
  public.cv_content,
  public.cv_releases,
  public.portfolio_content,
  public.portfolio_releases,
  public.professional_credentials,
  public.professional_profile,
  public.profile_document_releases,
  public.profile_documents,
  public.profile_photos,
  public.project_image_crops,
  public.project_images,
  public.project_media_crops,
  public.projects,
  public.tool_images,
  public.tool_media_crops,
  public.website_content,
  public.website_releases
to service_role;
