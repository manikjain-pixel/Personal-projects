import FormsList from "@/app/components/forms/FormsList";

interface PageProps {
  searchParams: Promise<{ username?: string }>;
}

export default async function FormsPage({ searchParams }: PageProps) {
  const { username = "" } = await searchParams;
  return <FormsList initialUsername={username} />;
}
