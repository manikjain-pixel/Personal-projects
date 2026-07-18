"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function HomePage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [error, setError] = useState("");
  const [redirectContext, setRedirectContext] = useState({
    prompt: "",
    sourceApp: "",
    externalUserId: "",
  });

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const redirectedUsername = params.get("username") ?? "";
    const storedUsername = localStorage.getItem("form-studio-username") ?? "";
    setUsername(redirectedUsername || storedUsername);
    setRedirectContext({
      prompt: params.get("prompt") ?? "",
      sourceApp: params.get("sourceApp") ?? "",
      externalUserId: params.get("externalUserId") ?? "",
    });
  }, []);

  const navigate = (path: "new" | "existing") => {
    if (!username.trim()) {
      setError("Enter a username to continue.");
      return;
    }

    localStorage.setItem("form-studio-username", username.trim());
    const encoded = encodeURIComponent(username.trim());

    if (path === "existing") {
      router.push(`/forms?username=${encoded}`);
      return;
    }

    const params = new URLSearchParams({ username: username.trim() });
    if (redirectContext.prompt) params.set("prompt", redirectContext.prompt);
    if (redirectContext.sourceApp) params.set("sourceApp", redirectContext.sourceApp);
    if (redirectContext.externalUserId) {
      params.set("externalUserId", redirectContext.externalUserId);
    }
    router.push(`/forms/new?${params.toString()}`);
  };

  return (
    <main className="landing-shell">
      <section className="landing-card stack large">
        <div>
          <div className="eyebrow">Form Studio</div>
          <h1>Build forms manually or through AI.</h1>
          <p className="lead">
            A Google Forms practice clone built with Next.js, Node.js, MongoDB, and an
            AI-ready orchestration layer.
          </p>
        </div>

        <label>
          Username
          <input
            value={username}
            onChange={(event) => {
              setUsername(event.target.value);
              setError("");
            }}
            placeholder="Manik"
          />
        </label>

        {error && <p className="error-text">{error}</p>}

        <div className="landing-actions">
          <button type="button" className="button primary" onClick={() => navigate("new")}>
            Create new form
          </button>
          <button type="button" className="button secondary" onClick={() => navigate("existing")}>
            Existing forms
          </button>
        </div>

        <p className="notice">
          No login is used yet. The username is a practice-only ownership key.
        </p>
      </section>
    </main>
  );
}
