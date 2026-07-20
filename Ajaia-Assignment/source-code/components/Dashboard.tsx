"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { FilePlus2, Upload, Files, Sparkles } from "lucide-react";
import { useRouter } from "next/navigation";
import type { DocumentDTO } from "@/lib/types";
import { UserProvider, UserSwitcher, useCurrentUser } from "./UserContext";

function stripHtml(html: string) { return html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim(); }
function asHtml(text: string) { return text.split(/\n{2,}/).map((p) => `<p>${p.replace(/\n/g,"<br>")}</p>`).join(""); }

function DashboardContent() {
  const { userId } = useCurrentUser();
  const [documents, setDocuments] = useState<DocumentDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [creating, setCreating] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  useEffect(() => {
    if (!userId) return;

    const fetchDocuments = async () => {
      setLoading(true);
      setError("");
      try {
        const response = await fetch("/api/documents", { headers: { "x-user-id": userId }, cache: "no-store" });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Unable to load documents.");
        setDocuments(data.documents);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Unable to load documents.");
      } finally {
        setLoading(false);
      }
    };

    void fetchDocuments();
  }, [userId]);

  async function createDocument(title = "Untitled document", content = "<p></p>") {
    setCreating(true); setError("");
    try {
      const response = await fetch("/api/documents", { method:"POST", headers:{"Content-Type":"application/json","x-user-id":userId}, body:JSON.stringify({title,content}) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Unable to create document.");
      router.push(`/documents/${data.document.id}`);
    } catch (e) { setError(e instanceof Error ? e.message : "Unable to create document."); setCreating(false); }
  }

  async function importFile(file: File) {
    const extension = file.name.split(".").pop()?.toLowerCase();
    if (!extension || !["txt","md"].includes(extension)) { setError("Only .txt and .md files are supported."); return; }
    if (file.size > 1024 * 1024) { setError("File must be smaller than 1 MB."); return; }
    const text = await file.text();
    const title = file.name.replace(/\.(txt|md)$/i, "") || "Imported document";
    await createDocument(title, asHtml(text));
  }

  const owned = documents.filter((doc) => doc.access === "owner");
  const shared = documents.filter((doc) => doc.access === "shared");
  const renderGrid = (docs: DocumentDTO[]) => docs.length ? (
    <div className="doc-grid">{docs.map((doc) => (
      <a className="doc-card" href={`/documents/${doc.id}`} key={doc.id}>
        <div className="doc-preview">{stripHtml(doc.content) || "Start writing your ideas..."}</div>
        <div className="doc-info"><h3 className="doc-title">{doc.title}</h3>
          <div className="doc-meta"><span>{new Date(doc.updatedAt).toLocaleDateString()}</span><span className={`badge badge-${doc.access}`}>{doc.access === "owner" ? "Owned" : `Shared by ${doc.owner.name}`}</span></div>
        </div>
      </a>
    ))}</div>
  ) : <div className="empty">No documents in this section yet.</div>;

  return <div className="shell">
    <header className="topbar"><div className="brand"><span className="brand-mark"><Files size={19}/></span>Draftly</div><UserSwitcher/></header>
    <main className="container">
      <section className="hero"><div><h1>Your team’s ideas, in one place.</h1><p>Create polished documents, import existing notes, and share work with teammates through a focused editing experience.</p></div>
        <div className="actions"><input ref={fileRef} hidden type="file" accept=".txt,.md,text/plain,text/markdown" onChange={(e)=>{const file=e.target.files?.[0];if(file) importFile(file);e.currentTarget.value="";}}/>
          <button className="button button-secondary" onClick={()=>fileRef.current?.click()}><Upload size={17}/>Import .txt/.md</button>
          <button className="button button-primary" disabled={creating} onClick={()=>createDocument()}><FilePlus2 size={17}/>{creating?"Creating...":"New document"}</button>
        </div>
      </section>
      {error && <div className="alert alert-error">{error}</div>}
      <div className="alert" style={{background:"#f4f3ff",border:"1px solid #d9d6fe",color:"#4438ca",display:"flex",gap:9,alignItems:"center"}}><Sparkles size={16}/>Switch users in the top-right to demonstrate owned and shared document access.</div>
      {loading ? <div className="doc-grid"><div className="skeleton"/><div className="skeleton"/><div className="skeleton"/></div> : <>
        <section className="section"><div className="section-head"><h2>Owned by you</h2><span className="count">{owned.length} documents</span></div>{renderGrid(owned)}</section>
        <section className="section"><div className="section-head"><h2>Shared with you</h2><span className="count">{shared.length} documents</span></div>{renderGrid(shared)}</section>
      </>}
    </main>
  </div>;
}

export default function Dashboard() { return <UserProvider><DashboardContent/></UserProvider>; }
