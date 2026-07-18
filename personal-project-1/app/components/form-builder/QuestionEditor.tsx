"use client";

import { FormQuestion, QuestionType } from "@/app/types/form";

const labels: Record<QuestionType, string> = {
  short_text: "Short answer",
  paragraph: "Paragraph",
  multiple_choice: "Multiple choice",
  checkbox: "Checkboxes",
  dropdown: "Dropdown",
};

const optionTypes = new Set<QuestionType>([
  "multiple_choice",
  "checkbox",
  "dropdown",
]);

interface QuestionEditorProps {
  question: FormQuestion;
  index: number;
  total: number;
  onChange: (question: FormQuestion) => void;
  onRemove: () => void;
  onMove: (direction: -1 | 1) => void;
}

export default function QuestionEditor({
  question,
  index,
  total,
  onChange,
  onRemove,
  onMove,
}: QuestionEditorProps) {
  const updateType = (type: QuestionType) => {
    onChange({
      ...question,
      type,
      options: optionTypes.has(type)
        ? question.options.length
          ? question.options
          : ["Option 1"]
        : [],
    });
  };

  const updateOption = (optionIndex: number, value: string) => {
    const options = [...question.options];
    options[optionIndex] = value;
    onChange({ ...question, options });
  };

  return (
    <article className="question-card stack">
      <div className="question-toolbar">
        <span className="question-number">Question {index + 1}</span>
        <div className="inline-actions">
          <button
            type="button"
            className="button ghost small"
            disabled={index === 0}
            onClick={() => onMove(-1)}
          >
            Move up
          </button>
          <button
            type="button"
            className="button ghost small"
            disabled={index === total - 1}
            onClick={() => onMove(1)}
          >
            Move down
          </button>
          <button type="button" className="button danger small" onClick={onRemove}>
            Delete
          </button>
        </div>
      </div>

      <div className="field-grid two">
        <label>
          Question
          <input
            value={question.title}
            onChange={(event) => onChange({ ...question, title: event.target.value })}
            placeholder="Enter your question"
          />
        </label>

        <label>
          Type
          <select
            value={question.type}
            onChange={(event) => updateType(event.target.value as QuestionType)}
          >
            {Object.entries(labels).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <label>
        Description <span className="muted">(optional)</span>
        <input
          value={question.description}
          onChange={(event) =>
            onChange({ ...question, description: event.target.value })
          }
          placeholder="Help text for this question"
        />
      </label>

      {optionTypes.has(question.type) && (
        <div className="stack compact">
          <strong>Options</strong>
          {question.options.map((option, optionIndex) => (
            <div className="option-row" key={`${question.id}-${optionIndex}`}>
              <input
                value={option}
                onChange={(event) => updateOption(optionIndex, event.target.value)}
                placeholder={`Option ${optionIndex + 1}`}
              />
              <button
                type="button"
                className="button ghost small"
                disabled={question.options.length === 1}
                onClick={() =>
                  onChange({
                    ...question,
                    options: question.options.filter((_, current) => current !== optionIndex),
                  })
                }
              >
                Remove
              </button>
            </div>
          ))}
          <button
            type="button"
            className="button secondary small align-start"
            onClick={() =>
              onChange({
                ...question,
                options: [...question.options, `Option ${question.options.length + 1}`],
              })
            }
          >
            Add option
          </button>
        </div>
      )}

      <label className="check-row">
        <input
          type="checkbox"
          checked={question.required}
          onChange={(event) => onChange({ ...question, required: event.target.checked })}
        />
        <span>Required question</span>
      </label>
    </article>
  );
}
