import ResponsesViewer from "@/app/components/forms/ResponsesViewer";

interface PageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ username?: string }>;
}

export default async function ResponsesPage({ params, searchParams }: PageProps) {
  const { id } = await params;
  const { username = "" } = await searchParams;
  return <ResponsesViewer formId={id} initialUsername={username} />;
}
