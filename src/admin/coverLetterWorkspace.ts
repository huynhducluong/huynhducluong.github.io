import { createCoverLetterDraft, resolveCoverLetterSender } from "../cover-letter/defaults";
import { coverLetterCardSubtitle } from "./coverLetterCardSubtitle";
import { openPreviewLinksInNewTab } from "../shared/previewLinks";
import { renderCoverLetterMarkup } from "../cover-letter/renderCoverLetter";
import { coverLetterOverflows, coverLetterPageFitWarnings, measureCoverLetterWordsLeft, validateCoverLetter } from "../cover-letter/validation";
import {
  archiveCoverLetter,
  createCoverLetter,
  duplicateCoverLetter,
  finalizeCoverLetter,
  listCoverLetterEvidence,
  listCoverLetters,
  listTrashedCoverLetters,
  moveCoverLetterToTrash,
  purgeCoverLetter,
  renameCoverLetter,
  restoreCoverLetterFromTrash,
  updateCoverLetterDraft,
} from "../services/coverLetterRepository";
import { escapeHtml } from "../shared/format";
import { loadProfessionalProfile } from "../services/websiteRepository";
import { applyDocumentTheme, createCustomDocumentTheme, findDocumentTheme } from "../themes/documentThemes";
import type { CoverLetterEvidenceOption, CoverLetterInput, CoverLetterRecord, CoverLetterSenderSnapshot, CoverLetterStatus } from "../types/coverLetter";
import type { ProfessionalProfileContent } from "../types/website";
import { renderDocumentThemeFields } from "./documentThemeFields";
import {
  formatAdminDate,
  renderAdminDocumentHeader,
  bindAdminDialogBackdropClose,
  renderAdminFieldLabel,
  renderAdminPreviewToolbar,
  renderAdminSectionCard,
  renderAdminSelectionHeading,
  renderAdminWorkspaceState,
  setButtonBusy,
  bindAdminSelectionCounts,
  adminChevronIcon,
  adminCloseIcon,
} from "./ui";
import { confirmAdmin } from "./confirmDialog";
import { readAdminRoute, updateAdminRoute } from "./adminRoute";
import { requestAdminText } from "./textInputDialog";
import { activeCoverLetterRecords, coverLetterTrashCount, trashedCoverLetterRecords } from "./coverLetterTrash";
import {
  bindPreviewZoom,
  createPreviewZoomState,
  renderPreviewZoomControls,
  type PreviewZoomController,
} from "./previewZoom";

type CoverLetterFilter = CoverLetterStatus | "all";
type CoverLetterEditorTab = "content" | "evidence" | "appearance" | "notes";
type MessageKind = "info" | "error" | "success";

interface WorkspaceCallbacks {
  rerender: () => void;
  setDirty: (value: boolean) => void;
  notify: (text: string, kind?: MessageKind) => void;
}

let records: CoverLetterRecord[] = [];
let trashRecords: CoverLetterRecord[] = [];
let projects: CoverLetterEvidenceOption[] = [];
let tools: CoverLetterEvidenceOption[] = [];
let filter: CoverLetterFilter = "all";
let search = "";
let record: CoverLetterRecord | null = null;
let letter: CoverLetterInput = createCoverLetterDraft();
let editorOpen = false;
let dirty = false;
let loaded = false;
let loading: Promise<void> | null = null;
let loadError = "";
let stale = false;
let trashStale = false;
let trashLoaded = false;
let trashLoading: Promise<void> | null = null;
let editorTab: CoverLetterEditorTab = "content";
let previewZoom = createPreviewZoomState();
let previewZoomController: PreviewZoomController | undefined;
let sharedSender: CoverLetterSenderSnapshot = resolveCoverLetterSender();
const lastOpenedStorageKey = "hdl-admin-cover-letter-last-opened";

export const updateCoverLetterSharedProfile = (professional: ProfessionalProfileContent): void => {
  sharedSender = resolveCoverLetterSender(professional.profile);
};

const base = import.meta.env.BASE_URL;
const status = (): CoverLetterStatus => record?.status ?? "draft";
const locked = (): boolean => Boolean(record && record.status !== "draft");
const disabled = (): string => locked() ? " disabled" : "";
const fieldValue = (name: keyof CoverLetterInput): string => escapeHtml(String(letter[name]));

export const renderCoverLetterInput = (label: string, name: keyof CoverLetterInput, type = "text", required = false, hint = ""): string =>
  `<label>${renderAdminFieldLabel(label, required)}<input name="${name}" type="${type}" value="${fieldValue(name)}"${required ? " required" : ""}${disabled()}>${hint ? `<small class="admin-field-hint">${escapeHtml(hint)}</small>` : ""}</label>`;

const input = renderCoverLetterInput;

const textarea = (label: string, name: keyof CoverLetterInput, rows: number, required = false): string =>
  `<label>${renderAdminFieldLabel(label, required)}<textarea name="${name}" rows="${rows}"${required ? " required" : ""}${disabled()}>${fieldValue(name)}</textarea></label>`;

const syncUrl = (id?: string): void => {
  updateAdminRoute({ view: "cover-letters", item: id ?? (editorOpen ? "new" : null), tab: editorOpen ? editorTab : null });
};

const upsertLocalRecord = (next: CoverLetterRecord): void => {
  records = [next, ...records.filter((item) => item.id !== next.id)]
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
};

const rememberedRecordId = (): string => {
  try {
    return window.localStorage.getItem(lastOpenedStorageKey) ?? "";
  } catch {
    return "";
  }
};

const rememberRecord = (id: string): void => {
  try {
    window.localStorage.setItem(lastOpenedStorageKey, id);
  } catch {
    // The workspace remains functional when browser storage is unavailable.
  }
};

const forgetRecord = (id: string): void => {
  try {
    if (window.localStorage.getItem(lastOpenedStorageKey) === id) {
      window.localStorage.removeItem(lastOpenedStorageKey);
    }
  } catch {
    // The workspace remains functional when browser storage is unavailable.
  }
};

const preferredRecord = (): CoverLetterRecord | null => {
  const rememberedId = rememberedRecordId();
  return records.find((item) => item.id === rememberedId && item.status !== "archived")
    ?? records.find((item) => item.status === "draft")
    ?? records.find((item) => item.status === "final")
    ?? null;
};

const selectRecord = (selected: CoverLetterRecord): void => {
  record = selected;
  letter = structuredClone(selected);
  editorOpen = true;
  dirty = false;
  const routeTab = readAdminRoute().tab;
  editorTab = routeTab === "content" || routeTab === "evidence" || routeTab === "appearance" || routeTab === "notes" ? routeTab : "content";
  previewZoom = createPreviewZoomState();
  rememberRecord(selected.id);
};

export const ensureCoverLetterWorkspace = async (): Promise<void> => {
  if (loaded && !stale) return;
  if (loading) return loading;
  loadError = "";
  loading = (async () => {
    try {
      const [letterRecords, deletedRecords, evidence, professional] = await Promise.all([listCoverLetters(), listTrashedCoverLetters(), listCoverLetterEvidence(), loadProfessionalProfile()]);
      projects = evidence.projects;
      tools = evidence.tools;
      const activeProjectIds = new Set(projects.map((item) => item.id));
      const activeToolIds = new Set(tools.map((item) => item.id));
      records = activeCoverLetterRecords(letterRecords).map((item) => ({
        ...item,
        projectIds: item.projectIds.filter((id) => activeProjectIds.has(id)),
        toolIds: item.toolIds.filter((id) => activeToolIds.has(id)),
      }));
      trashRecords = trashedCoverLetterRecords(deletedRecords);
      updateCoverLetterSharedProfile(professional);
      const route = readAdminRoute();
      const requestedId = route.item;
      const requested = requestedId ? records.find((item) => item.id === requestedId) : null;
      const initialRecord = requested ?? preferredRecord();
      if (requestedId === "new") {
        record = null;
        letter = createCoverLetterDraft();
        editorOpen = true;
        dirty = false;
        editorTab = route.tab === "evidence" || route.tab === "appearance" || route.tab === "notes" ? route.tab : "content";
        syncUrl();
      } else if (initialRecord) {
        selectRecord(initialRecord);
        syncUrl(initialRecord.id);
      }
      loaded = true;
      stale = false;
      trashStale = false;
      trashLoaded = true;
      loadError = "";
    } catch (error) {
      loadError = error instanceof Error ? error.message : "Cover letters could not be loaded.";
    } finally {
      loading = null;
    }
  })();
  return loading;
};

export const coverLetterSummary = (): { loaded: boolean; total: number; drafts: number; final: number; trash: number } => ({
  loaded,
  total: records.length,
  drafts: records.filter((item) => item.status === "draft").length,
  final: records.filter((item) => item.status === "final").length,
  trash: coverLetterTrashCount(trashRecords),
});

export const ensureCoverLetterTrash = async (): Promise<void> => {
  if (trashLoaded && !trashStale) return;
  if (trashLoading) return trashLoading;
  trashLoading = listTrashedCoverLetters()
    .then((items) => {
      trashRecords = trashedCoverLetterRecords(items);
      trashStale = false;
      trashLoaded = true;
    })
    .finally(() => { trashLoading = null; });
  return trashLoading;
};

export const coverLetterTrashRecords = (): CoverLetterRecord[] => [...trashRecords];

export const restoreCoverLetterTrashItem = async (id: string): Promise<void> => {
  await restoreCoverLetterFromTrash(id);
  stale = true;
  trashStale = true;
};

export const purgeCoverLetterTrashItem = async (id: string): Promise<void> => {
  await purgeCoverLetter(id);
  trashRecords = trashRecords.filter((item) => item.id !== id);
  stale = true;
};

const visibleRecords = (): CoverLetterRecord[] => {
  const query = search.trim().toLowerCase();
  return records.filter((item) => {
    if (filter !== "all" && item.status !== filter) return false;
    if (!query) return true;
    return [item.internalTitle, item.companyName, item.positionTitle].some((value) => value.toLowerCase().includes(query));
  });
};

const recordList = (): string => {
  const visible = visibleRecords();
  if (!records.length) return '<li class="admin-empty">No cover letters yet.</li>';
  if (!visible.length) return '<li class="admin-empty">No cover letters match this view.</li>';
  return visible.map((item) => {
    const subtitle = escapeHtml(coverLetterCardSubtitle(item));
    return `
      <li class="admin-content-item admin-content-item--document ${record?.id === item.id ? "is-selected" : ""}">
        <button class="admin-content-item__select" type="button" data-cl-select="${escapeHtml(item.id)}" aria-pressed="${record?.id === item.id}">
          <strong title="${escapeHtml(item.internalTitle)}">${escapeHtml(item.internalTitle)}</strong>
          ${subtitle ? `<small title="${subtitle}">${subtitle}</small>` : ""}
          <small>Updated ${formatAdminDate(item.updatedAt)}</small>
        </button>
        <div class="admin-content-item__meta"><span class="status status--${item.status}">${item.status}</span></div>
      </li>`;
  }).join("");
};

const tabButton = (tab: CoverLetterEditorTab, label: string): string =>
  `<button type="button" role="tab" data-cl-tab="${tab}" aria-selected="${editorTab === tab}" class="${editorTab === tab ? "is-active" : ""}">${label}</button>`;

const panelState = (tab: CoverLetterEditorTab): string => editorTab === tab ? "" : "hidden";

const evidenceChecks = (items: CoverLetterEvidenceOption[], name: "projectIds" | "toolIds"): string => {
  if (!items.length) return '<p class="admin-empty">No records available.</p>';
  return items
    .map((item) => `<label class="evidence-option admin-selection-card admin-selection-card--single"><input type="checkbox" name="${name}" value="${escapeHtml(item.id)}" data-selection-count-item data-selection-primary ${letter[name].includes(item.id) ? "checked" : ""}${disabled()}><span data-selection-content><strong title="${escapeHtml(item.name)}">${escapeHtml(item.name)}</strong><small>${escapeHtml(item.status)}</small></span></label>`)
    .join("");
};

const collectionView = (): string => `
  <aside id="cover-letter-library" class="admin-cl-collection"${editorOpen ? ' data-cl-library-drawer role="dialog" aria-label="Cover letter library" aria-hidden="true" inert' : ""}>
    <div class="admin-collection__heading"><div><small>Applications</small><h2>Cover letters <span>${records.length}</span></h2></div><div class="admin-collection__heading-actions">${records.length ? '<button class="button admin-action-new" type="button" data-cl-new>+ New</button>' : ""}${editorOpen ? `<button class="admin-drawer-close" type="button" data-cl-library-close aria-label="Close cover letter library" title="Close">${adminCloseIcon}</button>` : ""}</div></div>
    <div class="admin-list-controls">
      <label class="admin-search"><span class="sr-only">Search cover letters</span><input type="search" placeholder="Search company, role or title..." value="${escapeHtml(search)}" data-cl-search></label>
      <div class="admin-filter-row" aria-label="Cover letter status">${(["all", "draft", "final", "archived"] as CoverLetterFilter[]).map((item) => `<button type="button" data-cl-filter="${item}" class="${filter === item ? "is-active" : ""}" aria-pressed="${filter === item}">${item}</button>`).join("")}</div>
    </div>
    <div class="admin-collection__scroll"><ul class="admin-content-list" data-cl-list>${recordList()}</ul></div>
  </aside>`;

const emptyWorkspace = (): string => {
  if (records.length) {
    const recent = preferredRecord() ?? records[0];
    return `
      <section class="admin-cl-empty admin-cl-empty--selection" data-state="empty" role="status">
        <div><p class="section-kicker">Applications</p><h1>Select a cover letter</h1><p>Choose a letter from the list or continue with the most recently updated application.</p></div>
        <article class="admin-cl-recent">
          <div><span>Recently updated</span><strong>${escapeHtml(recent.internalTitle)}</strong><small>${escapeHtml(recent.positionTitle || "Position not set")} · ${escapeHtml(recent.companyName || "Company not set")} · ${formatAdminDate(recent.updatedAt)}</small></div>
          <button class="button" type="button" data-cl-select="${escapeHtml(recent.id)}">Open letter</button>
        </article>
        <p class="admin-cl-empty__hint">Use <strong>+ New</strong> in the sidebar to start another application.</p>
      </section>`;
  }

  return `
    <section class="admin-cl-empty admin-cl-empty--onboarding" data-state="empty" role="status">
      <div><p class="section-kicker">Applications</p><h1>Cover letter workspace</h1><p>Create tailored one-page letters using the same profile, projects and automation tools managed in this Admin.</p></div>
      <ol class="admin-cl-steps">
        <li><span>1</span><div><strong>Application</strong><small>Add the company, role and recipient.</small></div></li>
        <li><span>2</span><div><strong>Content & evidence</strong><small>Tailor the message with verified experience.</small></div></li>
        <li><span>3</span><div><strong>Review & finalize</strong><small>Check the A4 preview and lock the release.</small></div></li>
      </ol>
      <div class="admin-cl-empty__actions"><button class="button" type="button" data-cl-new>Create cover letter</button><p>Your Professional Profile provides the reusable sender details.</p></div>
    </section>`;
};

const editorView = (): string => {
  const isLocked = locked();
  const validation = validateCoverLetter(letter);
  const validationContent = validation.errors.length || validation.warnings.length
    ? `${validation.errors.length ? `<h3>Errors</h3><ul class="is-error">${validation.errors.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>` : ""}${validation.warnings.length ? `<h3>Warnings</h3><ul>${validation.warnings.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>` : ""}`
    : "<p>Required content is ready for final review.</p>";
  const zoomControls = renderPreviewZoomControls(previewZoom);
  const previewToolbar = renderAdminPreviewToolbar({
    title: isLocked ? "Cover Letter snapshot" : "Cover Letter preview",
    meta: `A4 · <span data-cl-word-count>${validation.wordCount} words</span> · <span data-cl-fit-state>Checking page…</span> · <button type="button" class="admin-preview-status" data-cl-validation-open data-kind="${validation.errors.length ? "error" : validation.warnings.length ? "warning" : "success"}" aria-haspopup="dialog" aria-controls="cover-letter-validation-dialog"><span data-cl-validation-count>${validation.errors.length ? `${validation.errors.length} error${validation.errors.length === 1 ? "" : "s"}` : validation.warnings.length ? `${validation.warnings.length} warning${validation.warnings.length === 1 ? "" : "s"}` : "Ready"}</span></button>`,
    controls: zoomControls,
  });
  return `
    <section class="admin-document-workspace" data-cover-letter-workspace>
      ${renderAdminDocumentHeader({
        eyebrow: "Applications",
        title: letter.internalTitle || "Untitled cover letter",
        titleContent: `<button class="admin-document-title-switcher" type="button" data-cl-library-open aria-haspopup="dialog" aria-controls="cover-letter-library" aria-expanded="false" aria-label="Switch cover letter. Current letter: ${escapeHtml(letter.internalTitle || "Untitled cover letter")}"><span class="admin-document-title-switcher__label" title="${escapeHtml(letter.internalTitle || "Untitled cover letter")}">${escapeHtml(letter.internalTitle || "Untitled cover letter")}</span><span class="admin-document-title-switcher__icon" aria-hidden="true">${adminChevronIcon}</span></button>`,
        meta: `<span class="status status--${status()}">${status()}</span><span class="admin-document-meta__detail">${record ? `Updated ${formatAdminDate(record.updatedAt)}` : "New application"}</span>`,
        saveState: `<span data-cl-dirty-state data-dirty="${dirty}" aria-live="polite">${dirty ? "Unsaved changes" : isLocked ? "Locked" : "Saved"}</span>`,
        moreActions: record ? `<details class="admin-document-more"><summary>More</summary><div><button type="button" data-cl-print>Print / PDF</button><button type="button" data-cl-rename>Rename</button>${record.status === "final" ? '<button type="button" data-cl-archive>Archive</button>' : ""}<button class="admin-danger" type="button" data-cl-trash>Move to Trash</button></div></details>` : "",
        saveActions: isLocked ? "" : '<button class="button button--secondary admin-action-save" type="submit" form="admin-cover-letter-form">Save draft</button>',
        primaryActions: isLocked ? '<button class="button admin-action-publish" type="button" data-cl-duplicate>Duplicate as draft</button>' : '<button class="button admin-action-publish" type="button" data-cl-finalize>Finalize</button>',
      })}
      ${isLocked ? '<div class="admin-document-lock admin-document-lock--final" role="status"><span class="admin-document-lock__icon" aria-hidden="true"><svg viewBox="0 0 16 16" focusable="false"><rect x="3.5" y="7" width="9" height="6.5" rx="1.5"/><path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2"/></svg></span><span class="admin-document-lock__copy"><strong>Final content is locked.</strong><span>Duplicate as draft to make changes.</span></span></div>' : ""}
      <div class="admin-document-layout">
        <section class="admin-cover-letter-form admin-document-editor">
          <nav class="admin-document-tabs" role="tablist" aria-label="Cover letter sections">${tabButton("content", "Content")}${tabButton("evidence", "Evidence")}${tabButton("appearance", "Appearance")}${tabButton("notes", "Notes")}</nav>
          <form id="admin-cover-letter-form" data-cl-form>
            <section class="admin-editor-panel" data-cl-panel="content" ${panelState("content")}>
              ${renderAdminSectionCard({
                title: "Application details",
                note: "Identify the role, company and recipient.",
                content: `<div class="admin-form-grid admin-cl-application-grid">${input("Company name", "companyName", "text", true)}${input("Position title", "positionTitle", "text", true, "Used for the PDF file name. Not printed.")}${input("Application date", "applicationDate", "date", true)}${input("Recipient name", "recipientName")}${input("Recipient title", "recipientTitle")}${input("Salutation", "salutation", "text", true)}</div>
                  ${textarea("Company address", "companyAddress", 3)}`,
              })}
              ${renderAdminSectionCard({
                title: "Letter body",
                note: "Keep claims factual and use the preview to check available space.",
                content: `${textarea("Opening paragraph", "openingParagraph", 5, true)}
                  ${textarea("Experience and fit", "fitParagraph", 7, true)}
                  ${textarea("Why this company", "companyParagraph", 6, true)}
                  ${textarea("Closing paragraph", "closingParagraph", 5, true)}
                  ${input("Sign-off", "signOff", "text", true)}`,
              })}
            </section>
            <section class="admin-editor-panel" data-cl-panel="evidence" ${panelState("evidence")}>
              ${renderAdminSectionCard({
                title: "Supporting evidence",
                note: "Private references; order follows the source libraries.",
                className: "admin-cl-evidence-card",
                content: `<div class="admin-cl-evidence">
                  <section data-selection-group data-selection-mode="selected">${renderAdminSelectionHeading({ title: "Projects", mode: "selected", selected: projects.filter((item) => letter.projectIds.includes(item.id)).length, total: projects.length })}<div class="evidence-grid">${evidenceChecks(projects, "projectIds")}</div></section>
                  <section data-selection-group data-selection-mode="selected">${renderAdminSelectionHeading({ title: "Automation tools", mode: "selected", selected: tools.filter((item) => letter.toolIds.includes(item.id)).length, total: tools.length })}<div class="evidence-grid">${evidenceChecks(tools, "toolIds")}</div></section>
                </div>`,
              })}
            </section>
            <section class="admin-editor-panel" data-cl-panel="appearance" ${panelState("appearance")}>
              ${renderAdminSectionCard({
                title: "Cover Letter appearance",
                note: "Draft colors; finalized letters keep their theme.",
                content: renderDocumentThemeFields({
                  theme: letter.theme,
                  names: { preset: "themePreset", primary: "themePrimary", accent: "themeAccent" },
                  disabled: isLocked,
                }),
              })}
            </section>
            <section class="admin-editor-panel" data-cl-panel="notes" ${panelState("notes")}>
              ${renderAdminSectionCard({ title: "Private notes", note: "Visible only in Admin and never printed.", content: textarea("Notes", "privateNotes", 10) })}
            </section>
          </form>
        </section>
        <aside class="admin-document-preview">
          ${previewToolbar}
          <div class="admin-cl-preview-scroll" data-zoom="${previewZoom.mode}"><div class="admin-cl-preview-stage"><div data-cl-preview></div></div></div>
        </aside>
      </div>
      <dialog id="cover-letter-validation-dialog" class="admin-dialog admin-document-check-dialog" data-cl-validation-dialog aria-labelledby="cover-letter-validation-title"><form method="dialog"><div><p class="section-kicker">Cover Letter</p><h2 id="cover-letter-validation-title">Final review</h2><p>Resolve errors before finalizing; warnings should be reviewed.</p><section class="admin-dialog-status-region" data-admin-dialog-status aria-label="Cover Letter validation status" hidden></section></div><div class="admin-document-check-dialog__content" data-cl-validation>${validationContent}</div><div class="admin-actions"><button class="button button--secondary" type="button" data-cl-validation-close>Close</button></div></form></dialog>
    </section>`;
};

const loadingCoverLetterWorkspace = (): string => renderAdminWorkspaceState({
  kind: "loading",
  eyebrow: "Applications",
  title: "Loading Cover Letters",
  message: "Preparing applications and supporting evidence.",
});

export const coverLetterWorkspaceView = (): string => {
  if (!loaded && !loadError) return loadingCoverLetterWorkspace();
  if (loadError) return renderAdminWorkspaceState({ kind: "error", eyebrow: "Applications", title: "Cover Letter workspace unavailable", message: loadError, actions: '<button class="button" type="button" data-cl-retry>Try again</button>' });
  return `<section class="admin-cl-shell ${editorOpen ? "is-editing" : ""}">${editorOpen ? '<button class="admin-library-scrim" type="button" data-cl-library-close aria-label="Close cover letter library" tabindex="-1"></button>' : ""}${collectionView()}<div class="admin-cl-workspace">${editorOpen ? editorView() : emptyWorkspace()}</div></section>`;
};

const selectedValues = (form: HTMLFormElement, name: string): string[] =>
  [...form.querySelectorAll<HTMLInputElement>(`input[name="${name}"]:checked`)].map((item) => item.value);

const readForm = (root: ParentNode): CoverLetterInput => {
  const form = root.querySelector<HTMLFormElement>("[data-cl-form]");
  if (!form) return letter;
  if (locked()) return letter;
  const data = new FormData(form);
  const text = (name: string): string => String(data.get(name) ?? "");
  return {
    internalTitle: letter.internalTitle.trim(),
    companyName: text("companyName"),
    positionTitle: text("positionTitle"),
    recipientName: text("recipientName"),
    recipientTitle: text("recipientTitle"),
    companyAddress: text("companyAddress"),
    applicationDate: text("applicationDate"),
    salutation: text("salutation"),
    openingParagraph: text("openingParagraph"),
    fitParagraph: text("fitParagraph"),
    companyParagraph: text("companyParagraph"),
    closingParagraph: text("closingParagraph"),
    signOff: text("signOff"),
    privateNotes: text("privateNotes"),
    theme: { presetId: text("themePreset"), primary: text("themePrimary"), accent: text("themeAccent") },
    projectIds: selectedValues(form, "projectIds"),
    toolIds: selectedValues(form, "toolIds"),
  };
};

const updatePreview = (root: ParentNode): void => {
  letter = readForm(root);
  const preview = root.querySelector<HTMLElement>("[data-cl-preview]");
  if (!preview) return;
  preview.innerHTML = renderCoverLetterMarkup(letter, record?.senderSnapshot ?? sharedSender);
  const page = preview.querySelector<HTMLElement>("[data-cover-letter-page]");
  if (page) applyDocumentTheme(page, createCustomDocumentTheme(letter.theme.primary, letter.theme.accent));
  const validation = validateCoverLetter(letter);
  const wordCount = root.querySelector<HTMLElement>("[data-cl-word-count]");
  if (wordCount) wordCount.textContent = `${validation.wordCount} words`;
  const updateValidation = (warnings: string[]): void => {
    const validationCount = root.querySelector<HTMLElement>("[data-cl-validation-count]");
    if (validationCount) {
      validationCount.textContent = validation.errors.length
        ? `${validation.errors.length} error${validation.errors.length === 1 ? "" : "s"}`
        : warnings.length
          ? `${warnings.length} warning${warnings.length === 1 ? "" : "s"}`
          : "Ready";
      const validationButton = validationCount.closest<HTMLElement>("[data-cl-validation-open]");
      if (validationButton) validationButton.dataset.kind = validation.errors.length ? "error" : warnings.length ? "warning" : "success";
    }
    const validationList = root.querySelector<HTMLElement>("[data-cl-validation]");
    if (validationList) validationList.innerHTML = validation.errors.length || warnings.length
      ? `${validation.errors.length ? `<h3>Errors</h3><ul class="is-error">${validation.errors.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>` : ""}${warnings.length ? `<h3>Warnings</h3><ul>${warnings.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>` : ""}`
      : "<p>Required content is ready for final review.</p>";
  };
  updateValidation(validation.warnings);
  const updateFit = (): void => {
    if (!page?.isConnected) return;
    const overflow = coverLetterOverflows(page);
    const wordsLeft = overflow ? 0 : measureCoverLetterWordsLeft(page, validation.wordCount);
    updateValidation([...validation.warnings, ...coverLetterPageFitWarnings(wordsLeft)]);
    const fitState = root.querySelector<HTMLElement>("[data-cl-fit-state]");
    if (fitState) {
      const remaining = wordsLeft ? `About ${wordsLeft} ${wordsLeft === 1 ? "word" : "words"} left` : "Page is full";
      fitState.textContent = overflow ? "Page overflow" : `Fits one page · ${remaining}`;
      fitState.dataset.kind = overflow ? "error" : "success";
    }
  };
  requestAnimationFrame(() => {
    updateFit();
    if (page?.isConnected && document.fonts.status === "loading") void document.fonts.ready.then(updateFit);
  });
};

const markDirty = (root: ParentNode, callbacks: WorkspaceCallbacks): void => {
  dirty = true;
  callbacks.setDirty(true);
  const state = root.querySelector<HTMLElement>("[data-cl-dirty-state]");
  if (state) {
    state.textContent = "Unsaved changes";
    state.dataset.dirty = "true";
  }
};

const resetEditor = (): void => {
  record = null;
  letter = createCoverLetterDraft();
  editorOpen = false;
  dirty = false;
  editorTab = "content";
  previewZoom = createPreviewZoomState();
};

export const discardCoverLetterChanges = (): void => {
  previewZoomController?.disconnect();
  previewZoomController = undefined;
  previewZoom = createPreviewZoomState();
  if (record) letter = structuredClone(record);
  else letter = createCoverLetterDraft();
  dirty = false;
};

export const markCoverLetterWorkspaceStale = (): void => {
  stale = true;
  trashStale = true;
};

const openRecord = async (id: string, callbacks: WorkspaceCallbacks): Promise<void> => {
  if (dirty && !(await confirmAdmin({ eyebrow: "Unsaved changes", title: "Leave this cover letter?", message: "Your unsaved changes will be discarded if you open another letter.", confirmLabel: "Discard changes", cancelLabel: "Keep editing", tone: "danger" }))) return;
  const selected = records.find((item) => item.id === id);
  if (!selected) return;
  selectRecord(selected);
  callbacks.setDirty(false);
  syncUrl(selected.id);
  callbacks.rerender();
};

const openNew = async (callbacks: WorkspaceCallbacks): Promise<void> => {
  if (dirty && !(await confirmAdmin({ eyebrow: "New cover letter", title: "Discard current changes?", message: "A new cover letter draft will open and the current unsaved changes will be lost.", confirmLabel: "Create new letter", cancelLabel: "Keep editing", tone: "danger" }))) return;
  const title = await requestAdminText({
    eyebrow: "New Cover Letter",
    title: "Name this Cover Letter",
    description: "Use an internal name that makes this application easy to find later.",
    label: "Document name",
    initialValue: "New Cover Letter",
    submitLabel: "Create Cover Letter",
  });
  if (!title) return;
  callbacks.notify("Creating cover letter draft…");
  const draft = createCoverLetterDraft();
  draft.internalTitle = title;
  const created = await createCoverLetter(draft);
  record = created;
  letter = structuredClone(created);
  editorOpen = true;
  dirty = false;
  editorTab = "content";
  upsertLocalRecord(created);
  rememberRecord(created.id);
  callbacks.setDirty(false);
  syncUrl(created.id);
  callbacks.rerender();
  callbacks.notify("Cover letter draft created.", "success");
};

const saveDraft = async (root: ParentNode, callbacks: WorkspaceCallbacks): Promise<void> => {
  letter = readForm(root);
  callbacks.notify("Saving cover letter draft…");
  const saved = record ? await updateCoverLetterDraft(record.id, letter) : await createCoverLetter(letter);
  record = saved;
  letter = structuredClone(saved);
  upsertLocalRecord(saved);
  rememberRecord(saved.id);
  dirty = false;
  callbacks.setDirty(false);
  syncUrl(saved.id);
  callbacks.rerender();
  callbacks.notify("Cover letter draft saved.", "success");
};

const finalize = async (root: ParentNode, callbacks: WorkspaceCallbacks): Promise<void> => {
  letter = readForm(root);
  updatePreview(root);
  const validation = validateCoverLetter(letter);
  const page = root.querySelector<HTMLElement>("[data-cover-letter-page]");
  if (validation.errors.length || (page && coverLetterOverflows(page))) {
    callbacks.notify("Resolve validation errors and page overflow before finalizing.", "error");
    return;
  }
  if (!(await confirmAdmin({ eyebrow: "Finalize cover letter", title: "Finalize and lock this letter?", message: "Future edits will require creating a duplicate draft.", confirmLabel: "Finalize letter" }))) return;
  callbacks.notify("Finalizing cover letter…");
  const saved = record ?? await createCoverLetter(letter);
  const finalized = await finalizeCoverLetter(saved.id, letter, sharedSender);
  record = finalized;
  letter = structuredClone(finalized);
  upsertLocalRecord(finalized);
  rememberRecord(finalized.id);
  dirty = false;
  callbacks.setDirty(false);
  syncUrl(finalized.id);
  callbacks.rerender();
  callbacks.notify("Cover letter finalized and locked.", "success");
};

const bindRecordButtons = (root: ParentNode, callbacks: WorkspaceCallbacks): void => {
  root.querySelectorAll<HTMLButtonElement>("[data-cl-select]").forEach((button) => button.addEventListener("click", async () => {
    const id = button.dataset.clSelect;
    if (id) openRecord(id, callbacks);
  }));
};

export const bindCoverLetterWorkspace = (root: HTMLElement, callbacks: WorkspaceCallbacks): void => {
  bindAdminSelectionCounts(root);
  previewZoomController?.disconnect();
  previewZoomController = undefined;
  const libraryShell = root.querySelector<HTMLElement>(".admin-cl-shell.is-editing");
  const libraryDrawer = root.querySelector<HTMLElement>("[data-cl-library-drawer]");
  const libraryWorkspace = libraryShell?.querySelector<HTMLElement>(".admin-cl-workspace");
  const libraryTrigger = root.querySelector<HTMLButtonElement>("[data-cl-library-open]");
  const setLibraryOpen = (open: boolean): void => {
    if (!libraryShell || !libraryDrawer) return;
    libraryShell.classList.toggle("is-library-open", open);
    libraryDrawer.inert = !open;
    if (libraryWorkspace) libraryWorkspace.inert = open;
    libraryDrawer.setAttribute("aria-hidden", String(!open));
    libraryTrigger?.setAttribute("aria-expanded", String(open));
    if (open) requestAnimationFrame(() => libraryDrawer.querySelector<HTMLInputElement>("[data-cl-search]")?.focus());
    else libraryTrigger?.focus();
  };
  libraryTrigger?.addEventListener("click", () => setLibraryOpen(true));
  root.querySelectorAll<HTMLButtonElement>("[data-cl-library-close]").forEach((button) => button.addEventListener("click", () => setLibraryOpen(false)));
  libraryDrawer?.addEventListener("keydown", (event) => {
    if (event.key === "Escape") setLibraryOpen(false);
  });
  root.querySelector("[data-cl-retry]")?.addEventListener("click", () => {
    loadError = "";
    loaded = false;
    callbacks.rerender();
    void ensureCoverLetterWorkspace().then(callbacks.rerender);
  });
  root.querySelectorAll<HTMLElement>("[data-cl-new]").forEach((button) => button.addEventListener("click", () => {
    void openNew(callbacks).catch((error: Error) => callbacks.notify(error.message, "error"));
  }));
  bindRecordButtons(root, callbacks);
  root.querySelector<HTMLInputElement>("[data-cl-search]")?.addEventListener("input", (event) => {
    search = (event.currentTarget as HTMLInputElement).value;
    const list = root.querySelector<HTMLElement>("[data-cl-list]");
    if (list) {
      list.innerHTML = recordList();
      bindRecordButtons(list, callbacks);
    }
  });
  root.querySelectorAll<HTMLButtonElement>("[data-cl-filter]").forEach((button) => button.addEventListener("click", () => {
    filter = button.dataset.clFilter as CoverLetterFilter;
    root.querySelectorAll<HTMLButtonElement>("[data-cl-filter]").forEach((item) => {
      const selected = item === button;
      item.classList.toggle("is-active", selected);
      item.setAttribute("aria-pressed", String(selected));
    });
    const list = root.querySelector<HTMLElement>("[data-cl-list]");
    if (list) {
      list.innerHTML = recordList();
      bindRecordButtons(list, callbacks);
    }
  }));
  root.querySelector("[data-cl-close]")?.addEventListener("click", async () => {
    if (dirty && !(await confirmAdmin({ eyebrow: "Unsaved changes", title: "Close this cover letter?", message: "Your unsaved changes will be discarded and you will return to the letter list.", confirmLabel: "Discard changes", cancelLabel: "Keep editing", tone: "danger" }))) return;
    resetEditor();
    callbacks.setDirty(false);
    syncUrl();
    callbacks.rerender();
  });
  root.querySelectorAll<HTMLButtonElement>("[data-cl-tab]").forEach((button) => button.addEventListener("click", () => {
    editorTab = button.dataset.clTab as CoverLetterEditorTab;
    syncUrl(record?.id);
    root.querySelectorAll<HTMLButtonElement>("[data-cl-tab]").forEach((tab) => {
      const active = tab === button;
      tab.classList.toggle("is-active", active);
      tab.setAttribute("aria-selected", String(active));
    });
    root.querySelectorAll<HTMLElement>("[data-cl-panel]").forEach((panel) => {
      panel.hidden = panel.dataset.clPanel !== editorTab;
    });
  }));
  const previewFrame = root.querySelector<HTMLElement>(".admin-cl-preview-scroll");
  const previewStage = root.querySelector<HTMLElement>(".admin-cl-preview-stage");
  // The letter is drawn into the Admin page itself: its web links must not take the Admin away.
  const clPreview = root.querySelector<HTMLElement>("[data-cl-preview]");
  if (clPreview) openPreviewLinksInNewTab(clPreview);
  previewZoomController = previewFrame && previewStage
    ? bindPreviewZoom(root, {
        frame: previewFrame,
        stage: previewStage,
        state: previewZoom,
        contentWidth: () => 793.7,
      })
    : undefined;
  const validationDialog = root.querySelector<HTMLDialogElement>("[data-cl-validation-dialog]");
  root.querySelector<HTMLButtonElement>("[data-cl-validation-open]")?.addEventListener("click", () => validationDialog?.showModal());
  root.querySelector<HTMLButtonElement>("[data-cl-validation-close]")?.addEventListener("click", () => validationDialog?.close());
  if (validationDialog) bindAdminDialogBackdropClose(validationDialog, () => validationDialog.close());

  root.querySelector<HTMLButtonElement>("[data-cl-rename]")?.addEventListener("click", async () => {
    if (!record) return;
    const activeRecord = record;
    const preservedLetter = activeRecord.status === "draft" ? readForm(root) : structuredClone(letter);
    const wasDirty = dirty;
    const title = await requestAdminText({
      eyebrow: "Rename Cover Letter",
      title: "Choose a clear internal name",
      description: "This changes the Admin library name only; the letter content and finalized snapshot remain unchanged.",
      label: "Document name",
      initialValue: activeRecord.internalTitle,
      submitLabel: "Rename",
    });
    if (!title || title === activeRecord.internalTitle) return;
    callbacks.notify("Renaming cover letter…");
    void renameCoverLetter(activeRecord.id, title)
      .then((renamed) => {
        record = renamed;
        letter = { ...preservedLetter, internalTitle: renamed.internalTitle };
        upsertLocalRecord(renamed);
        dirty = wasDirty;
        callbacks.setDirty(wasDirty);
        syncUrl(renamed.id);
        callbacks.rerender();
        callbacks.notify("Cover letter renamed.", "success");
      })
      .catch((error: Error) => callbacks.notify(error.message, "error"));
  });

  const form = root.querySelector<HTMLFormElement>("[data-cl-form]");
  form?.addEventListener("input", () => {
    markDirty(root, callbacks);
    updatePreview(root);
  });
  form?.addEventListener("change", (event) => {
    const target = event.target as HTMLInputElement | HTMLSelectElement;
    if (target.name === "themePreset" && target.value !== "custom") {
      const theme = findDocumentTheme(target.value);
      const primary = form.querySelector<HTMLInputElement>('input[name="themePrimary"]');
      const accent = form.querySelector<HTMLInputElement>('input[name="themeAccent"]');
      if (theme && primary && accent) {
        primary.value = theme.tokens.primary;
        accent.value = theme.tokens.accent;
      }
    } else if (target.name === "themePrimary" || target.name === "themeAccent") {
      const preset = form.querySelector<HTMLSelectElement>('select[name="themePreset"]');
      if (preset) preset.value = "custom";
    }
    markDirty(root, callbacks);
    updatePreview(root);
  });
  form?.addEventListener("submit", (event) => {
    event.preventDefault();
    const saveButton = root.querySelector<HTMLButtonElement>('[form="admin-cover-letter-form"].admin-action-save');
    setButtonBusy(saveButton, true, "Saving…");
    void saveDraft(root, callbacks)
      .catch((error: Error) => callbacks.notify(error.message, "error"))
      .finally(() => { if (saveButton?.isConnected) setButtonBusy(saveButton, false); });
  });
  root.querySelector<HTMLButtonElement>("[data-cl-finalize]")?.addEventListener("click", (event) => {
    const finalizeButton = event.currentTarget as HTMLButtonElement;
    setButtonBusy(finalizeButton, true, "Finalizing…");
    void finalize(root, callbacks)
      .catch((error: Error) => callbacks.notify(error.message, "error"))
      .finally(() => { if (finalizeButton.isConnected) setButtonBusy(finalizeButton, false); });
  });
  root.querySelector<HTMLButtonElement>("[data-cl-print]")?.addEventListener("click", () => {
    if (!record) return;
    const previewWindow = window.open("", "_blank");
    if (!previewWindow) {
      callbacks.notify("Allow pop-ups to open the print preview.", "error");
      return;
    }
    previewWindow.document.title = "Preparing Cover Letter preview";
    previewWindow.document.body.textContent = "Preparing print preview…";
    void (async () => {
      if (dirty && record?.status === "draft") await saveDraft(root, callbacks);
      if (!record) throw new Error("Save the Cover Letter before opening print preview.");
      previewWindow.location.replace(`${base}cover-letter/?id=${encodeURIComponent(record.id)}&mode=print`);
      callbacks.notify("Cover Letter print preview opened.", "success");
    })().catch((error: Error) => {
      previewWindow.close();
      callbacks.notify(error.message, "error");
    });
  });
  root.querySelector("[data-cl-duplicate]")?.addEventListener("click", () => {
    if (!record) return;
    void duplicateCoverLetter(record).then((copy) => {
      upsertLocalRecord(copy);
      record = copy;
      letter = structuredClone(copy);
      editorOpen = true;
      dirty = false;
      editorTab = "content";
      rememberRecord(copy.id);
      callbacks.setDirty(false);
      syncUrl(copy.id);
      callbacks.rerender();
      callbacks.notify("Editable draft created.", "success");
    }).catch((error: Error) => callbacks.notify(error.message, "error"));
  });
  root.querySelector("[data-cl-archive]")?.addEventListener("click", async () => {
    if (!record || !(await confirmAdmin({ eyebrow: "Cover letter status", title: "Archive this final letter?", message: "The finalized letter will be kept as an archived record.", confirmLabel: "Archive letter", tone: "danger" }))) return;
    void archiveCoverLetter(record.id).then(async () => {
      records = await listCoverLetters();
      record = records.find((item) => item.id === record?.id) ?? null;
      if (record) letter = structuredClone(record);
      callbacks.rerender();
      callbacks.notify("Cover letter archived.", "success");
    }).catch((error: Error) => callbacks.notify(error.message, "error"));
  });
  root.querySelector("[data-cl-trash]")?.addEventListener("click", async () => {
    if (!record || !(await confirmAdmin({ eyebrow: "Move to Trash", title: `Move ${record.internalTitle} to Trash?`, message: "It will be hidden from the Cover Letter workspace and print preview, and permanently deleted after 30 days.", confirmLabel: "Move to Trash", tone: "danger" }))) return;
    const id = record.id;
    void moveCoverLetterToTrash(id).then(() => {
      records = records.filter((item) => item.id !== id);
      stale = true;
      trashStale = true;
      forgetRecord(id);
      resetEditor();
      callbacks.setDirty(false);
      syncUrl();
      callbacks.rerender();
      callbacks.notify("Cover letter moved to Trash.", "success");
    }).catch((error: Error) => callbacks.notify(error.message, "error"));
  });
  updatePreview(root);
};
