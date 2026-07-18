export const QUESTION_TYPES = [
  "short_text",
  "paragraph",
  "multiple_choice",
  "checkbox",
  "dropdown",
] as const;

export type QuestionType = (typeof QUESTION_TYPES)[number];
export type FormStatus = "draft" | "published";
export type ResponseRestriction = "allow_multiple" | "one_per_email";

export interface FormQuestion {
  id: string;
  title: string;
  description: string;
  type: QuestionType;
  required: boolean;
  options: string[];
  order: number;
}

export interface FormSettings {
  collectEmail: boolean;
  responseRestriction: ResponseRestriction;
}

export interface QuestionInput {
  id?: string;
  title: string;
  description?: string;
  type: QuestionType;
  required?: boolean;
  options?: string[];
  order?: number;
}

export interface CreateFormInput {
  title: string;
  description?: string;
  createdBy: string;
  sourceApp?: string;
  externalUserId?: string;
  status?: FormStatus;
  settings?: Partial<FormSettings>;
  questions?: QuestionInput[];
}

export interface UpdateFormInput {
  createdBy: string;
  title?: string;
  description?: string;
  status?: FormStatus;
  settings?: Partial<FormSettings>;
  questions?: QuestionInput[];
}

export interface FormRecord {
  _id: string;
  title: string;
  description: string;
  createdBy: string;
  sourceApp: string;
  externalUserId: string;
  status: FormStatus;
  settings: FormSettings;
  questions: FormQuestion[];
  responseCount?: number;
  createdAt: string;
  updatedAt: string;
}

export type AnswerValue = string | string[];

export interface FormAnswer {
  questionId: string;
  value: AnswerValue;
}

export interface SubmitFormResponseInput {
  respondentEmail?: string;
  answers: FormAnswer[];
}

export interface FormResponseRecord {
  _id: string;
  formId: string;
  respondentEmail: string;
  answers: FormAnswer[];
  submittedAt: string;
}
