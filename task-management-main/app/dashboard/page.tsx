'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { CheckSquare, Clock, AlertCircle, ListTodo, Plus, ArrowRight } from 'lucide-react';

interface Task {
  _id: string; title: string; status: string; priority: string;
  dueDate?: string; labels: string[]; createdAt: string;
}

function StatCard({ label, value, color, icon: Icon }: any) {
  return (
    <div className="stat-card" style={{ borderLeftColor: color, borderLeftWidth: 3 }}>
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between' }}>
        <span className="stat-label">{label}</span>
        <div style={{ width:38, height:38, borderRadius:10, background:`${color}1a`, display:'flex', alignItems:'center', justifyContent:'center' }}>
          <Icon size={18} color={color} />
        </div>
      </div>
      <div className="stat-num" style={{ color }}>{value}</div>
    </div>
  );
}

export default function DashboardPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    Promise.all([
      fetch('/api/auth/me').then(r => r.json()),
      fetch('/api/tasks').then(r => r.json()),
    ]).then(([u, t]) => {
      setUser(u.user);
      setTasks(t.tasks || []);
    }).finally(() => setLoading(false));
  }, []);

  const total = tasks.length;
  const done = tasks.filter(t => t.status === 'done').length;
  const inProgress = tasks.filter(t => t.status === 'in-progress').length;
  const todo = tasks.filter(t => t.status === 'todo').length;
  const overdue = tasks.filter(t => t.dueDate && new Date(t.dueDate) < new Date() && t.status !== 'done').length;
  const completePct = total ? Math.round((done / total) * 100) : 0;

  const recent = [...tasks].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(0, 5);
  const upcoming = tasks.filter(t => t.dueDate && t.status !== 'done')
    .sort((a, b) => new Date(a.dueDate!).getTime() - new Date(b.dueDate!).getTime()).slice(0, 5);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  if (loading) return (
    <div style={{ display:'flex', alignItems:'center', justifyContent:'center', minHeight:'60vh' }}>
      <div style={{ width:40, height:40, border:'3px solid rgba(139,92,246,0.3)', borderTop:'3px solid #8b5cf6', borderRadius:'50%', animation:'spin 0.8s linear infinite' }} />
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );

  return (
    <div className="fade-in">
      {/* Header */}
      <div style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between', marginBottom:32 }}>
        <div>
          <div style={{ fontSize:13, color:'var(--text3)', marginBottom:4 }}>{greeting} 👋</div>
          <h1 className="page-title" style={{ margin:0, fontSize:30 }}>
            {user?.name?.split(' ')[0]}&apos;s Workspace
          </h1>
        </div>
        <Link href="/dashboard/tasks" className="btn btn-primary" style={{ textDecoration:'none' }}>
          <Plus size={16} /> New Task
        </Link>
      </div>

      {/* Stat Cards */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(4, 1fr)', gap:16, marginBottom:32 }}>
        <StatCard label="Total Tasks" value={total} color="#8b5cf6" icon={ListTodo} />
        <StatCard label="Completed" value={done} color="#10b981" icon={CheckSquare} />
        <StatCard label="In Progress" value={inProgress} color="#3b82f6" icon={Clock} />
        <StatCard label="Overdue" value={overdue} color="#ef4444" icon={AlertCircle} />
      </div>

      {/* Progress bar */}
      {total > 0 && (
        <div className="card" style={{ padding:24, marginBottom:24 }}>
          <div style={{ display:'flex', justifyContent:'space-between', marginBottom:12 }}>
            <span style={{ fontSize:14, fontWeight:600 }}>Overall Progress</span>
            <span style={{ fontSize:14, color:'var(--text2)' }}>{done}/{total} tasks done</span>
          </div>
          <div className="progress">
            <div className="progress-fill" style={{ width:`${completePct}%` }} />
          </div>
          <div style={{ display:'flex', gap:20, marginTop:14 }}>
            {[
              { label:'To Do', count:todo, color:'var(--text3)' },
              { label:'In Progress', count:inProgress, color:'var(--info)' },
              { label:'Done', count:done, color:'var(--success)' },
            ].map(s => (
              <div key={s.label} style={{ display:'flex', alignItems:'center', gap:6, fontSize:13 }}>
                <div style={{ width:8, height:8, borderRadius:'50%', background:s.color }} />
                <span style={{ color:'var(--text2)' }}>{s.label}:</span>
                <span style={{ fontWeight:600 }}>{s.count}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:20 }}>
        {/* Recent Tasks */}
        <div className="card" style={{ padding:24 }}>
          <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:16 }}>
            <h2 style={{ fontSize:16, fontWeight:700 }}>Recent Tasks</h2>
            <Link href="/dashboard/tasks" style={{ fontSize:12, color:'var(--accent)', textDecoration:'none', display:'flex', alignItems:'center', gap:4 }}>
              View all <ArrowRight size={12} />
            </Link>
          </div>
          {recent.length === 0 ? (
            <div className="empty" style={{ padding:'30px 0' }}>
              <CheckSquare size={32} />
              <span style={{ fontSize:13 }}>No tasks yet. Create your first one!</span>
            </div>
          ) : recent.map(t => (
            <div key={t._id} style={{ display:'flex', alignItems:'center', gap:12, padding:'10px 0', borderBottom:'1px solid var(--border)' }}>
              <div className={`dot dot-${t.status}`} />
              <div style={{ flex:1, minWidth:0 }}>
                <div style={{ fontSize:14, fontWeight:500, whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis', textDecoration: t.status==='done' ? 'line-through' : 'none', color: t.status==='done' ? 'var(--text3)' : 'var(--text)' }}>{t.title}</div>
              </div>
              <span className={`badge badge-${t.priority}`}>{t.priority}</span>
            </div>
          ))}
        </div>

        {/* Upcoming Deadlines */}
        <div className="card" style={{ padding:24 }}>
          <h2 style={{ fontSize:16, fontWeight:700, marginBottom:16 }}>Upcoming Deadlines</h2>
          {upcoming.length === 0 ? (
            <div className="empty" style={{ padding:'30px 0' }}>
              <Clock size={32} />
              <span style={{ fontSize:13 }}>No upcoming deadlines</span>
            </div>
          ) : upcoming.map(t => {
            const due = new Date(t.dueDate!);
            const isOverdue = due < new Date();
            const diff = Math.ceil((due.getTime() - Date.now()) / 86400000);
            return (
              <div key={t._id} style={{ display:'flex', alignItems:'center', gap:12, padding:'10px 0', borderBottom:'1px solid var(--border)' }}>
                <div className={`dot dot-${t.priority}`} />
                <div style={{ flex:1, minWidth:0 }}>
                  <div style={{ fontSize:14, fontWeight:500, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{t.title}</div>
                  <div style={{ fontSize:11, color: isOverdue ? 'var(--danger)' : 'var(--text3)', marginTop:2 }}>
                    {isOverdue ? `Overdue by ${Math.abs(diff)}d` : diff === 0 ? 'Due today' : `Due in ${diff}d`}
                  </div>
                </div>
                <span className={`badge badge-${t.status}`}>{t.status}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
