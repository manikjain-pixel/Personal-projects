import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import { DocumentModel } from "@/lib/models/Document";
import { getUserId, jsonError } from "@/lib/api";
import { getDocumentAccess } from "@/lib/access";
import { serializeDocument } from "@/lib/serialize";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const userId = getUserId(request);
    const { id } = await params;
    if (!mongoose.isValidObjectId(id))
      return jsonError("Invalid document id.", 400);
    await connectDB();
    const document = await DocumentModel.findById(id);
    if (!document) return jsonError("Document not found.", 404);
    if (!getDocumentAccess(document, userId))
      return jsonError("You do not have access to this document.", 403);
    return Response.json({
      document: serializeDocument(document.toObject(), userId),
    });
  } catch (error) {
    return jsonError(
      error instanceof Error ? error.message : "Unable to load document.",
      500
    );
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const userId = getUserId(request);
    const { id } = await params;
    if (!mongoose.isValidObjectId(id))
      return jsonError("Invalid document id.", 400);
    const body = await request.json();
    await connectDB();
    const document = await DocumentModel.findById(id);
    if (!document) return jsonError("Document not found.", 404);
    if (!getDocumentAccess(document, userId))
      return jsonError("You do not have access to this document.", 403);
    if (typeof body.title === "string") {
      const title = body.title.trim();
      if (!title) return jsonError("Document title cannot be empty.");
      if (title.length > 120)
        return jsonError("Document title must be 120 characters or fewer.");
      document.title = title;
    }
    if (typeof body.content === "string") document.content = body.content;
    await document.save();
    return Response.json({
      document: serializeDocument(document.toObject(), userId),
    });
  } catch (error) {
    return jsonError(
      error instanceof Error ? error.message : "Unable to save document.",
      500
    );
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const userId = getUserId(request);
    const { id } = await params;
    if (!mongoose.isValidObjectId(id))
      return jsonError("Invalid document id.", 400);
    await connectDB();
    const document = await DocumentModel.findById(id);
    if (!document) return jsonError("Document not found.", 404);
    if (document.ownerId !== userId)
      return jsonError("Only the owner can delete this document.", 403);
    await document.deleteOne();
    return Response.json({ success: true });
  } catch (error) {
    return jsonError(
      error instanceof Error ? error.message : "Unable to delete document.",
      500
    );
  }
}
