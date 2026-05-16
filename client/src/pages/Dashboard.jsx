import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { BarChart3, Activity, Tag, Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';
import Navbar from '../components/Navbar';

const Dashboard = ({ user, setUser }) => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const res = await axios.get(`${import.meta.env.VITE_API_URL}/api/stats`, {
        headers: { 'x-auth-token': localStorage.getItem('token') }
      });
      setStats(res.data);
    } catch (err) {
      console.error('Failed to load stats');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <p>Loading insights...</p>
    </div>
  );

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-dark)' }}>
      <Navbar user={user} setUser={setUser} />
      
      <div style={{ padding: '40px', maxWidth: '1200px', margin: '0 auto' }}>
        <header style={{ marginBottom: '40px' }}>
          <h1 style={{ fontSize: '2.5rem', marginBottom: '8px' }}>Workspace Insights</h1>
          <p style={{ color: 'var(--text-muted)' }}>Analyze your productivity and AI usage</p>
        </header>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '25px', marginBottom: '40px' }}>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-card" style={{ padding: '25px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '15px' }}>
            <span style={{ color: 'var(--text-muted)' }}>Total Notes</span>
            <BarChart3 size={20} color="var(--primary)" />
          </div>
          <h2 style={{ fontSize: '2.5rem' }}>{stats?.totalNotes || 0}</h2>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="glass-card" style={{ padding: '25px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '15px' }}>
            <span style={{ color: 'var(--text-muted)' }}>AI Assisted</span>
            <Sparkles size={20} color="var(--secondary)" />
          </div>
          <h2 style={{ fontSize: '2.5rem' }}>{stats?.aiUsage?.aiGenerated || 0}</h2>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '5px' }}>
            {((stats?.aiUsage?.aiGenerated / stats?.totalNotes) * 100).toFixed(1)}% of your notes
          </p>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="glass-card" style={{ padding: '25px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '15px' }}>
            <span style={{ color: 'var(--text-muted)' }}>Active Tags</span>
            <Tag size={20} color="#10b981" />
          </div>
          <h2 style={{ fontSize: '2.5rem' }}>{stats?.mostUsedTags?.length || 0}</h2>
        </motion.div>
      </div>

      <div className="dashboard-grid-bottom">
        <div className="glass-card mobile-p-sm" style={{ padding: '30px' }}>
          <h3 style={{ marginBottom: '25px', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Activity size={20} color="var(--primary)" /> Weekly Activity
          </h3>
          <div style={{ height: '200px', display: 'flex', alignItems: 'flex-end', gap: '15px' }}>
             {stats?.weeklyActivity?.length > 0 ? stats.weeklyActivity.map((day, i) => (
                <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                    <div style={{ 
                        width: '100%', 
                        height: `${(day.count / Math.max(...stats.weeklyActivity.map(d => d.count))) * 100}%`,
                        background: 'var(--gradient)',
                        borderRadius: '4px 4px 0 0'
                    }} />
                    <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '10px' }}>{day._id.split('-').slice(1).join('/')}</span>
                </div>
             )) : <p style={{ color: 'var(--text-muted)' }}>No activity this week</p>}
          </div>
        </div>

        <div className="glass-card mobile-p-sm" style={{ padding: '30px' }}>
          <h3 style={{ marginBottom: '25px' }}>Recently Edited</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
            {stats?.recentNotes?.map(note => (
              <div key={note._id} onClick={() => navigate('/')} style={{ cursor: 'pointer', borderBottom: '1px solid var(--border)', paddingBottom: '10px' }}>
                <h4 style={{ fontSize: '0.9rem', marginBottom: '2px' }}>{note.title}</h4>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  {new Date(note.updatedAt).toLocaleDateString()}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
      </div>
    </div>
  );
};

export default Dashboard;
