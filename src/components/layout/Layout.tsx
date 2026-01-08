import { useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { BottomNav } from './BottomNav';
import { useStore } from '../../stores/useStore';

export function Layout() {
  const initializeData = useStore((state) => state.initializeData);

  useEffect(() => {
    initializeData();
  }, [initializeData]);

  return (
    <div className="min-h-screen bg-slate-50">
      <Sidebar />
      <main className="page-container">
        <Outlet />
      </main>
      <BottomNav />
    </div>
  );
}
