// ============================================
// MainLayout – with Navbar + Sidebar
// ============================================
import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from '../components/common/Navbar';
import Sidebar from '../components/common/Sidebar';

const COLLAPSED_W = 72;

const MainLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(true);

  return (
    <div id="main-layout" style={{ minHeight: '100vh', background: 'var(--color-bg-primary)' }}>
      <Navbar
        onToggleSidebar={() => setSidebarOpen((o) => !o)}
        sidebarOpen={sidebarOpen}
      />
      <Sidebar open={sidebarOpen} />

      <main
        id="main-content"
        style={{
          marginTop: 64,
          marginLeft: sidebarOpen ? COLLAPSED_W : 0,
          minHeight: 'calc(100vh - 64px)',
          transition: 'margin-left 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          padding: '0',
        }}
      >
        <Outlet />
      </main>
    </div>
  );
};

export default MainLayout;
