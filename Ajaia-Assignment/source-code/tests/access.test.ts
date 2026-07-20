import { describe, expect, it } from "vitest";
import { canEditDocument, canManageSharing, getDocumentAccess } from "@/lib/access";

const document = { ownerId: "alice", sharedWith: ["bob"] };

describe("document access rules", () => {
  it("distinguishes owner, shared user, and unauthorized user", () => {
    expect(getDocumentAccess(document, "alice")).toBe("owner");
    expect(getDocumentAccess(document, "bob")).toBe("shared");
    expect(getDocumentAccess(document, "carol")).toBeNull();
  });

  it("allows shared users to edit but only owners to manage sharing", () => {
    expect(canEditDocument(document, "bob")).toBe(true);
    expect(canManageSharing(document, "bob")).toBe(false);
    expect(canManageSharing(document, "alice")).toBe(true);
  });
});
