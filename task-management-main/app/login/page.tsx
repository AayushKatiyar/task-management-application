'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { Zap, Mail, Lock, Eye, EyeOff } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const [form, setForm] = useState({ email: '', password: '' });
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      toast.success(`Welcome back, ${data.user.name}!`);
      router.push('/dashboard');
    } catch (err: any) {
      toast.error(err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-bg">
      {/* Background orbs */}
      <div className="auth-orb" style={{ width:500, height:500, background:'#8b5cf6', top:-100, left:-150 }} />
      <div className="auth-orb" style={{ width:400, height:400, background:'#6366f1', bottom:-100, right:-100 }} />

      <div className="auth-card fade-in">
        {/* Logo */}
        <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:32 }}>
          <div style={{ width:40, height:40, borderRadius:10, background:'linear-gradient(135deg,#8b5cf6,#6366f1)', display:'flex', alignItems:'center', justifyContent:'center' }}>
            <Zap size={22} color="#fff" fill="#fff" />
          </div>
          <span style={{ fontSize:22, fontWeight:800, letterSpacing:'-0.5px' }} className="gradient-text">TaskFlow</span>
        </div>

        <h1 style={{ fontSize:24, fontWeight:800, marginBottom:6 }}>Welcome back</h1>
        <p style={{ color:'var(--text2)', fontSize:14, marginBottom:28 }}>Sign in to your account to continue</p>

        <form onSubmit={handleSubmit} style={{ display:'flex', flexDirection:'column', gap:16 }}>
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
                placeholder="Your password" value={form.password}
                onChange={e => setForm(f => ({ ...f, password: e.target.value }))} required />
              <button type="button" onClick={() => setShow(s => !s)}
                style={{ position:'absolute', right:12, top:'50%', transform:'translateY(-50%)', background:'none', border:'none', cursor:'pointer', color:'var(--text3)' }}>
                {show ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>
          </div>

          <button className="btn btn-primary" type="submit" disabled={loading}
            style={{ marginTop:4, justifyContent:'center', opacity: loading ? .7 : 1 }}>
            {loading ? 'Signing in…' : 'Sign In'}
          </button>
        </form>

        <p style={{ textAlign:'center', marginTop:24, fontSize:14, color:'var(--text2)' }}>
          No account?{' '}
          <Link href="/register" style={{ color:'var(--accent)', fontWeight:600, textDecoration:'none' }}>Create one</Link>
        </p>

        {/* Demo hint */}
        <div style={{ marginTop:20, padding:'12px 14px', borderRadius:10, background:'rgba(139,92,246,.08)', border:'1px solid rgba(139,92,246,.2)', fontSize:12, color:'var(--text2)' }}>
          <strong style={{ color:'var(--accent)' }}>Demo:</strong> Register a new account to get started instantly.
        </div>
      </div>
    </div>
  );
}
