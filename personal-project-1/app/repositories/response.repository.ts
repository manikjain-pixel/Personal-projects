import FormResponseModel from "@/app/models/FormResponse";

export function createResponseDocument(data: Record<string, unknown>) {
  return FormResponseModel.create(data);
}

export function listResponsesByForm(formId: string) {
  return FormResponseModel.find({ formId })
    .sort({ submittedAt: -1 })
    .lean();
}

export function deleteResponsesByForm(formId: string) {
  return FormResponseModel.deleteMany({ formId });
}
