
import React, { useState, useEffect, useCallback } from 'react';
import NexusEditor from './components/Editor';
import { User, DocumentMetadata, DocumentContent } from './types';

const STORAGE_KEY_USER = 'nexus_user';
const STORAGE_KEY_DOCS = 'nexus_docs';
const COLORS = ['#ef4444', '#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899'];

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [docs, setDocs] = useState<DocumentMetadata[]>([]);
  const [currentDoc, setCurrentDoc] = useState<DocumentContent | null>(null);
  const [isAuthLoading, setIsAuthLoading] = useState(true);

  const loadData = useCallback(() => {
    const savedDocs = localStorage.getItem(STORAGE_KEY_DOCS);
    if (savedDocs) {
      setDocs(JSON.parse(savedDocs));
    }
    
    // If we have a current doc, refresh its content from storage too
    if (currentDoc) {
      const savedContent = localStorage.getItem(`doc_content_${currentDoc.id}`);
      if (savedContent && savedContent !== currentDoc.content) {
        setCurrentDoc(prev => prev ? { ...prev, content: savedContent } : null);
      }
    }
  }, [currentDoc]);

  useEffect(() => {
    const savedUser = localStorage.getItem(STORAGE_KEY_USER);
    if (savedUser) setUser(JSON.parse(savedUser));
    
    loadData();
    setIsAuthLoading(false);

    // Sync across tabs
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY_DOCS || e.key?.startsWith('doc_content_')) {
        loadData();
      }
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, [loadData]);

  const handleLogin = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const email = formData.get('email') as string;
    const name = email.split('@')[0] || 'User';
    
    const newUser: User = {
      id: Math.random().toString(36).substr(2, 9),
      name,
      email,
      color: COLORS[Math.floor(Math.random() * COLORS.length)]
    };
    
    setUser(newUser);
    localStorage.setItem(STORAGE_KEY_USER, JSON.stringify(newUser));
  };

  const handleCreateDoc = () => {
    if (!user) return;
    const newDoc: DocumentMetadata = {
      id: Math.random().toString(36).substr(2, 9),
      title: 'New Document',
      updatedAt: Date.now(),
      ownerId: user.id
    };
    const updatedDocs = [newDoc, ...docs];
    setDocs(updatedDocs);
    localStorage.setItem(STORAGE_KEY_DOCS, JSON.stringify(updatedDocs));
    handleSelectDoc(newDoc.id);
  };

  const handleSelectDoc = (id: string) => {
    const meta = docs.find(d => d.id === id);
    if (meta) {
      const savedContent = localStorage.getItem(`doc_content_${id}`);
      setCurrentDoc({
        ...meta,
        content: savedContent || '<p>Start collaborating...</p>',
        version: 1
      });
    }
  };

  const updateDocContent = (content: string) => {
    if (currentDoc) {
      localStorage.setItem(`doc_content_${currentDoc.id}`, content);
      // No need to set state for currentDoc to avoid re-renders of the editor itself
      // The editor handles its own internal state.
    }
  };

  if (isAuthLoading) return <div className="h-screen flex items-center justify-center font-medium text-slate-500">Initializing Nexus...</div>;

  if (!user) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-2xl p-10 border border-slate-100">
          <div className="text-center mb-10">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-indigo-600 text-white rounded-2xl shadow-lg mb-4 font-black text-2xl">N</div>
            <h1 className="text-4xl font-black text-slate-900 tracking-tight">Nexus</h1>
            <p className="mt-2 text-slate-500 font-medium">Real-time collaborative editing.</p>
          </div>
          <form onSubmit={handleLogin} className="space-y-6">
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-widest ml-1">Work Email</label>
              <input 
                name="email" 
                type="email" 
                required 
                className="block w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:bg-white outline-none transition-all text-slate-800"
                placeholder="name@company.com"
              />
            </div>
            <button 
              type="submit" 
              className="w-full py-4 px-6 bg-slate-900 text-white rounded-xl font-bold shadow-lg hover:bg-slate-800 active:scale-[0.98] transition-all"
            >
              Get Started
            </button>
          </form>
          <div className="mt-8 pt-8 border-t border-slate-100 text-center">
             <p className="text-sm text-slate-400 italic">Open this app in two tabs to see real-time sync.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden text-slate-900">
      {/* Sidebar */}
      <aside className="w-72 bg-white border-r border-slate-200 flex flex-col hidden lg:flex">
        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-bold text-sm">N</div>
            <span className="font-black text-xl tracking-tight">Nexus</span>
          </div>
          <button 
            onClick={handleCreateDoc}
            className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4"/></svg>
          </button>
        </div>
        
        <div className="flex-grow overflow-y-auto p-4 space-y-1">
          {docs.map(doc => (
            <div 
              key={doc.id}
              onClick={() => handleSelectDoc(doc.id)}
              className={`group flex items-center p-3 rounded-xl cursor-pointer transition-all ${
                currentDoc?.id === doc.id ? 'bg-slate-900 text-white shadow-md' : 'hover:bg-slate-50 text-slate-600'
              }`}
            >
              <svg className={`w-5 h-5 mr-3 flex-shrink-0 ${currentDoc?.id === doc.id ? 'text-indigo-400' : 'text-slate-400'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
              </svg>
              <span className="text-sm font-bold truncate flex-grow">{doc.title}</span>
            </div>
          ))}
        </div>

        <div className="p-6 bg-slate-50 border-t border-slate-100 flex items-center">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white text-sm font-bold shadow-inner" style={{ backgroundColor: user.color }}>
            {user.name[0].toUpperCase()}
          </div>
          <div className="ml-3 flex-grow overflow-hidden">
            <p className="text-sm font-bold truncate">{user.name}</p>
            <button onClick={() => { setUser(null); localStorage.removeItem(STORAGE_KEY_USER); }} className="text-[10px] font-black text-slate-400 hover:text-red-500 uppercase tracking-tighter">Sign Out</button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-grow flex flex-col overflow-hidden">
        {!currentDoc ? (
          <div className="flex-grow flex flex-col items-center justify-center p-12 bg-white">
             <div className="w-24 h-24 bg-indigo-50 rounded-[2.5rem] flex items-center justify-center mb-8 text-indigo-500 animate-pulse">
               <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/></svg>
             </div>
             <h2 className="text-3xl font-black mb-4 tracking-tight">Welcome back, {user.name}</h2>
             <p className="text-slate-500 max-w-sm text-center font-medium leading-relaxed">Select a workspace from the sidebar or create a new document to start collaborating.</p>
             <button onClick={handleCreateDoc} className="mt-10 px-8 py-3 bg-indigo-600 text-white rounded-xl font-bold shadow-xl hover:bg-indigo-700 transition-all">New Document</button>
          </div>
        ) : (
          <>
            <div className="h-20 px-8 flex items-center justify-between border-b border-slate-100 bg-white z-20">
              <input 
                type="text" 
                value={currentDoc.title}
                onChange={(e) => {
                  const newTitle = e.target.value;
                  const updatedDocs = docs.map(d => d.id === currentDoc.id ? { ...d, title: newTitle } : d);
                  setDocs(updatedDocs);
                  localStorage.setItem(STORAGE_KEY_DOCS, JSON.stringify(updatedDocs));
                  setCurrentDoc({ ...currentDoc, title: newTitle });
                }}
                className="text-xl font-black bg-transparent border-none focus:ring-0 w-full outline-none tracking-tight"
              />
              <div className="flex items-center space-x-2">
                 <div className="hidden sm:flex items-center px-3 py-1 bg-green-50 text-green-600 rounded-full text-[10px] font-black uppercase tracking-widest border border-green-100">Live Sync</div>
              </div>
            </div>
            
            <div className="flex-grow p-4 lg:p-12 overflow-y-auto bg-slate-50/50">
              <div className="max-w-4xl mx-auto min-h-[80vh]">
                <NexusEditor 
                  document={currentDoc} 
                  currentUser={user} 
                  onUpdate={updateDocContent} 
                />
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
};

export default App;
