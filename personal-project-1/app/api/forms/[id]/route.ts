import { handleRouteError, readJson, success } from "@/app/lib/http";
import {
  deleteForm,
  getOwnedForm,
  updateForm,
} from "@/app/services/form.service";
import { UpdateFormInput } from "@/app/types/form";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const createdBy = new URL(request.url).searchParams.get("createdBy") ?? "";
    return success(await getOwnedForm(id, createdBy));
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function PATCH(request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const body = await readJson<UpdateFormInput>(request);
    return success(await updateForm(id, body), "Form updated successfully.");
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function DELETE(request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const createdBy = new URL(request.url).searchParams.get("createdBy") ?? "";
    return success(await deleteForm(id, createdBy), "Form deleted successfully.");
  } catch (error) {
    return handleRouteError(error);
  }
}
