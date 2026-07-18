import {
  InferSchemaType,
  Model,
  Schema,
  model,
  models,
} from "mongoose";

const answerSchema = new Schema(
  {
    questionId: { type: String, required: true },
    value: { type: Schema.Types.Mixed, required: true },
  },
  { _id: false }
);

const responseSchema = new Schema(
  {
    formId: {
      type: Schema.Types.ObjectId,
      ref: "Form",
      required: true,
      index: true,
    },
    respondentEmail: {
      type: String,
      default: "",
      trim: true,
      lowercase: true,
    },
    responseKey: { type: String, required: true },
    answers: { type: [answerSchema], default: [] },
    submittedAt: { type: Date, default: Date.now },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

responseSchema.index(
  { formId: 1, responseKey: 1 },
  { unique: true }
);

export type FormResponseDocumentShape = InferSchemaType<typeof responseSchema>;

const FormResponseModel =
  (models.FormResponse as Model<FormResponseDocumentShape>) ||
  model<FormResponseDocumentShape>("FormResponse", responseSchema);

export default FormResponseModel;
