import { handleRouteError, readJson, success } from "@/app/lib/http";
import { submitResponse } from "@/app/services/response.service";
import { SubmitFormResponseInput } from "@/app/types/form";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function POST(request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const body = await readJson<SubmitFormResponseInput>(request);
    return success(await submitResponse(id, body), "Your response has been recorded.", 201);
  } catch (error) {
    return handleRouteError(error);
  }
}
