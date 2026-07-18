"use client";

import { useEffect, useState } from "react";
import { requestJson } from "@/app/lib/client-api";
import { FormRecord, FormResponseRecord } from "@/app/types/form";

interface ResponsesViewerProps {
  formId: string;
  initialUsername: string;
}

export default function ResponsesViewer({
  formId,
  initialUsername,
}: ResponsesViewerProps) {
  const [username, setUsername] = useState(initialUsername);
  const [data, setData] = useState<{
    form: FormRecord;
    responses: FormResponseRecord[];
  } | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!username) setUsername(localStorage.getItem("form-studio-username") ?? "");
  }, [username]);

  useEffect(() => {
    if (!username) return;
    requestJson<{ form: FormRecord; responses: FormResponseRecord[] }>(
      `/api/forms/${formId}/responses?createdBy=${encodeURIComponent(username)}`
    )
      .then(setData)
      .catch((loadError) =>
        setError(loadError instanceof Error ? loadError.message : "Unable to load responses.")
      );
  }, [formId, username]);

  if (error) return <main className="page-shell wide error-text">{error}</main>;
  if (!data) return <main className="page-shell wide muted">Loading responses…</main>;

  const answerFor = (response: FormResponseRecord, questionId: string) => {
    const answer = response.answers.find((item) => item.questionId === questionId)?.value;
    return Array.isArray(answer) ? answer.join(", ") : answer ?? "—";
  };

  return (
    <main className="page-shell wide stack large">
      <header className="page-header">
        <div>
          <div className="eyebrow">Responses</div>
          <h1>{data.form.title}</h1>
          <p className="muted">{data.responses.length} submitted responses</p>
        </div>
        <a className="button secondary" href={`/forms/${formId}/edit?username=${encodeURIComponent(username)}`}>
          Back to editor
        </a>
      </header>

      {data.responses.length === 0 ? (
        <div className="empty-state">No responses yet.</div>
      ) : (
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Submitted</th>
                {data.form.settings.collectEmail && <th>Email</th>}
                {data.form.questions.map((question) => (
                  <th key={question.id}>{question.title}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.responses.map((response) => (
                <tr key={response._id}>
                  <td>{new Date(response.submittedAt).toLocaleString()}</td>
                  {data.form.settings.collectEmail && <td>{response.respondentEmail}</td>}
                  {data.form.questions.map((question) => (
                    <td key={question.id}>{answerFor(response, question.id)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}
