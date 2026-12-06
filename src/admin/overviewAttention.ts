import { escapeHtml } from "../shared/format";
import type { PublicationStatus } from "../types/portfolio";

export interface OverviewAttentionItem {
  id: string;
  type: "project" | "tool";
  name: string;
  slug: string;
  status: PublicationStatus;
}

export type OverviewImageAttention =
  | { kind: "unchecked" }
  | { kind: "heavy"; count: number }
  | { kind: "healthy"; message?: string };

export interface OverviewAttentionMarkup {
  count: number;
  empty: boolean;
  footerMarkup: string;
  listMarkup: string;
}

export const contentStatusLabel = (status: PublicationStatus): string =>
  status === "published" ? "Ready" : status.charAt(0).toUpperCase() + status.slice(1);

export const overviewAttentionEmptyStateMarkup =
  '<div class="admin-empty-state"><span aria-hidden="true">&#10003;</span><div><strong>Everything is ready</strong><small>No draft content or images need attention.</small></div></div>';

export const imageAttentionCopy = (count: number): { label: string; title: string } => ({
  label: `${count} heavy ${count === 1 ? "image" : "images"}`,
  title: `${count} heavy ${count === 1 ? "image needs" : "images need"} optimizing`,
});

const renderContentItem = (item: OverviewAttentionItem): string =>
  `<button type="button" data-select-item="${escapeHtml(item.id)}" data-item-type="${item.type}"><span><strong title="${escapeHtml(item.name)}">${escapeHtml(item.name)}</strong><small title="${escapeHtml(item.slug)}">${escapeHtml(item.slug)}</small></span><span class="status status--${item.status}">${contentStatusLabel(item.status)}</span></button>`;

const renderImageItem = (state: Exclude<OverviewImageAttention, { kind: "healthy" }>): string => {
  const heavy = state.kind === "heavy";
  const title = heavy ? imageAttentionCopy(state.count) : { label: "Images not checked", title: "Images not checked" };
  const action = heavy ? "Optimize images" : "Check images";
  const description = heavy ? "Heavy images use bandwidth." : "Large files slow pages.";
  const descriptionTitle = "Large images slow the website and use Supabase bandwidth.";
  return `<button type="button" data-image-optimization data-images-${heavy ? "optimize" : "check"} aria-label="${action}"><span><strong data-images-title title="${title.title}">${title.label}</strong><small data-images-status role="status" aria-live="polite" title="${descriptionTitle}">${description}</small></span><span class="button${heavy ? "" : " button--secondary"}" data-images-action aria-hidden="true">${action}</span></button>`;
};

export const renderOverviewAttention = (
  items: OverviewAttentionItem[],
  imageState: OverviewImageAttention,
): OverviewAttentionMarkup => {
  const imageMarkup = imageState.kind === "healthy" ? "" : renderImageItem(imageState);
  const count = items.length + (imageMarkup ? 1 : 0);
  const message = imageState.kind === "healthy" ? imageState.message ?? "Images are optimized." : "";
  return {
    count,
    empty: count === 0,
    footerMarkup: message
      ? `<p class="admin-field-hint" data-images-healthy-status role="status" aria-live="polite">${escapeHtml(message)}</p>`
      : "",
    listMarkup: count ? `${items.map(renderContentItem).join("")}${imageMarkup}` : overviewAttentionEmptyStateMarkup,
  };
};
