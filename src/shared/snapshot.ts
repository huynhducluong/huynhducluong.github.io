export type SnapshotKind = "website" | "cv" | "portfolio";

export interface SnapshotHeroPhoto {
  source: string;
  small: string;
  width: number;
}

export interface SnapshotManifest {
  generatedAt?: string;
  media: Record<string, string>;
  heroPhoto?: SnapshotHeroPhoto;
}

export const SNAPSHOT_TIMEOUT_MS = 3_000;

const snapshotUrl = (fileName: string): string => `${import.meta.env.BASE_URL}data/${fileName}`;

const loadSnapshotFile = async <T>(fileName: string): Promise<T | null> => {
  const controller = new AbortController();
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = globalThis.setTimeout(() => {
      controller.abort();
      reject(new Error("Snapshot request timed out."));
    }, SNAPSHOT_TIMEOUT_MS);
  });
  try {
    const response = await Promise.race([
      fetch(snapshotUrl(fileName), { cache: "no-cache", signal: controller.signal }),
      timeout,
    ]);
    if (!response.ok) return null;
    return await response.json() as T;
  } catch {
    return null;
  } finally {
    if (timer !== undefined) globalThis.clearTimeout(timer);
    controller.abort();
  }
};

export const loadSnapshot = <T>(kind: SnapshotKind): Promise<T | null> =>
  loadSnapshotFile<T>(`${kind}.json`);

let manifestPromise: Promise<SnapshotManifest | null> | null = null;

export const loadSnapshotManifest = (): Promise<SnapshotManifest | null> => {
  manifestPromise ??= loadSnapshotFile<SnapshotManifest>("manifest.json");
  return manifestPromise;
};

export const resetSnapshotManifestCache = (): void => {
  manifestPromise = null;
};

export const normalizeMediaUrls = <T>(payload: T, media: Record<string, string>): T => {
  if (typeof payload === "string") return (media[payload] ?? payload) as T;
  if (Array.isArray(payload)) return payload.map((item) => normalizeMediaUrls(item, media)) as T;
  if (payload && typeof payload === "object") {
    return Object.fromEntries(
      Object.entries(payload).map(([key, value]) => [key, normalizeMediaUrls(value, media)]),
    ) as T;
  }
  return payload;
};

const stableValue = (value: unknown): unknown => {
  if (Array.isArray(value)) return value.map(stableValue);
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.keys(value)
        .sort()
        .map((key) => [key, stableValue((value as Record<string, unknown>)[key])]),
    );
  }
  return value;
};

export const samePublishedContent = <T>(
  snapshot: T,
  live: T,
  media: Record<string, string>,
): boolean => JSON.stringify(stableValue(normalizeMediaUrls(snapshot, media)))
  === JSON.stringify(stableValue(normalizeMediaUrls(live, media)));
