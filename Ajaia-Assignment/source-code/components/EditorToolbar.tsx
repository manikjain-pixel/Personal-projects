"use client";
import type { Editor } from "@tiptap/react";
import {
  Bold,
  Italic,
  Underline,
  List,
  ListOrdered,
  Heading1,
  Heading2,
  Undo2,
  Redo2,
} from "lucide-react";

export default function EditorToolbar({ editor }: { editor: Editor | null }) {
  if (!editor) return null;
  const tools = [
    {
      label: "Bold",
      icon: <Bold size={17} />,
      active: editor.isActive("bold"),
      run: () => editor.chain().focus().toggleBold().run(),
    },
    {
      label: "Italic",
      icon: <Italic size={17} />,
      active: editor.isActive("italic"),
      run: () => editor.chain().focus().toggleItalic().run(),
    },
    {
      label: "Underline",
      icon: <Underline size={17} />,
      active: editor.isActive("underline"),
      run: () => editor.chain().focus().toggleUnderline().run(),
    },
    {
      label: "Heading 1",
      icon: <Heading1 size={17} />,
      active: editor.isActive("heading", { level: 1 }),
      run: () => editor.chain().focus().toggleHeading({ level: 1 }).run(),
    },
    {
      label: "Heading 2",
      icon: <Heading2 size={17} />,
      active: editor.isActive("heading", { level: 2 }),
      run: () => editor.chain().focus().toggleHeading({ level: 2 }).run(),
    },
    {
      label: "Bulleted list",
      icon: <List size={17} />,
      active: editor.isActive("bulletList"),
      run: () => editor.chain().focus().toggleBulletList().run(),
    },
    {
      label: "Numbered list",
      icon: <ListOrdered size={17} />,
      active: editor.isActive("orderedList"),
      run: () => editor.chain().focus().toggleOrderedList().run(),
    },
  ];
  return (
    <div className="toolbar" role="toolbar" aria-label="Formatting toolbar">
      {tools.slice(0, 3).map((t) => (
        <button
          key={t.label}
          title={t.label}
          aria-label={t.label}
          className={`tool-button ${t.active ? "active" : ""}`}
          onClick={t.run}
        >
          {t.icon}
        </button>
      ))}
      <span className="divider" />
      {tools.slice(3).map((t) => (
        <button
          key={t.label}
          title={t.label}
          aria-label={t.label}
          className={`tool-button ${t.active ? "active" : ""}`}
          onClick={t.run}
        >
          {t.icon}
        </button>
      ))}
      <span className="divider" />
      <button
        className="tool-button"
        title="Undo"
        onClick={() => editor.chain().focus().undo().run()}
      >
        <Undo2 size={17} />
      </button>
      <button
        className="tool-button"
        title="Redo"
        onClick={() => editor.chain().focus().redo().run()}
      >
        <Redo2 size={17} />
      </button>
    </div>
  );
}
