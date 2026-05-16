import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import { 
  Plus, Search, Tag, Sidebar as SidebarIcon, 
  Trash2, Share2, Sparkles, Brain, ListChecks,
  ChevronRight, Calendar, User as UserIcon
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

const Workspace = ({ user }) => {
  const [notes, setNotes] = useState([]);
  const [activeNote, setActiveNote] = useState(null);
  const [search, setSearch] = useState('');
  const [filterTag, setFilterTag] = useState('');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const navigate = useNavigate();

  const autoSaveTimer = useRef(null);

  useEffect(() => {
    fetchNotes();
  }, []);

  const fetchNotes = async () => {
    try {
      const res = await axios.get(`${import.meta.env.VITE_API_URL}/api/notes`, {
        headers: { 'x-auth-token': localStorage.getItem('token') }
      });
      setNotes(res.data);
      if (res.data.length > 0 && !activeNote) {
        setActiveNote(res.data[0]);
      }
    } catch (err) {
      toast.error('Failed to load notes');
    }
  };

  const createNote = async () => {
    try {
      const res = await axios.post(`${import.meta.env.VITE_API_URL}/api/notes`, 
        { title: 'New Note', content: '', tags: [], category: 'General' },
        { headers: { 'x-auth-token': localStorage.getItem('token') } }
      );
      setNotes([res.data, ...notes]);
      setActiveNote(res.data);
      toast.success('Note created');
    } catch (err) {
      toast.error('Failed to create note');
    }
  };

  const updateNote = async (updatedNote) => {
    try {
      await axios.put(`${import.meta.env.VITE_API_URL}/api/notes/${updatedNote._id}`, 
        updatedNote,
        { headers: { 'x-auth-token': localStorage.getItem('token') } }
      );
      setNotes(notes.map(n => n._id === updatedNote._id ? updatedNote : n));
    } catch (err) {
      console.error('Auto-save failed');
    }
  };

  const handleNoteChange = (e) => {
    const { name, value } = e.target;
    const updated = { ...activeNote, [name]: value };
    setActiveNote(updated);

    if (autoSaveTimer.current) clearTimeout(autoSaveTimer.current);
    autoSaveTimer.current = setTimeout(() => {
      updateNote(updated);
    }, 1000);
  };

  const deleteNote = async (id) => {
    if (!window.confirm('Delete this note?')) return;
    try {
      await axios.delete(`${import.meta.env.VITE_API_URL}/api/notes/${id}`, {
        headers: { 'x-auth-token': localStorage.getItem('token') }
      });
      const remaining = notes.filter(n => n._id !== id);
      setNotes(remaining);
      setActiveNote(remaining[0] || null);
      toast.success('Note deleted');
    } catch (err) {
      toast.error('Failed to delete note');
    }
  };

  const generateAiContent = async () => {
    if (!activeNote.content) return toast.error('Note is empty');
    setIsAiLoading(true);
    try {
      const res = await axios.post(`${import.meta.env.VITE_API_URL}/api/notes/${activeNote._id}/ai`, {}, {
        headers: { 'x-auth-token': localStorage.getItem('token') }
      });
      setActiveNote(res.data);
      setNotes(notes.map(n => n._id === res.data._id ? res.data : n));
      toast.success('AI magic complete!');
    } catch (err) {
      toast.error('AI generation failed');
    } finally {
      setIsAiLoading(false);
    }
  };

  const shareNote = () => {
    const isPublic = !activeNote.isPublic;
    updateNote({ ...activeNote, isPublic });
    setActiveNote({ ...activeNote, isPublic });
    if (isPublic) {
      const url = `${window.location.origin}/public/${activeNote._id}`;
      navigator.clipboard.writeText(url);
      toast.success('Public link copied to clipboard!');
    } else {
      toast.success('Note is now private');
    }
  };

  const filteredNotes = notes.filter(n => 
    n.title.toLowerCase().includes(search.toLowerCase()) || 
    n.content.toLowerCase().includes(search.toLowerCase())
  ).filter(n => filterTag ? n.tags.includes(filterTag) : true);

  return (
    <div className="workspace-container">
      <div 
        className={`overlay ${isSidebarOpen ? 'active' : ''}`} 
        onClick={() => setIsSidebarOpen(false)}
      ></div>
      {/* Sidebar */}
      <motion.aside 
        initial={false}
        animate={{ width: isSidebarOpen ? 300 : 0, opacity: isSidebarOpen ? 1 : 0 }}
        className={`sidebar ${isSidebarOpen ? 'open' : 'closed'}`}
      >
        <div style={{ padding: '20px', borderBottom: '1px solid var(--border)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
            <Sparkles size={24} color="var(--primary)" />
            <h2 style={{ fontSize: '1.2rem', fontWeight: '700' }}>AI Notes</h2>
          </div>
          <button className="btn btn-primary" style={{ width: '100%', marginBottom: '15px' }} onClick={createNote}>
            <Plus size={18} /> New Note
          </button>
          <div style={{ position: 'relative' }}>
            <Search size={16} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input 
              type="text" 
              placeholder="Search notes..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ paddingLeft: '35px', fontSize: '0.9rem' }}
            />
          </div>
        </div>

        <div style={{ flex: 1, overflowY: 'auto', padding: '10px' }}>
          {filteredNotes.map(note => (
            <div 
              key={note._id}
              onClick={() => setActiveNote(note)}
              style={{ 
                padding: '12px', 
                borderRadius: '8px', 
                cursor: 'pointer',
                marginBottom: '8px',
                background: activeNote?._id === note._id ? 'rgba(99, 102, 241, 0.1)' : 'transparent',
                border: activeNote?._id === note._id ? '1px solid var(--primary)' : '1px solid transparent',
                transition: 'all 0.2s'
              }}
            >
              <h3 style={{ fontSize: '0.95rem', marginBottom: '4px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {note.title || 'Untitled Note'}
              </h3>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {note.content.substring(0, 40) || 'No content yet...'}
              </p>
            </div>
          ))}
        </div>

        <div style={{ padding: '20px', borderTop: '1px solid var(--border)' }}>
           <div 
            onClick={() => navigate('/dashboard')}
            style={{ display: 'flex', alignItems: 'center', gap: '10px', color: 'var(--text-muted)', cursor: 'pointer' }}
          >
            <ListChecks size={18} />
            <span>Dashboard & Insights</span>
          </div>
        </div>
      </motion.aside>

      {/* Main Editor */}
      <main style={{ display: 'flex', flexDirection: 'column', height: '100vh', background: 'var(--bg-dark)' }}>
        <header style={{ padding: '15px 30px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
            <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="btn-secondary" style={{ padding: '8px', borderRadius: '5px' }}>
              <SidebarIcon size={20} />
            </button>
            <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              {activeNote ? `Last edited: ${new Date(activeNote.updatedAt).toLocaleTimeString()}` : 'Select a note'}
            </span>
          </div>

          <div style={{ display: 'flex', gap: '10px' }}>
            {activeNote && (
              <>
                <button 
                  className={`btn ${isAiLoading ? 'btn-secondary' : 'btn-primary'}`} 
                  onClick={generateAiContent}
                  disabled={isAiLoading}
                >
                  <Brain size={18} /> {isAiLoading ? 'Thinking...' : 'AI Magic'}
                </button>
                <button className="btn btn-secondary" onClick={shareNote}>
                  <Share2 size={18} color={activeNote.isPublic ? 'var(--primary)' : 'currentColor'} />
                </button>
                <button className="btn btn-secondary" onClick={() => deleteNote(activeNote._id)}>
                  <Trash2 size={18} color="#ef4444" />
                </button>
              </>
            )}
            <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <UserIcon size={20} />
            </div>
          </div>
        </header>

        {activeNote ? (
          <div className="mobile-flex-col" style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
            <div className="mobile-editor-container" style={{ flex: 1, display: 'flex', flexDirection: 'column', padding: '40px', maxWidth: '800px', margin: '0 auto', width: '100%', overflowY: 'auto' }}>
              <input 
                type="text" 
                name="title"
                value={activeNote.title}
                onChange={handleNoteChange}
                placeholder="Note Title"
                className="mobile-text-xl"
                style={{ 
                  background: 'transparent', 
                  border: 'none', 
                  fontSize: '2.5rem', 
                  fontWeight: '700', 
                  marginBottom: '20px',
                  padding: 0
                }}
              />
              <div style={{ display: 'flex', gap: '15px', marginBottom: '20px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'var(--bg-card)', padding: '5px 12px', borderRadius: '20px', border: '1px solid var(--border)' }}>
                  <Tag size={14} color="var(--primary)" />
                  <input 
                    type="text" 
                    placeholder="Add tags (comma separated)" 
                    value={activeNote.tags.join(', ')}
                    onChange={(e) => handleNoteChange({ target: { name: 'tags', value: e.target.value.split(',').map(t => t.trim()) } })}
                    style={{ background: 'transparent', border: 'none', padding: 0, fontSize: '0.8rem', width: '150px' }}
                  />
                </div>
                <select 
                  name="category"
                  value={activeNote.category}
                  onChange={handleNoteChange}
                  style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '20px', padding: '5px 12px', fontSize: '0.8rem', color: 'var(--text-main)' }}
                >
                  <option value="General">General</option>
                  <option value="Work">Work</option>
                  <option value="Personal">Personal</option>
                  <option value="Ideas">Ideas</option>
                </select>
              </div>
              <textarea 
                name="content"
                value={activeNote.content}
                onChange={handleNoteChange}
                placeholder="Start writing..."
                style={{ 
                  background: 'transparent', 
                  border: 'none', 
                  fontSize: '1.1rem', 
                  lineHeight: '1.6', 
                  flex: 1, 
                  resize: 'none',
                  padding: 0
                }}
              />
            </div>

            {/* AI Insights Sidebar */}
            {activeNote.aiMetadata && (
              <aside className="mobile-w-full" style={{ width: '300px', borderLeft: '1px solid var(--border)', background: 'rgba(30, 41, 59, 0.3)', padding: '20px', overflowY: 'auto' }}>
                <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px', color: 'var(--primary)' }}>
                  <Brain size={18} /> AI Insights
                </h3>

                {activeNote.aiMetadata.suggestedTitle && (
                  <div className="glass-card" style={{ padding: '15px', marginBottom: '20px', fontSize: '0.9rem' }}>
                    <h4 style={{ marginBottom: '8px', opacity: 0.8, display: 'flex', alignItems: 'center', gap: '5px' }}><Sparkles size={14} color="var(--primary)"/> Suggested Title</h4>
                    <p style={{ fontWeight: 'bold', color: 'var(--text-main)' }}>{activeNote.aiMetadata.suggestedTitle}</p>
                    <button 
                      onClick={() => handleNoteChange({ target: { name: 'title', value: activeNote.aiMetadata.suggestedTitle }})}
                      className="btn-secondary" 
                      style={{ marginTop: '10px', fontSize: '0.75rem', padding: '4px 8px', width: '100%' }}
                    >
                      Apply Title
                    </button>
                  </div>
                )}
                
                {activeNote.aiMetadata.summary && (
                  <div className="glass-card" style={{ padding: '15px', marginBottom: '20px', fontSize: '0.9rem' }}>
                    <h4 style={{ marginBottom: '8px', opacity: 0.8 }}>Summary</h4>
                    <p style={{ lineHeight: '1.5' }}>{activeNote.aiMetadata.summary}</p>
                  </div>
                )}

                {activeNote.aiMetadata.actionItems && activeNote.aiMetadata.actionItems.length > 0 && (
                  <div className="glass-card" style={{ padding: '15px', fontSize: '0.9rem' }}>
                    <h4 style={{ marginBottom: '10px', opacity: 0.8 }}>Action Items</h4>
                    <ul style={{ listStyle: 'none' }}>
                      {activeNote.aiMetadata.actionItems.map((item, i) => (
                        <li key={i} style={{ display: 'flex', gap: '8px', marginBottom: '8px' }}>
                          <ChevronRight size={14} style={{ marginTop: '3px', flexShrink: 0 }} />
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </aside>
            )}
          </div>
        ) : (
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
            <div style={{ textAlign: 'center' }}>
              <Brain size={64} style={{ marginBottom: '20px', opacity: 0.2 }} />
              <p>Select a note or create a new one to get started</p>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default Workspace;
