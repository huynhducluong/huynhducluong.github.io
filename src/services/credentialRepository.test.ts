import { describe, expect, it, vi } from "vitest";
import { supabaseConfig } from "../config/supabase";
import { openCredentialAsset } from "./credentialRepository";

const { createSignedUrl, from } = vi.hoisted(() => ({ createSignedUrl: vi.fn(), from: vi.fn() }));
vi.mock("./supabaseClient", () => ({ supabase: { storage: { from } } }));

const asset = { storagePath: "credentials/example/asset.pdf", originalFilename: "Example certificate.pdf" };

describe("Private Credential evidence links", () => {
  it("uses the private bucket, short expiry and the original download name", async () => {
    const signedUrl = "https://example.com/private-signed-download";
    from.mockReturnValue({ createSignedUrl });
    createSignedUrl.mockResolvedValueOnce({ data: { signedUrl }, error: null });
    await expect(openCredentialAsset(asset, "download")).resolves.toBe(signedUrl);
    expect(from).toHaveBeenCalledWith(supabaseConfig.privateDocumentBucket);
    expect(createSignedUrl).toHaveBeenLastCalledWith(asset.storagePath, 300, { download: "Example certificate.pdf" });
  });

  it("keeps Open inline and surfaces a signing error to the caller", async () => {
    from.mockReturnValue({ createSignedUrl });
    createSignedUrl.mockResolvedValueOnce({ error: new Error("Could not sign evidence") });
    await expect(openCredentialAsset(asset)).rejects.toThrow("Could not sign evidence");
    expect(createSignedUrl).toHaveBeenLastCalledWith(asset.storagePath, 300, undefined);
  });
});
