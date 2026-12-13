import { normalizeWebsiteRuntimeData } from "../services/websiteRepository";
import { renderPreservingScroll, type LoadPublicDataOptions } from "../shared/loadState";
import type { WebsiteRuntimeData } from "../types/website";

export const websiteSnapshot = (
  render: (data: WebsiteRuntimeData) => void,
  redirect?: (data: WebsiteRuntimeData) => boolean,
): NonNullable<LoadPublicDataOptions<WebsiteRuntimeData>["snapshot"]> => ({
  kind: "website",
  normalize: normalizeWebsiteRuntimeData,
  version: (data) => data.content.version,
  onRefresh: (data) => renderPreservingScroll(() => render(data)),
  redirect,
});
