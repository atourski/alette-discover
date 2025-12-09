import { ReactNode } from 'react';
import { Header } from './Header';
import { BottomNav } from './BottomNav';

interface PageLayoutProps {
  children: ReactNode;
}

export function PageLayout({ children }: PageLayoutProps) {
  return (
    <div className="min-h-screen bg-[#FAF9F7]">
      <Header />
      <main
        className="min-h-dvh bg-[#FAF9F7]"
        style={{
          paddingTop: 'calc(56px + env(safe-area-inset-top))',
          paddingBottom: 'calc(80px + env(safe-area-inset-bottom))'
        }}
      >
        {children}
      </main>
      <BottomNav />
    </div>
  );
}
