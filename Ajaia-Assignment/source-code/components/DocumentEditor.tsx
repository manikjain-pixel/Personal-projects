"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Underline from "@tiptap/extension-underline";
import Placeholder from "@tiptap/extension-placeholder";
import { ArrowLeft, Share2, Trash2 } from "lucide-react";
import type { DocumentDTO } from "@/lib/types";
import { UserProvider, UserSwitcher, useCurrentUser } from "./UserContext";
import EditorToolbar from "./EditorToolbar";
import ShareModal from "./ShareModal";

function Editor({ documentId }: { documentId: string }) {
  const { userId } = useCurrentUser();
  const router = useRouter();
  const [doc, setDoc] = useState<DocumentDTO | null>(null);
  const [title, setTitle] = useState("");
  const [error, setError] = useState("");
  const [status, setStatus] = useState("Loading...");
  const [shareOpen, setShareOpen] = useState(false);
  const loadedId = useRef<string | null>(null);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit,
      Underline,
      Placeholder.configure({ placeholder: "Start writing your document..." }),
    ],
    content: "<p></p>",
    onUpdate: () => scheduleSave(),
    editorProps: { attributes: { class: "tiptap" } },
  });

  const save = useCallback(
    async (nextTitle?: string, nextContent?: string) => {
      if (!doc || !editor) return;
      setStatus("Saving...");
      try {
        const response = await fetch(`/api/documents/${doc.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json", "x-user-id": userId },
          body: JSON.stringify({
            title: nextTitle ?? title,
            content: nextContent ?? editor.getHTML(),
          }),
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Save failed.");
        setDoc(data.document);
        setStatus("Saved");
      } catch (e) {
        setStatus("Save failed");
        setError(e instanceof Error ? e.message : "Save failed.");
      }
    },
    [doc, editor, title, userId]
  );
  function scheduleSave() {
    if (!doc || !editor) return;
    setStatus("Unsaved changes");
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => save(title, editor.getHTML()), 800);
  }

  useEffect(() => {
    async function load() {
      setError("");
      setStatus("Loading...");
      try {
        const response = await fetch(`/api/documents/${documentId}`, {
          headers: { "x-user-id": userId },
          cache: "no-store",
        });
        const data = await response.json();
        if (!response.ok)
          throw new Error(data.error || "Unable to open document.");
        setDoc(data.document);
        setTitle(data.document.title);
        loadedId.current = data.document.id;
        editor?.commands.setContent(data.document.content || "<p></p>", {
          emitUpdate: false,
        });
        setStatus("Saved");
      } catch (e) {
        setError(e instanceof Error ? e.message : "Unable to open document.");
        setStatus("");
      }
    }
    load();
  }, [documentId, userId, editor]);
  useEffect(
    () => () => {
      if (saveTimer.current) clearTimeout(saveTimer.current);
    },
    []
  );
  async function deleteDoc() {
    if (!doc || !confirm("Delete this document permanently?")) return;
    const response = await fetch(`/api/documents/${doc.id}`, {
      method: "DELETE",
      headers: { "x-user-id": userId },
    });
    if (response.ok) router.push("/");
    else {
      const data = await response.json();
      setError(data.error || "Unable to delete document.");
    }
  }
  function titleChanged(value: string) {
    setTitle(value);
    setStatus("Unsaved changes");
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => save(value, editor?.getHTML()), 800);
  }
  if (error && !doc)
    return (
      <div className="container">
        <div className="alert alert-error">{error}</div>
        <button
          className="button button-secondary"
          onClick={() => router.push("/")}
        >
          Back to dashboard
        </button>
      </div>
    );
  return (
    <div className="editor-shell">
      <header className="editor-header">
        <button
          className="back"
          aria-label="Back"
          onClick={() => router.push("/")}
        >
          <ArrowLeft size={19} />
        </button>
        <input
          aria-label="Document title"
          className="title-input"
          maxLength={120}
          value={title}
          onChange={(e) => titleChanged(e.target.value)}
          onBlur={() => save(title, editor?.getHTML())}
        />
        <span className="editor-spacer" />
        <span className="save-status">{status}</span>
        {doc?.access === "owner" && (
          <>
            <button
              className="button button-secondary"
              onClick={() => setShareOpen(true)}
            >
              <Share2 size={16} />
              Share
            </button>
            <button
              className="button button-danger"
              aria-label="Delete document"
              onClick={deleteDoc}
            >
              <Trash2 size={16} />
            </button>
          </>
        )}
        <UserSwitcher />
      </header>
      <EditorToolbar editor={editor} />
      {error && (
        <div className="container" style={{ paddingTop: 12, paddingBottom: 0 }}>
          <div className="alert alert-error">{error}</div>
        </div>
      )}
      <main className="paper-wrap">
        <div className="paper">
          <EditorContent editor={editor} />
        </div>
      </main>
      {shareOpen && doc && (
        <ShareModal
          document={doc}
          userId={userId}
          onClose={() => setShareOpen(false)}
          onUpdated={(updated) => setDoc(updated)}
        />
      )}
    </div>
  );
}
export default function DocumentEditor({ documentId }: { documentId: string }) {
  return (
    <UserProvider>
      <Editor documentId={documentId} />
    </UserProvider>
  );
}
