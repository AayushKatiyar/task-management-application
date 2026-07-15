import type { Metadata } from 'next';
import './globals.css';
import { Toaster } from 'react-hot-toast';

export const metadata: Metadata = {
  title: 'TaskFlow — Modern Task Manager',
  description: 'A clean, fast, and beautiful task management app',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        {children}
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: '#13132b',
              border: '1px solid rgba(139,92,246,0.3)',
              color: '#f1f5f9',
              borderRadius: '12px',
              fontSize: '14px',
            },
            success: { iconTheme: { primary: '#10b981', secondary: '#13132b' } },
            error: { iconTheme: { primary: '#ef4444', secondary: '#13132b' } },
          }}
        />
      </body>
    </html>
  );
}
