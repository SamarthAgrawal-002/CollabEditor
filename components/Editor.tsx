
import React, { useEffect, useState, useRef } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Placeholder from '@tiptap/extension-placeholder';
import Toolbar from './Toolbar';
import { User, DocumentContent, SyncMessageType, SyncMessage } from '../types';
import { syncServer } from '../services/mockSync';

interface EditorProps {
  document: DocumentContent;
  currentUser: User;
  onUpdate: (content: string) => void;
}

const NexusEditor: React.FC<EditorProps> = ({ document, currentUser, onUpdate }) => {
  const [collaborators, setCollaborators] = useState<Record<string, { name: string, color: string, pos: number }>>({});
  const isRemoteUpdate = useRef(false);

  const editor = useEditor({
    extensions: [
      StarterKit,
      Placeholder.configure({
        placeholder: 'Start writing your masterpiece...',
      }),
    ],
    content: document.content,
    onUpdate: ({ editor }) => {
      if (isRemoteUpdate.current) {
        isRemoteUpdate.current = false;
        return;
      }
      const html = editor.getHTML();
      onUpdate(html);

      // Broadcast update
      syncServer.broadcast({
        type: SyncMessageType.UPDATE,
        documentId: document.id,
        userId: currentUser.id,
        payload: { content: html },
        timestamp: Date.now()
      });
    },
    onSelectionUpdate: ({ editor }) => {
      syncServer.broadcast({
        type: SyncMessageType.CURSOR,
        documentId: document.id,
        userId: currentUser.id,
        payload: { 
          pos: editor.state.selection.from,
          name: currentUser.name,
          color: currentUser.color
        },
        timestamp: Date.now()
      });
    }
  });

  useEffect(() => {
    const unsubscribe = syncServer.subscribe((msg: SyncMessage) => {
      if (msg.documentId !== document.id) return;
      if (msg.userId === currentUser.id) return;

      switch (msg.type) {
        case SyncMessageType.UPDATE:
          if (editor) {
            isRemoteUpdate.current = true;
            const { from, to } = editor.state.selection;
            editor.commands.setContent(msg.payload.content, false);
            // Restore selection if possible
            try {
               editor.commands.setTextSelection({ from, to });
            } catch (e) { /* Ignore */ }
          }
          break;
        case SyncMessageType.CURSOR:
          setCollaborators(prev => ({
            ...prev,
            [msg.userId]: {
              name: msg.payload.name,
              color: msg.payload.color,
              pos: msg.payload.pos
            }
          }));
          break;
      }
    });

    return () => { unsubscribe(); };
  }, [editor, document.id, currentUser.id]);

  return (
    <div className="flex flex-col h-full bg-white shadow-sm rounded-lg border border-slate-200 overflow-hidden relative">
      <Toolbar editor={editor} />
      
      {/* Collaborator Avatars in Header Area (Virtual) */}
      <div className="absolute top-16 right-4 flex -space-x-2 z-20 pointer-events-none">
        {Object.values(collaborators).map((c, i) => (
          <div 
            key={i}
            className="w-6 h-6 rounded-full border-2 border-white flex items-center justify-center text-[10px] text-white font-bold shadow-sm transition-all duration-500"
            style={{ backgroundColor: c.color, transform: 'scale(1)' }}
            title={c.name}
          >
            {c.name[0].toUpperCase()}
          </div>
        ))}
      </div>

      <div className="flex-grow overflow-y-auto">
        <EditorContent editor={editor} />
      </div>

      {/* Cursor Overlays could be added here via ProseMirror decorations, 
          but for simplicity in this MVP we show them in the avatar bar above. */}
    </div>
  );
};

export default NexusEditor;
