'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { Zap, Mail, Lock, User, Eye, EyeOff } from 'lucide-react';

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);

  const strength = form.password.length === 0 ? 0 : form.password.length < 6 ? 1 : form.password.length < 10 ? 2 : 3;
  const strengthColor = ['#ef4444','#ef4444','#f59e0b','#10b981'][strength];
  const strengthLabel = ['','Weak','Fair','Strong'][strength];

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (form.password.length < 6) return toast.error('Password must be at least 6 characters');
    setLoading(true);
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      toast.success(`Welcome, ${data.user.name}! 🎉`);
      router.push('/dashboard');
    } catch (err: any) {
      toast.error(err.message || 'Registration failed');
    } finally { setLoading(false); }
  }

  return (
    <div className="auth-bg">
      <div className="auth-orb" style={{ width:500, height:500, background:'#6366f1', top:-150, right:-100 }} />
      <div className="auth-orb" style={{ width:350, height:350, background:'#8b5cf6', bottom:-80, left:-80 }} />

      <div className="auth-card fade-in">
        <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:32 }}>
          <div style={{ width:40, height:40, borderRadius:10, background:'linear-gradient(135deg,#8b5cf6,#6366f1)', display:'flex', alignItems:'center', justifyContent:'center' }}>
            <Zap size={22} color="#fff" fill="#fff" />
          </div>
          <span style={{ fontSize:22, fontWeight:800 }} className="gradient-text">TaskFlow</span>
        </div>

        <h1 style={{ fontSize:24, fontWeight:800, marginBottom:6 }}>Create your account</h1>
        <p style={{ color:'var(--text2)', fontSize:14, marginBottom:28 }}>Start managing tasks in seconds</p>

        <form onSubmit={handleSubmit} style={{ display:'flex', flexDirection:'column', gap:16 }}>
          <div className="form-group">
            <label className="label">Full Name</label>
            <div style={{ position:'relative' }}>
              <User size={15} style={{ position:'absolute', left:12, top:'50%', transform:'translateY(-50%)', color:'var(--text3)' }} />
              <input className="input" style={{ paddingLeft:36 }} type="text" placeholder="John Doe"
                value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required />
            </div>
          </div>
          <div className="form-group">
            <label className="label">Email</label>
            <div style={{ position:'relative' }}>
              <Mail size={15} style={{ position:'absolute', left:12, top:'50%', transform:'translateY(-50%)', color:'var(--text3)' }} />
              <input className="input" style={{ paddingLeft:36 }} type="email" placeholder="you@example.com"
                value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} required />
            </div>
          </div>
          <div className="form-group">
            <label className="label">Password</label>
            <div style={{ position:'relative' }}>
              <Lock size={15} style={{ position:'absolute', left:12, top:'50%', transform:'translateY(-50%)', color:'var(--text3)' }} />
              <input className="input" style={{ paddingLeft:36, paddingRight:40 }} type={show ? 'text' : 'password'}
                placeholder="Min 6 characters" value={form.password}
                onChange={e => setForm(f => ({ ...f, password: e.target.value }))} required />
              <button type="button" onClick={() => setShow(s => !s)}
                style={{ position:'absolute', right:12, top:'50%', transform:'translateY(-50%)', background:'none', border:'none', cursor:'pointer', color:'var(--text3)' }}>
                {show ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>
            {form.password.length > 0 && (
              <div style={{ display:'flex', alignItems:'center', gap:8, marginTop:4 }}>
                <div style={{ flex:1, height:3, borderRadius:99, background:'var(--bg3)' }}>
                  <div style={{ width:`${(strength/3)*100}%`, height:'100%', background:strengthColor, borderRadius:99, transition:'all .3s' }} />
                </div>
                <span style={{ fontSize:11, color:strengthColor, fontWeight:600 }}>{strengthLabel}</span>
              </div>
            )}
          </div>
          <button className="btn btn-primary" type="submit" disabled={loading}
            style={{ marginTop:4, justifyContent:'center', opacity: loading ? .7 : 1 }}>
            {loading ? 'Creating account…' : 'Create Account'}
          </button>
        </form>

        <p style={{ textAlign:'center', marginTop:24, fontSize:14, color:'var(--text2)' }}>
          Already have an account?{' '}
          <Link href="/login" style={{ color:'var(--accent)', fontWeight:600, textDecoration:'none' }}>Sign in</Link>
        </p>
      </div>
    </div>
  );
}
