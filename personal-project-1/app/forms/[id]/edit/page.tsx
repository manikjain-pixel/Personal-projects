import EditFormLoader from "@/app/components/form-builder/EditFormLoader";

interface PageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ username?: string; prompt?: string }>;
}

export default async function EditFormPage({ params, searchParams }: PageProps) {
  const { id } = await params;
  const { username = "", prompt = "" } = await searchParams;

  return (
    <EditFormLoader
      formId={id}
      initialUsername={username}
      initialPrompt={prompt}
    />
  );
}
