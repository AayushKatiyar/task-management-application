'use client';
import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { LayoutDashboard, CheckSquare, Columns, LogOut, Zap, User } from 'lucide-react';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<{ name: string; email: string; role: string } | null>(null);

  useEffect(() => {
    fetch('/api/auth/me').then(async r => {
      if (!r.ok) { router.replace('/login'); return; }
      const data = await r.json();
      setUser(data.user);
    });
  }, [router]);

  async function logout() {
    await fetch('/api/auth/me', { method: 'POST' });
    toast.success('Logged out');
    router.replace('/login');
  }

  const navLinks = [
    { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/dashboard/tasks', label: 'My Tasks', icon: CheckSquare },
    { href: '/dashboard/kanban', label: 'Kanban Board', icon: Columns },
  ];

  return (
    <div className="layout">
      {/* Sidebar */}
      <aside className="sidebar">
        {/* Logo */}
        <div style={{ padding:'24px 20px 16px', borderBottom:'1px solid var(--border)' }}>
          <div style={{ display:'flex', alignItems:'center', gap:10 }}>
            <div style={{ width:36, height:36, borderRadius:9, background:'linear-gradient(135deg,#8b5cf6,#6366f1)', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
              <Zap size={18} color="#fff" fill="#fff" />
            </div>
            <span style={{ fontSize:18, fontWeight:800 }} className="gradient-text">TaskFlow</span>
          </div>
        </div>

        {/* Nav */}
        <nav style={{ flex:1, paddingTop:12 }}>
          {navLinks.map(({ href, label, icon: Icon }) => (
            <Link key={href} href={href} className={`nav-link ${pathname === href ? 'active' : ''}`}>
              <Icon size={17} />
              {label}
            </Link>
          ))}
        </nav>

        {/* User footer */}
        {user && (
          <div style={{ padding:'16px 14px', borderTop:'1px solid var(--border)' }}>
            <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:10 }}>
              <div style={{ width:34, height:34, borderRadius:99, background:'linear-gradient(135deg,#8b5cf6,#6366f1)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:13, fontWeight:700, color:'#fff', flexShrink:0 }}>
                {user.name.charAt(0).toUpperCase()}
              </div>
              <div style={{ overflow:'hidden' }}>
                <div style={{ fontSize:13, fontWeight:600, whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis' }}>{user.name}</div>
                <div style={{ fontSize:11, color:'var(--text3)' }}>{user.role}</div>
              </div>
            </div>
            <button onClick={logout} className="nav-link" style={{ color:'var(--danger)', width:'100%' }}>
              <LogOut size={16} /> Logout
            </button>
          </div>
        )}
      </aside>

      {/* Main content */}
      <main className="main">{children}</main>
    </div>
  );
}
