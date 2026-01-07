
import React from 'react';
import { Editor } from '@tiptap/react';

interface ToolbarProps {
  editor: Editor | null;
}

const Toolbar: React.FC<ToolbarProps> = ({ editor }) => {
  if (!editor) return null;

  const Button = ({ onClick, active, children, title }: any) => (
    <button
      onClick={onClick}
      title={title}
      className={`p-2 rounded hover:bg-slate-200 transition-colors ${
        active ? 'bg-indigo-100 text-indigo-700 font-bold' : 'text-slate-600'
      }`}
    >
      {children}
    </button>
  );

  return (
    <div className="flex flex-wrap items-center gap-1 p-2 border-b border-slate-200 bg-white sticky top-0 z-10">
      <Button 
        onClick={() => editor.chain().focus().toggleBold().run()} 
        active={editor.isActive('bold')}
        title="Bold"
      >
        B
      </Button>
      <Button 
        onClick={() => editor.chain().focus().toggleItalic().run()} 
        active={editor.isActive('italic')}
        title="Italic"
      >
        I
      </Button>
      <div className="w-px h-6 bg-slate-200 mx-1" />
      <Button 
        onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()} 
        active={editor.isActive('heading', { level: 1 })}
        title="Heading 1"
      >
        H1
      </Button>
      <Button 
        onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()} 
        active={editor.isActive('heading', { level: 2 })}
        title="Heading 2"
      >
        H2
      </Button>
      <div className="w-px h-6 bg-slate-200 mx-1" />
      <Button 
        onClick={() => editor.chain().focus().toggleBulletList().run()} 
        active={editor.isActive('bulletList')}
        title="Bullet List"
      >
        • List
      </Button>
      <div className="flex-grow" />
      <div className="text-xs text-slate-400 px-2 italic">
        Changes sync automatically
      </div>
    </div>
  );
};

export default Toolbar;
