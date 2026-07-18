import PublicForm from "@/app/components/forms/PublicForm";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function PublicFormPage({ params }: PageProps) {
  const { id } = await params;
  return <PublicForm formId={id} />;
}
