'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function Home() {
  const router = useRouter();
  useEffect(() => {
    fetch('/api/auth/me').then(r => {
      if (r.ok) router.replace('/dashboard');
      else router.replace('/login');
    });
  }, [router]);
  return (
    <div style={{ display:'flex', alignItems:'center', justifyContent:'center', minHeight:'100vh', background:'#0d0d1a' }}>
      <div style={{ width:40, height:40, border:'3px solid rgba(139,92,246,0.3)', borderTop:'3px solid #8b5cf6', borderRadius:'50%', animation:'spin 0.8s linear infinite' }} />
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
