import mongoose, { Schema, type InferSchemaType } from "mongoose";

const DocumentSchema = new Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 120 },
    content: { type: String, default: "<p></p>" },
    ownerId: { type: String, required: true, index: true },
    sharedWith: { type: [String], default: [], index: true },
  },
  { timestamps: true }
);

export type DocumentRecord = InferSchemaType<typeof DocumentSchema>;
export const DocumentModel = mongoose.models.Document || mongoose.model("Document", DocumentSchema);
