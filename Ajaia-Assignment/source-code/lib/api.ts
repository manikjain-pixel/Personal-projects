export function getUserId(request: Request): string {
  const userId = request.headers.get("x-user-id");
  if (!userId) throw new Error("Missing user context.");
  return userId;
}

export function jsonError(message: string, status = 400) {
  return Response.json({ error: message }, { status });
}
