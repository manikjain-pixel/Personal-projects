import { Types } from "mongoose";
import FormModel from "@/app/models/Form";

export function createFormDocument(data: Record<string, unknown>) {
  return FormModel.create(data);
}

export function findOwnedFormDocument(formId: string, createdByKey: string) {
  return FormModel.findOne({ _id: formId, createdByKey });
}

export function findOwnedFormLean(formId: string, createdByKey: string) {
  return FormModel.findOne({ _id: formId, createdByKey }).lean();
}

export function findPublishedFormLean(formId: string) {
  return FormModel.findOne({ _id: formId, status: "published" }).lean();
}

export function listFormSummaries(createdByKey: string) {
  return FormModel.aggregate([
    { $match: { createdByKey } },
    {
      $lookup: {
        from: "formresponses",
        localField: "_id",
        foreignField: "formId",
        as: "responseDocuments",
      },
    },
    {
      $addFields: {
        responseCount: { $size: "$responseDocuments" },
      },
    },
    { $project: { responseDocuments: 0 } },
    { $sort: { updatedAt: -1 } },
  ]);
}

export function deleteOwnedForm(formId: string, createdByKey: string) {
  return FormModel.findOneAndDelete({ _id: formId, createdByKey });
}

export function isValidObjectId(value: string) {
  return Types.ObjectId.isValid(value);
}
