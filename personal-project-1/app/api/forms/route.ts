import { handleRouteError, readJson, success } from "@/app/lib/http";
import { createForm, listForms } from "@/app/services/form.service";
import { CreateFormInput } from "@/app/types/form";

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const createdBy = url.searchParams.get("createdBy") ?? "";
    return success(await listForms(createdBy));
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function POST(request: Request) {
  try {
    const body = await readJson<CreateFormInput>(request);
    const form = await createForm(body);
    return success(
      {
        form,
        editUrl: `/forms/${form._id}/edit`,
        publicUrl: `/form/${form._id}`,
      },
      "Form created successfully.",
      201
    );
  } catch (error) {
    return handleRouteError(error);
  }
}
