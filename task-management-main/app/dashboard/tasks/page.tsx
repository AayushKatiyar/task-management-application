'use client';
import { useEffect, useState, useCallback } from 'react';
import toast from 'react-hot-toast';
import { Plus, Search, Trash2, Pencil, X, Check, Filter } from 'lucide-react';

interface Task {
  _id: string; title: string; description: string; status: string;
  priority: string; dueDate?: string; labels: string[]; createdAt: string;
}

const STATUSES = ['todo', 'in-progress', 'done'];
const PRIORITIES = ['low', 'medium', 'high'];

function TaskModal({ task, onClose, onSave }: { task?: Task | null; onClose: () => void; onSave: () => void }) {
  const isEdit = !!task;
  const [form, setForm] = useState({
    title: task?.title || '', description: task?.description || '',
    status: task?.status || 'todo', priority: task?.priority || 'medium',
    dueDate: task?.dueDate ? task.dueDate.slice(0, 10) : '',
    labels: task?.labels?.join(', ') || '',
  });
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.title.trim()) return toast.error('Title is required');
    setSaving(true);
    try {
      const body = { ...form, labels: form.labels.split(',').map(l => l.trim()).filter(Boolean), dueDate: form.dueDate || null };
      const res = await fetch(isEdit ? `/api/tasks/${task!._id}` : '/api/tasks', {
        method: isEdit ? 'PUT' : 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      if (!res.ok) throw new Error((await res.json()).error);
      toast.success(isEdit ? 'Task updated!' : 'Task created!');
      onSave();
    } catch (err: any) { toast.error(err.message); }
    finally { setSaving(false); }
  }

  return (
    <div className="overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2 style={{ fontSize:18, fontWeight:700 }}>{isEdit ? 'Edit Task' : 'New Task'}</h2>
          <button className="btn-icon" onClick={onClose}><X size={16} /></button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <div className="form-group">
              <label className="label">Title *</label>
              <input className="input" placeholder="What needs to be done?" value={form.title}
                onChange={e => setForm(f => ({ ...f, title: e.target.value }))} autoFocus />
            </div>
            <div className="form-group">
              <label className="label">Description</label>
              <textarea className="input" placeholder="Add more details..." value={form.description}
                onChange={e => setForm(f => ({ ...f, description: e.target.value }))} />
            </div>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:14 }}>
              <div className="form-group">
                <label className="label">Status</label>
                <select className="input" value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))}>
                  <option value="todo">To Do</option>
                  <option value="in-progress">In Progress</option>
                  <option value="done">Done</option>
                </select>
              </div>
              <div className="form-group">
                <label className="label">Priority</label>
                <select className="input" value={form.priority} onChange={e => setForm(f => ({ ...f, priority: e.target.value }))}>
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </div>
            </div>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:14 }}>
              <div className="form-group">
                <label className="label">Due Date</label>
                <input className="input" type="date" value={form.dueDate}
                  onChange={e => setForm(f => ({ ...f, dueDate: e.target.value }))} />
              </div>
              <div className="form-group">
                <label className="label">Labels (comma separated)</label>
                <input className="input" placeholder="design, backend, bug" value={form.labels}
                  onChange={e => setForm(f => ({ ...f, labels: e.target.value }))} />
              </div>
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving…' : isEdit ? 'Save Changes' : 'Create Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function TasksPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterPriority, setFilterPriority] = useState('all');
  const [showModal, setShowModal] = useState(false);
  const [editTask, setEditTask] = useState<Task | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);

  const fetchTasks = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (filterStatus !== 'all') params.set('status', filterStatus);
    if (filterPriority !== 'all') params.set('priority', filterPriority);
    if (search) params.set('search', search);
    const res = await fetch(`/api/tasks?${params}`);
    const data = await res.json();
    setTasks(data.tasks || []);
    setLoading(false);
  }, [filterStatus, filterPriority, search]);

  useEffect(() => { fetchTasks(); }, [fetchTasks]);

  async function deleteTask(id: string) {
    if (!confirm('Delete this task?')) return;
    setDeleting(id);
    await fetch(`/api/tasks/${id}`, { method: 'DELETE' });
    toast.success('Task deleted');
    fetchTasks();
    setDeleting(null);
  }

  async function toggleDone(task: Task) {
    const newStatus = task.status === 'done' ? 'todo' : 'done';
    await fetch(`/api/tasks/${task._id}`, {
      method: 'PUT', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: newStatus }),
    });
    fetchTasks();
  }

  return (
    <div className="fade-in">
      {/* Header */}
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:24 }}>
        <h1 className="page-title" style={{ margin:0 }}>My Tasks</h1>
        <button className="btn btn-primary" onClick={() => { setEditTask(null); setShowModal(true); }}>
          <Plus size={16} /> New Task
        </button>
      </div>

      {/* Filters */}
      <div style={{ display:'flex', gap:10, marginBottom:20, flexWrap:'wrap' }}>
        <div style={{ position:'relative', flex:1, minWidth:200 }}>
          <Search size={14} style={{ position:'absolute', left:12, top:'50%', transform:'translateY(-50%)', color:'var(--text3)' }} />
          <input className="input" style={{ paddingLeft:34 }} placeholder="Search tasks..."
            value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <select className="input" style={{ width:140 }} value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
          <option value="all">All Status</option>
          <option value="todo">To Do</option>
          <option value="in-progress">In Progress</option>
          <option value="done">Done</option>
        </select>
        <select className="input" style={{ width:150 }} value={filterPriority} onChange={e => setFilterPriority(e.target.value)}>
          <option value="all">All Priority</option>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </select>
      </div>

      {/* Task Count */}
      <div style={{ fontSize:13, color:'var(--text3)', marginBottom:14 }}>
        {tasks.length} task{tasks.length !== 1 ? 's' : ''} found
      </div>

      {/* Task List */}
      {loading ? (
        <div style={{ display:'flex', justifyContent:'center', padding:60 }}>
          <div style={{ width:36, height:36, border:'3px solid rgba(139,92,246,0.3)', borderTop:'3px solid #8b5cf6', borderRadius:'50%', animation:'spin .8s linear infinite' }} />
          <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
        </div>
      ) : tasks.length === 0 ? (
        <div className="empty">
          <Filter size={40} />
          <div style={{ fontSize:16, fontWeight:600 }}>No tasks found</div>
          <div style={{ fontSize:13 }}>Try different filters or create a new task</div>
        </div>
      ) : (
        <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
          {tasks.map(task => {
            const isOverdue = task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'done';
            return (
              <div key={task._id} className="task-row">
                {/* Checkbox + Title */}
                <div style={{ display:'flex', alignItems:'center', gap:12, minWidth:0 }}>
                  <button onClick={() => toggleDone(task)}
                    style={{ width:20, height:20, borderRadius:6, border:`2px solid ${task.status==='done' ? 'var(--success)' : 'var(--border-h)'}`, background: task.status==='done' ? 'var(--success)' : 'transparent', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0, transition:'all .2s' }}>
                    {task.status === 'done' && <Check size={12} color="#fff" strokeWidth={3} />}
                  </button>
                  <div style={{ minWidth:0 }}>
                    <div style={{ fontSize:14, fontWeight:500, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap', textDecoration: task.status==='done' ? 'line-through' : 'none', color: task.status==='done' ? 'var(--text3)' : 'var(--text)' }}>
                      {task.title}
                    </div>
                    {task.labels?.length > 0 && (
                      <div style={{ display:'flex', gap:4, marginTop:4 }}>
                        {task.labels.slice(0,3).map(l => <span key={l} className="tag">{l}</span>)}
                      </div>
                    )}
                  </div>
                </div>

                {/* Due date */}
                {task.dueDate && (
                  <span style={{ fontSize:12, color: isOverdue ? 'var(--danger)' : 'var(--text3)', whiteSpace:'nowrap' }}>
                    {isOverdue ? '⚠ ' : ''}{new Date(task.dueDate).toLocaleDateString('en-US', { month:'short', day:'numeric' })}
                  </span>
                )}

                <span className={`badge badge-${task.priority}`}>{task.priority}</span>
                <span className={`badge badge-${task.status}`}>{task.status}</span>

                {/* Actions */}
                <div style={{ display:'flex', gap:6 }}>
                  <button className="btn-icon" onClick={() => { setEditTask(task); setShowModal(true); }} title="Edit">
                    <Pencil size={14} />
                  </button>
                  <button className="btn-icon" onClick={() => deleteTask(task._id)} disabled={deleting === task._id}
                    style={{ color:'var(--danger)', borderColor:'rgba(239,68,68,0.3)' }} title="Delete">
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <TaskModal task={editTask} onClose={() => setShowModal(false)} onSave={() => { setShowModal(false); fetchTasks(); }} />
      )}
    </div>
  );
}
