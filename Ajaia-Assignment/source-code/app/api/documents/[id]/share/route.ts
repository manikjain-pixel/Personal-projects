import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import { DocumentModel } from "@/lib/models/Document";
import { getUserId, jsonError } from "@/lib/api";
import { getUser } from "@/lib/users";
import { serializeDocument } from "@/lib/serialize";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const ownerId = getUserId(request);
    const { id } = await params;
    if (!mongoose.isValidObjectId(id)) return jsonError("Invalid document id.");
    const body = await request.json();
    const targetUserId = typeof body.userId === "string" ? body.userId : "";
    if (!getUser(targetUserId)) return jsonError("Select a valid user.");
    if (targetUserId === ownerId)
      return jsonError("The owner already has access.");
    await connectDB();
    const document = await DocumentModel.findById(id);
    if (!document) return jsonError("Document not found.", 404);
    if (document.ownerId !== ownerId)
      return jsonError("Only the owner can manage sharing.", 403);
    if (!document.sharedWith.includes(targetUserId))
      document.sharedWith.push(targetUserId);
    await document.save();
    return Response.json({
      document: serializeDocument(document.toObject(), ownerId),
    });
  } catch (error) {
    return jsonError(
      error instanceof Error ? error.message : "Unable to share document.",
      500
    );
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const ownerId = getUserId(request);
    const { id } = await params;
    const body = await request.json();
    const targetUserId = typeof body.userId === "string" ? body.userId : "";
    await connectDB();
    const document = await DocumentModel.findById(id);
    if (!document) return jsonError("Document not found.", 404);
    if (document.ownerId !== ownerId)
      return jsonError("Only the owner can manage sharing.", 403);
    document.sharedWith = document.sharedWith.filter(
      (value: string) => value !== targetUserId
    );
    await document.save();
    return Response.json({
      document: serializeDocument(document.toObject(), ownerId),
    });
  } catch (error) {
    return jsonError(
      error instanceof Error ? error.message : "Unable to remove access.",
      500
    );
  }
}
