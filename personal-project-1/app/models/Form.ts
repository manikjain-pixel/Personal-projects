import {
  InferSchemaType,
  Model,
  Schema,
  model,
  models,
} from "mongoose";

const questionSchema = new Schema(
  {
    id: { type: String, required: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, default: "", trim: true },
    type: {
      type: String,
      required: true,
      enum: [
        "short_text",
        "paragraph",
        "multiple_choice",
        "checkbox",
        "dropdown",
      ],
    },
    required: { type: Boolean, default: false },
    options: { type: [String], default: [] },
    order: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const settingsSchema = new Schema(
  {
    collectEmail: { type: Boolean, default: true },
    responseRestriction: {
      type: String,
      enum: ["allow_multiple", "one_per_email"],
      default: "allow_multiple",
    },
  },
  { _id: false }
);

const formSchema = new Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 200 },
    description: { type: String, default: "", trim: true, maxlength: 3000 },
    createdBy: { type: String, required: true, trim: true },
    createdByKey: { type: String, required: true, index: true },
    sourceApp: { type: String, default: "form-studio", trim: true },
    externalUserId: { type: String, default: "", trim: true },
    status: {
      type: String,
      enum: ["draft", "published"],
      default: "draft",
      index: true,
    },
    settings: {
      type: settingsSchema,
      default: () => ({
        collectEmail: true,
        responseRestriction: "allow_multiple",
      }),
    },
    questions: { type: [questionSchema], default: [] },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

formSchema.index({ createdByKey: 1, updatedAt: -1 });

export type FormDocumentShape = InferSchemaType<typeof formSchema>;

const FormModel =
  (models.Form as Model<FormDocumentShape>) ||
  model<FormDocumentShape>("Form", formSchema);

export default FormModel;
