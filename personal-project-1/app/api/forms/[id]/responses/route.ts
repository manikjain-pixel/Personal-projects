import { handleRouteError, success } from "@/app/lib/http";
import { listResponses } from "@/app/services/response.service";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const createdBy = new URL(request.url).searchParams.get("createdBy") ?? "";
    return success(await listResponses(id, createdBy));
  } catch (error) {
    return handleRouteError(error);
  }
}
