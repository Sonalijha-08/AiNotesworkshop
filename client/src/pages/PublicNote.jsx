import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import { Sparkles, Brain, Clock, User } from 'lucide-react';

const PublicNote = () => {
  const { id } = useParams();
  const [note, setNote] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchNote();
  }, [id]);

  const fetchNote = async () => {
    try {
      const res = await axios.get(`${import.meta.env.VITE_API_URL}/api/notes/public/${id}`);
      setNote(res.data);
    } catch (err) {
      setError('Note not found or private');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <p>Loading shared note...</p>
    </div>
  );

  if (error) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center' }}>
      <div>
        <h1 style={{ marginBottom: '10px' }}>404</h1>
        <p>{error}</p>
      </div>
    </div>
  );

  return (
    <div style={{ background: '#0f172a', minHeight: '100vh', color: '#f8fafc' }}>
      <nav className="nav-container" style={{ padding: '20px 40px', borderBottom: '1px solid rgba(255,255,255,0.1)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <Sparkles color="#6366f1" size={24} />
          <span style={{ fontWeight: '700', fontSize: '1.2rem' }}>AI Workspace</span>
        </div>
        <div style={{ fontSize: '0.9rem', color: '#94a3b8', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <User size={16} /> Shared by {note.owner?.name}
        </div>
      </nav>

      <main style={{ maxWidth: '900px', margin: '60px auto', padding: '0 20px' }}>
        <h1 className="mobile-text-xl" style={{ fontSize: '3.5rem', marginBottom: '30px', fontWeight: '800' }}>{note.title}</h1>
        
        <div style={{ display: 'flex', gap: '20px', marginBottom: '40px', fontSize: '0.9rem', color: '#94a3b8' }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
            <Clock size={16} /> {new Date(note.updatedAt).toLocaleDateString()}
          </span>
          {note.category && (
            <span style={{ background: 'rgba(99, 102, 241, 0.1)', color: '#6366f1', padding: '2px 10px', borderRadius: '20px' }}>
              {note.category}
            </span>
          )}
        </div>

        <div style={{ fontSize: '1.2rem', lineHeight: '1.8', marginBottom: '60px', whiteSpace: 'pre-wrap' }}>
          {note.content}
        </div>

        {note.aiMetadata && (
          <div style={{ 
            background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.1) 0%, rgba(236, 72, 153, 0.1) 100%)',
            padding: '40px',
            borderRadius: '24px',
            border: '1px solid rgba(255,255,255,0.1)'
          }}>
            <h3 style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px', color: '#6366f1' }}>
              <Brain size={24} /> AI Analysis
            </h3>
            
            {note.aiMetadata.summary && (
              <div style={{ marginBottom: '30px' }}>
                <h4 style={{ color: '#f8fafc', marginBottom: '10px' }}>Summary</h4>
                <p style={{ color: '#94a3b8', lineHeight: '1.6' }}>{note.aiMetadata.summary}</p>
              </div>
            )}

            {note.aiMetadata.actionItems && note.aiMetadata.actionItems.length > 0 && (
              <div>
                <h4 style={{ color: '#f8fafc', marginBottom: '15px' }}>Action Items</h4>
                <ul style={{ listStyle: 'none', padding: 0 }}>
                  {note.aiMetadata.actionItems.map((item, i) => (
                    <li key={i} style={{ 
                      color: '#94a3b8', 
                      marginBottom: '10px', 
                      display: 'flex', 
                      gap: '12px',
                      background: 'rgba(255,255,255,0.03)',
                      padding: '12px',
                      borderRadius: '8px'
                    }}>
                      <span style={{ color: '#6366f1' }}>•</span> {item}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </main>

      <footer style={{ textAlign: 'center', padding: '60px 0', color: '#475569', fontSize: '0.9rem' }}>
        Created with AI Notes Workspace
      </footer>
    </div>
  );
};

export default PublicNote;
