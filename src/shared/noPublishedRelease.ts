/** The query succeeded and there is no published release. Anything else that goes wrong is a failure to load (ADR-060). */
export class NoPublishedReleaseError extends Error {
  constructor(subject: string) {
    super(`No published ${subject} release is available.`);
    this.name = "NoPublishedReleaseError";
  }
}
