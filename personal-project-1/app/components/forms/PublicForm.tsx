"use client";

import { useEffect, useState } from "react";
import { requestJson } from "@/app/lib/client-api";
import { AnswerValue, FormRecord } from "@/app/types/form";

interface PublicFormProps {
  formId: string;
}

export default function PublicForm({ formId }: PublicFormProps) {
  const [form, setForm] = useState<FormRecord | null>(null);
  const [email, setEmail] = useState("");
  const [answers, setAnswers] = useState<Record<string, AnswerValue>>({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    requestJson<FormRecord>(`/api/public/forms/${formId}`)
      .then(setForm)
      .catch((loadError) =>
        setError(loadError instanceof Error ? loadError.message : "Unable to load form.")
      )
      .finally(() => setLoading(false));
  }, [formId]);

  const setAnswer = (questionId: string, value: AnswerValue) => {
    setAnswers((current) => ({ ...current, [questionId]: value }));
  };

  const toggleCheckbox = (questionId: string, option: string) => {
    const current = Array.isArray(answers[questionId]) ? (answers[questionId] as string[]) : [];
    setAnswer(
      questionId,
      current.includes(option)
        ? current.filter((item) => item !== option)
        : [...current, option]
    );
  };

  const submit = async () => {
    if (!form) return;
    setSubmitting(true);
    setError("");

    try {
      await requestJson(`/api/public/forms/${formId}/responses`, {
        method: "POST",
        body: JSON.stringify({
          respondentEmail: email,
          answers: form.questions.map((question) => ({
            questionId: question.id,
            value: answers[question.id] ?? (question.type === "checkbox" ? [] : ""),
          })),
        }),
      });
      setSubmitted(true);
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Unable to submit response.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <main className="page-shell narrow muted">Loading form…</main>;
  if (error && !form) return <main className="page-shell narrow error-text">{error}</main>;
  if (!form) return null;

  if (submitted) {
    return (
      <main className="page-shell narrow">
        <section className="panel success-panel stack">
          <div className="eyebrow">Submitted</div>
          <h1>Your response has been recorded.</h1>
          <p className="muted">Thank you for completing {form.title}.</p>
        </section>
      </main>
    );
  }

  return (
    <main className="page-shell narrow stack large">
      <section className="form-hero stack compact">
        <div className="eyebrow">Public form</div>
        <h1>{form.title}</h1>
        {form.description && <p>{form.description}</p>}
      </section>

      {form.settings.collectEmail && (
        <section className="panel stack compact">
          <label>
            Email address <span className="required">*</span>
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="name@example.com"
            />
          </label>
          <p className="muted small-text">
            {form.settings.responseRestriction === "one_per_email"
              ? "Only one response is allowed per email address."
              : "Repeated responses are allowed."}
          </p>
        </section>
      )}

      {form.questions.map((question) => (
        <section className="panel stack compact" key={question.id}>
          <label className="question-label">
            {question.title} {question.required && <span className="required">*</span>}
          </label>
          {question.description && <p className="muted small-text">{question.description}</p>}

          {question.type === "short_text" && (
            <input
              value={(answers[question.id] as string) ?? ""}
              onChange={(event) => setAnswer(question.id, event.target.value)}
            />
          )}

          {question.type === "paragraph" && (
            <textarea
              rows={5}
              value={(answers[question.id] as string) ?? ""}
              onChange={(event) => setAnswer(question.id, event.target.value)}
            />
          )}

          {question.type === "dropdown" && (
            <select
              value={(answers[question.id] as string) ?? ""}
              onChange={(event) => setAnswer(question.id, event.target.value)}
            >
              <option value="">Select an option</option>
              {question.options.map((option) => (
                <option value={option} key={option}>{option}</option>
              ))}
            </select>
          )}

          {question.type === "multiple_choice" && (
            <div className="stack compact">
              {question.options.map((option) => (
                <label className="check-row" key={option}>
                  <input
                    type="radio"
                    name={question.id}
                    checked={answers[question.id] === option}
                    onChange={() => setAnswer(question.id, option)}
                  />
                  <span>{option}</span>
                </label>
              ))}
            </div>
          )}

          {question.type === "checkbox" && (
            <div className="stack compact">
              {question.options.map((option) => (
                <label className="check-row" key={option}>
                  <input
                    type="checkbox"
                    checked={
                      Array.isArray(answers[question.id]) &&
                      (answers[question.id] as string[]).includes(option)
                    }
                    onChange={() => toggleCheckbox(question.id, option)}
                  />
                  <span>{option}</span>
                </label>
              ))}
            </div>
          )}
        </section>
      ))}

      {error && <p className="error-text">{error}</p>}

      <button type="button" className="button primary" disabled={submitting} onClick={submit}>
        {submitting ? "Submitting…" : "Submit response"}
      </button>
    </main>
  );
}
