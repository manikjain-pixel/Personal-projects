"use client";

interface AiFormPanelProps {
  prompt: string;
  loading: boolean;
  error: string;
  onPromptChange: (prompt: string) => void;
  onGenerate: () => void;
}

export default function AiFormPanel({
  prompt,
  loading,
  error,
  onPromptChange,
  onGenerate,
}: AiFormPanelProps) {
  return (
    <section className="panel ai-panel stack">
      <div>
        <div className="eyebrow">AI layer</div>
        <h2>Create or modify with a prompt</h2>
        <p className="muted">
          Redirected portfolio prompts can be prefilled here. Nothing is created until
          you press Generate.
        </p>
      </div>

      <label>
        Prompt
        <textarea
          rows={4}
          value={prompt}
          onChange={(event) => onPromptChange(event.target.value)}
          placeholder="Create a customer feedback form with email, rating, and comments"
        />
      </label>

      {error && <p className="error-text">{error}</p>}

      <button
        type="button"
        className="button primary align-start"
        disabled={loading || !prompt.trim()}
        onClick={onGenerate}
      >
        {loading ? "Generating…" : "Generate with AI"}
      </button>
    </section>
  );
}
