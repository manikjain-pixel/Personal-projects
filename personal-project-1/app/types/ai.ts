import {
  FormSettings,
  QuestionInput,
} from "@/app/types/form";

export type AIFormCommand =
  | {
      intent: "create_form";
      form: {
        title: string;
        description?: string;
        settings?: Partial<FormSettings>;
        questions?: QuestionInput[];
      };
    }
  | {
      intent: "add_question";
      formId?: string;
      question: QuestionInput;
    }
  | {
      intent: "update_form";
      formId?: string;
      changes: {
        title?: string;
        description?: string;
        settings?: Partial<FormSettings>;
        questions?: QuestionInput[];
      };
    }
  | {
      intent: "publish_form";
      formId?: string;
    };

export interface AIFormRequest {
  prompt?: string;
  command?: AIFormCommand;
  createdBy: string;
  sourceApp?: string;
  externalUserId?: string;
  formId?: string;
}
