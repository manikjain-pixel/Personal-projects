"use client";

import { useEffect, useState } from "react";
import { requestJson } from "@/app/lib/client-api";
import { FormRecord } from "@/app/types/form";

interface FormsListProps {
  initialUsername: string;
}

export default function FormsList({ initialUsername }: FormsListProps) {
  const [username, setUsername] = useState(initialUsername);
  const [forms, setForms] = useState<FormRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const fetchForms = async (value: string) => {
    const normalized = value.trim();
    if (!normalized) return;

    setLoading(true);
    setError("");

    try {
      localStorage.setItem("form-studio-username", normalized);
      setForms(
        await requestJson<FormRecord[]>(
          `/api/forms?createdBy=${encodeURIComponent(normalized)}`
        )
      );
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Unable to load forms.");
    } finally {
      setLoading(false);
    }
  };

  const loadForms = async () => fetchForms(username);

  useEffect(() => {
    const resolved = initialUsername || localStorage.getItem("form-studio-username") || "";
    setUsername(resolved);
    if (resolved) void fetchForms(resolved);
    // The initial owner is resolved once when the dashboard opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialUsername]);

  const deleteForm = async (formId: string) => {
    if (!confirm("Delete this form and all of its responses?")) return;

    try {
      await requestJson<{ id: string }>(
        `/api/forms/${formId}?createdBy=${encodeURIComponent(username)}`,
        { method: "DELETE" }
      );
      setForms((current) => current.filter((form) => form._id !== formId));
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : "Unable to delete form.");
    }
  };

  const copyLink = async (formId: string) => {
    const link = `${window.location.origin}/form/${formId}`;
    await navigator.clipboard.writeText(link);
  };

  return (
    <main className="page-shell wide stack large">
      <header className="page-header">
        <div>
          <div className="eyebrow">Dashboard</div>
          <h1>Existing forms</h1>
          <p className="muted">Manage drafts, published links, and responses.</p>
        </div>
        <a className="button primary" href={`/forms/new?username=${encodeURIComponent(username)}`}>
          New form
        </a>
      </header>

      <section className="panel filter-row">
        <label>
          Username
          <input value={username} onChange={(event) => setUsername(event.target.value)} />
        </label>
        <button type="button" className="button secondary" onClick={loadForms}>
          Refresh
        </button>
      </section>

      {error && <p className="error-text">{error}</p>}
      {loading && <p className="muted">Loading forms…</p>}

      <section className="card-grid">
        {forms.map((form) => (
          <article className="form-card stack compact" key={form._id}>
            <div className="form-card-header">
              <div>
                <span className={`status ${form.status}`}>{form.status}</span>
                <h2>{form.title}</h2>
              </div>
              <span className="muted">{form.questions.length} questions</span>
            </div>

            <p className="muted clamp">{form.description || "No description"}</p>
            <div className="metric-row">
              <span><strong>{form.responseCount ?? 0}</strong> responses</span>
              <span>Updated {new Date(form.updatedAt).toLocaleDateString()}</span>
            </div>

            <div className="inline-actions wrap">
              <a className="button secondary small" href={`/forms/${form._id}/edit?username=${encodeURIComponent(username)}`}>
                Edit
              </a>
              <a className="button secondary small" href={`/forms/${form._id}/responses?username=${encodeURIComponent(username)}`}>
                Responses
              </a>
              {form.status === "published" && (
                <>
                  <a className="button ghost small" href={`/form/${form._id}`} target="_blank" rel="noreferrer">
                    Open
                  </a>
                  <button type="button" className="button ghost small" onClick={() => copyLink(form._id)}>
                    Copy link
                  </button>
                </>
              )}
              <button type="button" className="button danger small" onClick={() => deleteForm(form._id)}>
                Delete
              </button>
            </div>
          </article>
        ))}
      </section>

      {!loading && forms.length === 0 && (
        <div className="empty-state">No forms found for this username.</div>
      )}
    </main>
  );
}
