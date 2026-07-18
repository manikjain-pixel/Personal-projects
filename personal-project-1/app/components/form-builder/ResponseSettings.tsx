"use client";

import { FormSettings } from "@/app/types/form";

interface ResponseSettingsProps {
  settings: FormSettings;
  onChange: (settings: FormSettings) => void;
}

export default function ResponseSettings({
  settings,
  onChange,
}: ResponseSettingsProps) {
  const onePerEmail = settings.responseRestriction === "one_per_email";

  return (
    <section className="panel stack">
      <div>
        <h2>Response settings</h2>
        <p className="muted">Control email collection and duplicate submissions.</p>
      </div>

      <label className="check-row">
        <input
          type="checkbox"
          checked={settings.collectEmail}
          disabled={onePerEmail}
          onChange={(event) =>
            onChange({ ...settings, collectEmail: event.target.checked })
          }
        />
        <span>Collect respondent email</span>
      </label>

      <label className="check-row">
        <input
          type="checkbox"
          checked={settings.responseRestriction === "allow_multiple"}
          onChange={(event) =>
            onChange({
              collectEmail: event.target.checked ? settings.collectEmail : true,
              responseRestriction: event.target.checked
                ? "allow_multiple"
                : "one_per_email",
            })
          }
        />
        <span>Allow repeated responses from the same email</span>
      </label>

      {onePerEmail && (
        <p className="notice">
          Email collection is required because each address can submit only once.
        </p>
      )}
    </section>
  );
}
