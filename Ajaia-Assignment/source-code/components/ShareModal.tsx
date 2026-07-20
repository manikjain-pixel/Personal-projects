"use client";
import { useState } from "react";
import { SEEDED_USERS } from "@/lib/users";
import type { DocumentDTO } from "@/lib/types";

export default function ShareModal({
  document,
  userId,
  onClose,
  onUpdated,
}: {
  document: DocumentDTO;
  userId: string;
  onClose: () => void;
  onUpdated: (doc: DocumentDTO) => void;
}) {
  const candidates = SEEDED_USERS.filter(
    (u) => u.id !== userId && !document.sharedWith.some((s) => s.id === u.id)
  );
  const [target, setTarget] = useState(candidates[0]?.id || "");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function update(method: "POST" | "DELETE", targetUserId: string) {
    setBusy(true);
    setError("");
    try {
      const response = await fetch(`/api/documents/${document.id}/share`, {
        method,
        headers: { "Content-Type": "application/json", "x-user-id": userId },
        body: JSON.stringify({ userId: targetUserId }),
      });
      const data = await response.json();
      if (!response.ok)
        throw new Error(data.error || "Unable to update sharing.");
      onUpdated(data.document);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to update sharing.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="modal-backdrop" onMouseDown={onClose}>
      <div className="modal" onMouseDown={(e) => e.stopPropagation()}>
        <h2>Share “{document.title}”</h2>
        <p>
          People with access can open and edit this document. Only the owner can
          change sharing or delete it.
        </p>
        {error && <div className="alert alert-error">{error}</div>}
        <div className="field">
          <label htmlFor="share-user">Add teammate</label>
          <select
            id="share-user"
            value={target}
            onChange={(e) => setTarget(e.target.value)}
            disabled={!candidates.length}
          >
            {candidates.length ? (
              candidates.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name} — {u.email}
                </option>
              ))
            ) : (
              <option>Everyone already has access</option>
            )}
          </select>
        </div>
        <button
          className="button button-primary"
          disabled={!target || busy}
          onClick={() => update("POST", target)}
        >
          Grant access
        </button>
        <div className="shared-list">
          <strong>People with access</strong>
          <div className="shared-row">
            <span>
              {document.owner.name} <small>(Owner)</small>
            </span>
          </div>
          {document.sharedWith.map((u) => (
            <div className="shared-row" key={u.id}>
              <span>{u.name}</span>
              <button
                className="button button-danger"
                disabled={busy}
                onClick={() => update("DELETE", u.id)}
              >
                Remove
              </button>
            </div>
          ))}
        </div>
        <div className="modal-actions">
          <button className="button button-secondary" onClick={onClose}>
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
