import { handleRouteError, readJson, success } from "@/app/lib/http";
import { executeAIFormRequest } from "@/app/services/ai-form.service";
import { AIFormRequest } from "@/app/types/ai";

export async function POST(request: Request) {
  try {
    const body = await readJson<AIFormRequest>(request);
    return success(
      await executeAIFormRequest(body),
      "AI form command completed successfully."
    );
  } catch (error) {
    return handleRouteError(error);
  }
}
