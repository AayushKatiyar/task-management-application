'use client';
import { useEffect, useState, useCallback, useRef } from 'react';
import toast from 'react-hot-toast';
import { Plus, X, GripVertical } from 'lucide-react';

interface Task {
  _id: string; title: string; description: string; status: string;
  priority: string; dueDate?: string; labels: string[]; order: number;
}

type Column = 'todo' | 'in-progress' | 'done';

const COLUMNS: { id: Column; label: string; color: string; dot: string }[] = [
  { id: 'todo', label: 'To Do', color: '#64748b', dot: '#64748b' },
  { id: 'in-progress', label: 'In Progress', color: '#3b82f6', dot: '#3b82f6' },
  { id: 'done', label: 'Done', color: '#10b981', dot: '#10b981' },
];

function QuickAdd({ status, onAdded }: { status: string; onAdded: () => void }) {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [saving, setSaving] = useState(false);

  async function add() {
    if (!title.trim()) return;
    setSaving(true);
    try {
      const res = await fetch('/api/tasks', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: title.trim(), status }),
      });
      if (!res.ok) throw new Error();
      toast.success('Task added!');
      setTitle(''); setOpen(false); onAdded();
    } catch { toast.error('Failed to add task'); }
    finally { setSaving(false); }
  }

  if (!open) return (
    <button onClick={() => setOpen(true)}
      style={{ display:'flex', alignItems:'center', gap:6, padding:'8px 12px', borderRadius:8, border:'1px dashed var(--border)', background:'transparent', color:'var(--text3)', cursor:'pointer', fontSize:13, width:'100%', transition:'all .2s' }}
      onMouseEnter={e => { (e.target as HTMLElement).style.borderColor = 'var(--primary)'; (e.target as HTMLElement).style.color = 'var(--primary)'; }}
      onMouseLeave={e => { (e.target as HTMLElement).style.borderColor = 'var(--border)'; (e.target as HTMLElement).style.color = 'var(--text3)'; }}>
      <Plus size={14} /> Add task
    </button>
  );

  return (
    <div style={{ background:'var(--bg3)', borderRadius:10, border:'1px solid var(--primary)', padding:10 }}>
      <input className="input" style={{ marginBottom:8, fontSize:13 }} placeholder="Task title..." value={title}
        onChange={e => setTitle(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') add(); if (e.key === 'Escape') setOpen(false); }}
        autoFocus />
      <div style={{ display:'flex', gap:6 }}>
        <button className="btn btn-primary btn-sm" onClick={add} disabled={saving}>
          {saving ? '…' : 'Add'}
        </button>
        <button className="btn btn-secondary btn-sm" onClick={() => setOpen(false)}>Cancel</button>
      </div>
    </div>
  );
}

function KanbanCard({ task, onDelete, onDragStart, onUpdate }: {
  task: Task; onDelete: (id: string) => void;
  onDragStart: (e: React.DragEvent, task: Task) => void;
  onUpdate: () => void;
}) {
  const [hover, setHover] = useState(false);
  const isOverdue = task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'done';

  async function del(e: React.MouseEvent) {
    e.stopPropagation();
    if (!confirm('Delete task?')) return;
    await fetch(`/api/tasks/${task._id}`, { method: 'DELETE' });
    toast.success('Deleted');
    onDelete(task._id);
  }

  return (
    <div className="kanban-card" draggable onDragStart={e => onDragStart(e, task)}
      onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}>
      <div style={{ display:'flex', alignItems:'flex-start', gap:8 }}>
        <GripVertical size={14} style={{ color:'var(--text3)', marginTop:2, flexShrink:0 }} />
        <div style={{ flex:1, minWidth:0 }}>
          <div style={{ fontSize:14, fontWeight:500, lineHeight:1.4, marginBottom:8,
            textDecoration: task.status==='done' ? 'line-through' : 'none',
            color: task.status==='done' ? 'var(--text3)' : 'var(--text)' }}>
            {task.title}
          </div>
          {task.description && (
            <div style={{ fontSize:12, color:'var(--text3)', marginBottom:8, overflow:'hidden', display:'-webkit-box', WebkitLineClamp:2, WebkitBoxOrient:'vertical' }}>
              {task.description}
            </div>
          )}
          <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between' }}>
            <div style={{ display:'flex', gap:4, flexWrap:'wrap' }}>
              <span className={`badge badge-${task.priority}`} style={{ fontSize:10 }}>{task.priority}</span>
              {task.labels?.slice(0,2).map(l => <span key={l} className="tag" style={{ fontSize:10 }}>{l}</span>)}
            </div>
            {task.dueDate && (
              <span style={{ fontSize:11, color: isOverdue ? 'var(--danger)' : 'var(--text3)' }}>
                {isOverdue ? '⚠ ' : '📅 '}{new Date(task.dueDate).toLocaleDateString('en-US', { month:'short', day:'numeric' })}
              </span>
            )}
          </div>
        </div>
        {hover && (
          <button onClick={del} style={{ background:'none', border:'none', cursor:'pointer', color:'var(--danger)', padding:2, borderRadius:4 }}>
            <X size={13} />
          </button>
        )}
      </div>
    </div>
  );
}

export default function KanbanPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [dragging, setDragging] = useState<Task | null>(null);
  const [dragOver, setDragOver] = useState<Column | null>(null);

  const fetchTasks = useCallback(async () => {
    const res = await fetch('/api/tasks');
    const data = await res.json();
    setTasks(data.tasks || []);
    setLoading(false);
  }, []);

  useEffect(() => { fetchTasks(); }, [fetchTasks]);

  function getColumnTasks(col: Column) {
    return tasks.filter(t => t.status === col).sort((a, b) => a.order - b.order);
  }

  function onDragStart(e: React.DragEvent, task: Task) {
    setDragging(task);
    e.dataTransfer.effectAllowed = 'move';
  }

  function onDragOver(e: React.DragEvent, col: Column) {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setDragOver(col);
  }

  async function onDrop(e: React.DragEvent, col: Column) {
    e.preventDefault();
    setDragOver(null);
    if (!dragging || dragging.status === col) { setDragging(null); return; }

    // Optimistic update
    setTasks(prev => prev.map(t => t._id === dragging._id ? { ...t, status: col } : t));
    setDragging(null);

    await fetch(`/api/tasks/${dragging._id}`, {
      method: 'PUT', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: col }),
    });
    toast.success(`Moved to ${col}`);
  }

  function onDragEnd() { setDragging(null); setDragOver(null); }

  function deleteLocal(id: string) { setTasks(prev => prev.filter(t => t._id !== id)); }

  if (loading) return (
    <div style={{ display:'flex', justifyContent:'center', padding:60 }}>
      <div style={{ width:36, height:36, border:'3px solid rgba(139,92,246,0.3)', borderTop:'3px solid #8b5cf6', borderRadius:'50%', animation:'spin .8s linear infinite' }} />
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );

  return (
    <div className="fade-in">
      <h1 className="page-title">Kanban Board</h1>
      <div className="kanban-board">
        {COLUMNS.map(col => {
          const colTasks = getColumnTasks(col.id);
          const isOver = dragOver === col.id;
          return (
            <div key={col.id} className="kanban-col"
              style={{ outline: isOver ? `2px solid ${col.color}` : 'none', outlineOffset:2, background: isOver ? `${col.color}08` : undefined, transition:'all .15s' }}
              onDragOver={e => onDragOver(e, col.id)}
              onDrop={e => onDrop(e, col.id)}
              onDragLeave={() => setDragOver(null)}>
              {/* Column header */}
              <div className="kanban-col-header">
                <div style={{ width:10, height:10, borderRadius:'50%', background:col.color, flexShrink:0 }} />
                <span style={{ fontSize:14, fontWeight:700, flex:1 }}>{col.label}</span>
                <span style={{ background:`${col.color}22`, color:col.color, borderRadius:99, padding:'2px 9px', fontSize:12, fontWeight:700 }}>
                  {colTasks.length}
                </span>
              </div>

              {/* Cards */}
              <div className="kanban-col-body">
                {colTasks.length === 0 && !isOver && (
                  <div style={{ textAlign:'center', color:'var(--text3)', fontSize:13, padding:'20px 0', borderRadius:10, border:'1px dashed var(--border)' }}>
                    Drop tasks here
                  </div>
                )}
                {colTasks.map(task => (
                  <KanbanCard key={task._id} task={task} onDelete={deleteLocal}
                    onDragStart={onDragStart} onUpdate={fetchTasks} />
                ))}
                <QuickAdd status={col.id} onAdded={fetchTasks} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
