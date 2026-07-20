export type AccessDocument = { ownerId: string; sharedWith: string[] };

export function getDocumentAccess(document: AccessDocument, userId: string): "owner" | "shared" | null {
  if (document.ownerId === userId) return "owner";
  if (document.sharedWith.includes(userId)) return "shared";
  return null;
}

export function canEditDocument(document: AccessDocument, userId: string): boolean {
  return getDocumentAccess(document, userId) !== null;
}

export function canManageSharing(document: AccessDocument, userId: string): boolean {
  return document.ownerId === userId;
}
