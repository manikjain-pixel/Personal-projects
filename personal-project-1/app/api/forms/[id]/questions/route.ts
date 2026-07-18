import { handleRouteError, readJson, success } from "@/app/lib/http";
import { addQuestion } from "@/app/services/form.service";
import { QuestionInput } from "@/app/types/form";

interface RouteContext {
  params: Promise<{ id: string }>;
}

interface AddQuestionRequest {
  createdBy: string;
  question: QuestionInput;
}

export async function POST(request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const body = await readJson<AddQuestionRequest>(request);
    return success(
      await addQuestion(id, body.createdBy, body.question),
      "Question added successfully.",
      201
    );
  } catch (error) {
    return handleRouteError(error);
  }
}
