import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cvRuntimeSeed } from "../data/cvSeed";
import { professionalProfileSeed, websiteContentSeed } from "../data/websiteSeed";
import { listProfessionalCredentials } from "../services/credentialRepository";
import { loadCvData } from "../services/cvRepository";
import {
  createProfileDocument,
  ensureProfileDocumentLibrary,
  listProfileDocumentReleases,
  listProfileDocuments,
} from "../services/profileDocumentRepository";
import { listProfilePhotos } from "../services/profilePhotoRepository";
import {
  listWebsiteReleases,
  loadProfessionalProfile,
  loadWebsiteDraftData,
  publishWebsiteRelease,
} from "../services/websiteRepository";
import type { CvRuntimeData } from "../types/cvContent";
import type { ProfileDocumentRecord } from "../types/profileDocument";
import { confirmAdmin } from "./confirmDialog";
import { bindProfileDocumentWorkspace, ensureProfileDocumentWorkspace } from "./profileDocumentWorkspace";
import { bindSiteWorkspace, ensureSiteWorkspace } from "./siteWorkspace";
import { requestAdminText } from "./textInputDialog";

vi.mock("../services/credentialRepository", () => ({
  credentialSnapshot: vi.fn(),
  listProfessionalCredentials: vi.fn(),
}));
vi.mock("../services/cvRepository", () => ({ loadCvData: vi.fn() }));
vi.mock("../services/documentRepository", () => ({}));
vi.mock("../services/profileDocumentRepository", () => ({
  createProfileDocument: vi.fn(),
  ensureProfileDocumentLibrary: vi.fn(),
  listProfileDocumentReleases: vi.fn(),
  listProfileDocuments: vi.fn(),
}));
vi.mock("../services/profilePhotoRepository", () => ({ listProfilePhotos: vi.fn() }));
vi.mock("../services/websiteRepository", () => ({
  listWebsiteReleases: vi.fn(),
  loadProfessionalProfile: vi.fn(),
  loadWebsiteDraftData: vi.fn(),
  publishWebsiteRelease: vi.fn(),
}));
vi.mock("./confirmDialog", () => ({ confirmAdmin: vi.fn() }));
vi.mock("./profilePhotoCropper", () => ({ bindProfilePhotoCropper: vi.fn() }));
vi.mock("./textInputDialog", () => ({ requestAdminText: vi.fn() }));

class TestButton extends EventTarget {
  textContent: string;
  disabled = false;
  isConnected = true;
  dataset: DOMStringMap = {};
  classList = { toggle: vi.fn() };
  attributes = new Map<string, string>();

  constructor(label: string) {
    super();
    this.textContent = label;
  }

  setAttribute(name: string, value: string): void {
    this.attributes.set(name, value);
  }

  click(): void {
    if (!this.disabled) this.dispatchEvent(new Event("click"));
  }
}

const workspaceRoot = (elements: Record<string, EventTarget>): ParentNode => ({
  querySelector: (selector: string) => elements[selector] ?? null,
  querySelectorAll: () => [],
}) as unknown as ParentNode;

const deferred = <T,>() => {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((fulfill) => { resolve = fulfill; });
  return { promise, resolve };
};

const workspaceCallbacks = () => ({ rerender: vi.fn(), setDirty: vi.fn(), notify: vi.fn() });
const releases = { releases: [], totalCount: 0, limited: false };
const unhandledRejection = vi.fn();
type RejectionListener = (reason: unknown) => void;
const { process } = globalThis as typeof globalThis & {
  process: {
    on: (event: "unhandledRejection", listener: RejectionListener) => void;
    off: (event: "unhandledRejection", listener: RejectionListener) => void;
  };
};
const nextTurn = () => new Promise<void>((resolve) => setTimeout(resolve, 0));

beforeEach(() => {
  process.on("unhandledRejection", unhandledRejection);
  vi.mocked(listProfessionalCredentials).mockResolvedValue([]);
});

afterEach(() => {
  process.off("unhandledRejection", unhandledRejection);
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

const expectButton = (button: TestButton, label: string, busy: boolean): void => {
  expect(button.textContent).toBe(label);
  expect(button.disabled).toBe(busy);
  expect(button.attributes.get("aria-busy")).toBe(String(busy));
};

describe("Admin buttons after an asynchronous dialog", () => {
  it("locks Publish Website after confirmation and restores it when publish completes", async () => {
    const values = new FormData();
    for (const field of ["seo_title", "seo_description", "hero_eyebrow", "focus", "specialization"]) {
      values.set(`${field}_en`, "Example");
      values.set(`${field}_vi`, "Ví dụ");
    }
    vi.stubGlobal("FormData", function () { return values; });
    vi.mocked(loadWebsiteDraftData).mockResolvedValue({
      content: structuredClone(websiteContentSeed),
      professional: structuredClone(professionalProfileSeed),
      projects: [],
      tools: [],
    });
    vi.mocked(listWebsiteReleases).mockResolvedValue(releases);
    vi.mocked(listProfilePhotos).mockResolvedValue([]);
    const confirmation = deferred<boolean>();
    const publish = deferred<void>();
    vi.mocked(confirmAdmin).mockReturnValue(confirmation.promise);
    vi.mocked(publishWebsiteRelease).mockReturnValue(publish.promise);
    await ensureSiteWorkspace();

    const button = new TestButton("Publish Website");
    const callbacks = workspaceCallbacks();
    bindSiteWorkspace(workspaceRoot({
      "[data-website-form]": new EventTarget(),
      "[data-publish-website]": button,
    }), "homepage", {
      ...callbacks,
      updateAdminIdentity: vi.fn(),
      onProfessionalProfileSaved: vi.fn(),
      onProfessionalCredentialsChanged: vi.fn(),
    });

    button.click();
    expect(confirmAdmin).toHaveBeenCalledTimes(1);
    expect(publishWebsiteRelease).not.toHaveBeenCalled();
    expect(button.disabled).toBe(false);
    confirmation.resolve(true);
    try {
      await vi.waitFor(() => expect(publishWebsiteRelease).toHaveBeenCalledTimes(1));
      expectButton(button, "Publishing…", true);
      button.click();
      expect(confirmAdmin).toHaveBeenCalledTimes(1);
    } finally {
      publish.resolve();
      await nextTurn();
    }

    await vi.waitFor(() => expectButton(button, "Publish Website", false));
    expect(callbacks.notify).toHaveBeenCalledTimes(1);
    expect(callbacks.notify).toHaveBeenCalledWith(expect.any(String), "success");
    expect(unhandledRejection).not.toHaveBeenCalled();
  });

  it("locks Duplicate after receiving a title and restores it when the copy completes", async () => {
    vi.stubGlobal("window", {
      location: { href: "https://example.com/admin/?view=cv" },
      localStorage: { getItem: () => null, setItem: vi.fn() },
      history: { replaceState: vi.fn() },
    });
    const original: ProfileDocumentRecord<CvRuntimeData> = {
      id: "original",
      kind: "cv",
      internalTitle: "Example CV",
      status: "draft",
      isActive: false,
      draftPayload: structuredClone(cvRuntimeSeed),
      lastPublishedAt: null,
      createdAt: "2026-01-01",
      updatedAt: "2026-01-01",
    };
    const duplicate = { ...original, id: "duplicate", internalTitle: "Example CV copy" };
    vi.mocked(loadCvData).mockResolvedValue(structuredClone(cvRuntimeSeed));
    vi.mocked(loadProfessionalProfile).mockResolvedValue(structuredClone(professionalProfileSeed));
    vi.mocked(ensureProfileDocumentLibrary).mockResolvedValue([original]);
    vi.mocked(listProfileDocumentReleases).mockResolvedValue(releases);
    vi.mocked(listProfileDocuments).mockResolvedValue([original, duplicate]);
    const title = deferred<string>();
    const create = deferred<ProfileDocumentRecord<CvRuntimeData>>();
    vi.mocked(requestAdminText).mockReturnValue(title.promise);
    vi.mocked(createProfileDocument).mockReturnValue(create.promise);
    await ensureProfileDocumentWorkspace("cv");

    const button = new TestButton("Duplicate");
    const callbacks = workspaceCallbacks();
    bindProfileDocumentWorkspace(workspaceRoot({ "[data-profile-document-duplicate]": button }), "cv", callbacks);

    button.click();
    expect(requestAdminText).toHaveBeenCalledTimes(1);
    expect(createProfileDocument).not.toHaveBeenCalled();
    expect(button.disabled).toBe(false);
    title.resolve(duplicate.internalTitle);
    try {
      await vi.waitFor(() => expect(createProfileDocument).toHaveBeenCalledWith("cv", duplicate.internalTitle, expect.any(Object)));
      expectButton(button, "Duplicating…", true);
      button.click();
      expect(requestAdminText).toHaveBeenCalledTimes(1);
    } finally {
      create.resolve(duplicate);
      await nextTurn();
    }

    await vi.waitFor(() => expectButton(button, "Duplicate", false));
    expect(callbacks.notify).toHaveBeenCalledTimes(1);
    expect(callbacks.notify).toHaveBeenCalledWith(expect.any(String), "success");
    expect(unhandledRejection).not.toHaveBeenCalled();
  });
});
