"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import AiFormPanel from "@/app/components/form-builder/AiFormPanel";
import QuestionEditor from "@/app/components/form-builder/QuestionEditor";
import ResponseSettings from "@/app/components/form-builder/ResponseSettings";
import { requestJson } from "@/app/lib/client-api";
import {
  FormQuestion,
  FormRecord,
  FormSettings,
  FormStatus,
} from "@/app/types/form";

interface FormBuilderProps {
  mode: "create" | "edit";
  initialUsername: string;
  initialPrompt?: string;
  sourceApp?: string;
  externalUserId?: string;
  initialForm?: FormRecord;
}

function createQuestion(order: number): FormQuestion {
  return {
    id: crypto.randomUUID(),
    title: "",
    description: "",
    type: "short_text",
    required: false,
    options: [],
    order,
  };
}

export default function FormBuilder({
  mode,
  initialUsername,
  initialPrompt = "",
  sourceApp = "form-studio",
  externalUserId = "",
  initialForm,
}: FormBuilderProps) {
  const router = useRouter();
  const [username, setUsername] = useState(initialForm?.createdBy ?? initialUsername);
  const [title, setTitle] = useState(initialForm?.title ?? "Untitled form");
  const [description, setDescription] = useState(initialForm?.description ?? "");
  const [status, setStatus] = useState<FormStatus>(initialForm?.status ?? "draft");
  const [settings, setSettings] = useState<FormSettings>(
    initialForm?.settings ?? {
      collectEmail: true,
      responseRestriction: "allow_multiple",
    }
  );
  const [questions, setQuestions] = useState<FormQuestion[]>(
    initialForm?.questions?.length ? initialForm.questions : [createQuestion(0)]
  );
  const [prompt, setPrompt] = useState(initialPrompt);
  const [saving, setSaving] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [error, setError] = useState("");
  const [aiError, setAiError] = useState("");
  const [savedMessage, setSavedMessage] = useState("");

  const formId = initialForm?._id;
  const publicUrl = useMemo(
    () => (formId && typeof window !== "undefined" ? `${window.location.origin}/form/${formId}` : ""),
    [formId]
  );

  const normalizedQuestions = questions.map((question, index) => ({
    ...question,
    order: index,
  }));

  const save = async (status: FormStatus) => {
    setSaving(true);
    setError("");
    setSavedMessage("");

    try {
      if (!username.trim()) throw new Error("Username is required.");
      if (!title.trim()) throw new Error("Form title is required.");

      if (mode === "create") {
        const result = await requestJson<{
          form: FormRecord;
          editUrl: string;
          publicUrl: string;
        }>("/api/forms", {
          method: "POST",
          body: JSON.stringify({
            title,
            description,
            createdBy: username,
            sourceApp,
            externalUserId,
            status,
            settings,
            questions: normalizedQuestions,
          }),
        });

        localStorage.setItem("form-studio-username", username.trim());
        router.push(`${result.editUrl}?username=${encodeURIComponent(username.trim())}`);
        return;
      }

      if (!formId) throw new Error("Form ID is missing.");

      await requestJson<FormRecord>(`/api/forms/${formId}`, {
        method: "PATCH",
        body: JSON.stringify({
          createdBy: username,
          title,
          description,
          status,
          settings,
          questions: normalizedQuestions,
        }),
      });

      setStatus(status);
      setSavedMessage(status === "published" ? "Form published." : "Draft saved.");
      router.refresh();
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Unable to save form.");
    } finally {
      setSaving(false);
    }
  };

  const generateWithAI = async () => {
    setAiLoading(true);
    setAiError("");

    try {
      const result = await requestJson<{
        intent: string;
        form: FormRecord;
      }>("/api/ai/forms", {
        method: "POST",
        body: JSON.stringify({
          prompt,
          createdBy: username,
          sourceApp,
          externalUserId,
          formId,
        }),
      });

      const generated = result.form;
      localStorage.setItem("form-studio-username", username.trim());

      if (mode === "create" || generated._id !== formId) {
        router.push(`/forms/${generated._id}/edit?username=${encodeURIComponent(username.trim())}`);
        return;
      }

      setTitle(generated.title);
      setDescription(generated.description);
      setSettings(generated.settings);
      setStatus(generated.status);
      setQuestions(generated.questions);
      setSavedMessage("AI changes applied.");
    } catch (generateError) {
      setAiError(
        generateError instanceof Error ? generateError.message : "Unable to generate form."
      );
    } finally {
      setAiLoading(false);
    }
  };

  const updateQuestion = (index: number, question: FormQuestion) => {
    setQuestions((current) =>
      current.map((item, currentIndex) => (currentIndex === index ? question : item))
    );
  };

  const moveQuestion = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= questions.length) return;

    setQuestions((current) => {
      const copy = [...current];
      [copy[index], copy[target]] = [copy[target], copy[index]];
      return copy;
    });
  };

  return (
    <main className="page-shell wide stack large">
      <header className="page-header">
        <div>
          <div className="eyebrow">{mode === "create" ? "New form" : "Edit form"}</div>
          <h1>{mode === "create" ? "Build a form" : title}</h1>
          <p className="muted">
            Manual editing and AI commands use the same validated service layer.
          </p>
        </div>
        <div className="inline-actions wrap">
          <button type="button" className="button secondary" onClick={() => router.push(`/forms?username=${encodeURIComponent(username)}`)}>
            Existing forms
          </button>
          {publicUrl && status === "published" && (
            <a className="button secondary" href={publicUrl} target="_blank" rel="noreferrer">
              Open public form
            </a>
          )}
        </div>
      </header>

      <AiFormPanel
        prompt={prompt}
        loading={aiLoading}
        error={aiError}
        onPromptChange={setPrompt}
        onGenerate={generateWithAI}
      />

      <section className="panel stack">
        <div className="field-grid two">
          <label>
            Creator username
            <input value={username} onChange={(event) => setUsername(event.target.value)} />
          </label>
          <label>
            Status
            <input value={status} disabled />
          </label>
        </div>

        <label>
          Form title
          <input value={title} onChange={(event) => setTitle(event.target.value)} />
        </label>

        <label>
          Description
          <textarea
            rows={3}
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Tell respondents what this form is about"
          />
        </label>
      </section>

      <ResponseSettings settings={settings} onChange={setSettings} />

      <section className="stack">
        <div className="section-heading">
          <div>
            <h2>Questions</h2>
            <p className="muted">Add, edit, remove, or reorder fields.</p>
          </div>
          <button
            type="button"
            className="button primary"
            onClick={() => setQuestions((current) => [...current, createQuestion(current.length)])}
          >
            Add question
          </button>
        </div>

        {questions.map((question, index) => (
          <QuestionEditor
            key={question.id}
            question={question}
            index={index}
            total={questions.length}
            onChange={(updated) => updateQuestion(index, updated)}
            onRemove={() =>
              setQuestions((current) => current.filter((_, currentIndex) => currentIndex !== index))
            }
            onMove={(direction) => moveQuestion(index, direction)}
          />
        ))}

        {questions.length === 0 && (
          <div className="empty-state">This form has no questions yet.</div>
        )}
      </section>

      {error && <p className="error-text">{error}</p>}
      {savedMessage && <p className="success-text">{savedMessage}</p>}

      <footer className="sticky-actions">
        <button type="button" className="button secondary" disabled={saving} onClick={() => save("draft")}>
          {saving ? "Saving…" : "Save draft"}
        </button>
        <button type="button" className="button primary" disabled={saving} onClick={() => save("published")}>
          {saving ? "Saving…" : "Publish form"}
        </button>
      </footer>
    </main>
  );
}
