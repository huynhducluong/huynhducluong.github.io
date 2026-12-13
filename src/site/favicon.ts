import { isHexColor } from "../themes/documentThemes";
import { logoSvg } from "./logo";
import { isWebsitePreviewUrl } from "./publicDetails";

export const updateWebsiteFavicon = (primary: string, view: Window = window): void => {
  if (!isHexColor(primary) || view.self !== view.top || isWebsitePreviewUrl(new URL(view.location.href))) return;
  const icon = view.document.querySelector<HTMLLinkElement>('link[rel="icon"][type="image/svg+xml"]');
  if (!icon) return;
  const href = `data:image/svg+xml,${encodeURIComponent(logoSvg({ background: primary }))}`;
  if (icon.getAttribute("href") !== href) icon.setAttribute("href", href);
};
