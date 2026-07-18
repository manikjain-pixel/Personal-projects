"use client";

import { useEffect, useState } from "react";
import FormBuilder from "@/app/components/form-builder/FormBuilder";
import { requestJson } from "@/app/lib/client-api";
import { FormRecord } from "@/app/types/form";

interface EditFormLoaderProps {
  formId: string;
  initialUsername: string;
  initialPrompt?: string;
}

export default function EditFormLoader({
  formId,
  initialUsername,
  initialPrompt = "",
}: EditFormLoaderProps) {
  const [username, setUsername] = useState(initialUsername);
  const [form, setForm] = useState<FormRecord | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const stored = localStorage.getItem("form-studio-username") ?? "";
    if (!username && stored) setUsername(stored);
  }, [username]);

  useEffect(() => {
    if (!username) return;

    requestJson<FormRecord>(
      `/api/forms/${formId}?createdBy=${encodeURIComponent(username)}`
    )
      .then(setForm)
      .catch((loadError) =>
        setError(loadError instanceof Error ? loadError.message : "Unable to load form.")
      );
  }, [formId, username]);

  if (!username) {
    return (
      <main className="page-shell narrow stack">
        <h1>Enter your username</h1>
        <input value={username} onChange={(event) => setUsername(event.target.value)} />
      </main>
    );
  }

  if (error) return <main className="page-shell narrow error-text">{error}</main>;
  if (!form) return <main className="page-shell narrow muted">Loading form…</main>;

  return (
    <FormBuilder
      mode="edit"
      initialUsername={username}
      initialPrompt={initialPrompt}
      initialForm={form}
      sourceApp={form.sourceApp}
      externalUserId={form.externalUserId}
    />
  );
}
