import { connectDB } from "@/lib/db";
import { DocumentModel } from "@/lib/models/Document";
import { getUserId, jsonError } from "@/lib/api";
import { getUser } from "@/lib/users";
import { serializeDocument } from "@/lib/serialize";

export async function GET(request: Request) {
  try {
    const userId = getUserId(request);
    if (!getUser(userId)) return jsonError("Unknown user.", 401);
    await connectDB();
    const documents = await DocumentModel.find({
      $or: [{ ownerId: userId }, { sharedWith: userId }],
    })
      .sort({ updatedAt: -1 })
      .lean();
    return Response.json({
      documents: documents.map((doc) => serializeDocument(doc, userId)),
    });
  } catch (error) {
    return jsonError(
      error instanceof Error ? error.message : "Unable to load documents.",
      500
    );
  }
}

export async function POST(request: Request) {
  try {
    const userId = getUserId(request);
    if (!getUser(userId)) return jsonError("Unknown user.", 401);
    const body = await request.json();
    const title = typeof body.title === "string" ? body.title.trim() : "";
    const content = typeof body.content === "string" ? body.content : "<p></p>";
    if (!title) return jsonError("Document title is required.");
    if (title.length > 120)
      return jsonError("Document title must be 120 characters or fewer.");
    await connectDB();
    const document = await DocumentModel.create({
      title,
      content,
      ownerId: userId,
      sharedWith: [],
    });
    return Response.json(
      { document: serializeDocument(document.toObject(), userId) },
      { status: 201 }
    );
  } catch (error) {
    return jsonError(
      error instanceof Error ? error.message : "Unable to create document.",
      500
    );
  }
}
