import FormBuilder from "@/app/components/form-builder/FormBuilder";

interface PageProps {
  searchParams: Promise<{
    username?: string;
    prompt?: string;
    sourceApp?: string;
    externalUserId?: string;
  }>;
}

export default async function NewFormPage({ searchParams }: PageProps) {
  const {
    username = "",
    prompt = "",
    sourceApp = "form-studio",
    externalUserId = "",
  } = await searchParams;

  return (
    <FormBuilder
      mode="create"
      initialUsername={username}
      initialPrompt={prompt}
      sourceApp={sourceApp}
      externalUserId={externalUserId}
    />
  );
}
