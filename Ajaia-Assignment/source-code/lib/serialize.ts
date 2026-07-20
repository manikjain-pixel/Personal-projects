import { getUser } from "./users";

export function serializeDocument(doc: any, userId: string) {
  const owner = getUser(doc.ownerId);
  if (!owner) throw new Error("Document owner is invalid.");
  return {
    id: String(doc._id),
    title: doc.title,
    content: doc.content,
    owner,
    sharedWith: (doc.sharedWith as string[]).map(getUser).filter(Boolean),
    createdAt: new Date(doc.createdAt).toISOString(),
    updatedAt: new Date(doc.updatedAt).toISOString(),
    access: doc.ownerId === userId ? "owner" : "shared",
  };
}
