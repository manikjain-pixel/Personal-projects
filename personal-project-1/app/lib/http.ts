import { NextResponse } from "next/server";
import { AppError } from "@/app/lib/errors";

export function success<T>(data: T, message?: string, status = 200) {
  return NextResponse.json(
    {
      success: true,
      data,
      ...(message ? { message } : {}),
    },
    { status }
  );
}

export function handleRouteError(error: unknown) {
  console.error(error);

  if (error instanceof AppError) {
    return NextResponse.json(
      {
        success: false,
        message: error.message,
        code: error.code,
      },
      { status: error.status }
    );
  }

  return NextResponse.json(
    {
      success: false,
      message: "An unexpected error occurred.",
      code: "INTERNAL_ERROR",
    },
    { status: 500 }
  );
}

export async function readJson<T>(request: Request): Promise<T> {
  try {
    return (await request.json()) as T;
  } catch {
    throw new AppError("Request body must be valid JSON.", 400, "INVALID_JSON");
  }
}
