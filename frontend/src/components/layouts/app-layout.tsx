import { useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { LayoutDashboard, ListTodo, FolderKanban, LogOut, Menu, PanelLeftClose, PanelLeft } from 'lucide-react';
import { cn } from '../../lib/utils';
import { useAuthStore } from '../../store/auth.store';
import { Avatar } from '../ui/avatar';
import { Logo } from '../ui/logo';
import { ThemeToggle } from '../ui/theme-toggle';

const navItems = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/tasks', label: 'My Tasks', icon: ListTodo },
  { to: '/categories', label: 'Categories', icon: FolderKanban },
];

export function AppLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="flex h-screen bg-[var(--bg-page)]">
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-40 flex flex-col bg-[var(--bg-sidebar)] border-r border-[var(--border-sidebar)] transition-all duration-300 lg:static',
          sidebarCollapsed ? 'w-16' : 'w-60',
          mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0',
        )}
      >
        <div className="flex items-center justify-center h-16 px-4 border-b border-[var(--border-sidebar)]">
          {sidebarCollapsed ? (
            <Logo size="sm" />
          ) : (
            <Logo size="md" />
          )}
        </div>

        <nav className="flex-1 p-3 space-y-1">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150',
                  sidebarCollapsed ? 'justify-center px-0' : '',
                  isActive
                    ? 'bg-primary-500 text-white font-semibold'
                    : 'text-neutral-500 hover:bg-[var(--bg-hover)] hover:text-neutral-200',
                )
              }
            >
              <item.icon className="h-5 w-5 shrink-0" />
              {!sidebarCollapsed && <span>{item.label}</span>}
            </NavLink>
          ))}
        </nav>

        {!sidebarCollapsed && (
          <>
            <div className="flex items-center justify-between px-3 py-1.5">
              <button onClick={handleLogout} className="p-2 rounded-lg text-neutral-500 hover:text-primary-400 hover:bg-primary-500/10 transition-colors cursor-pointer" title="Logout">
                <LogOut className="h-4 w-4" />
              </button>
            </div>
            <div className="px-3 pb-3 pt-1 border-t border-[var(--border-sidebar)]">
              <div className="flex items-center gap-3">
                <Avatar name={user?.name || 'User'} size="sm" />
                <div className="text-sm min-w-0">
                  <p className="font-medium text-neutral-200 truncate">{user?.name}</p>
                  <p className="text-neutral-500 text-xs truncate">{user?.email}</p>
                </div>
              </div>
            </div>
          </>
        )}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-30 bg-black/60 lg:hidden" onClick={() => setMobileOpen(false)} />
      )}

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-[var(--bg-header)] border-b border-[var(--border-sidebar)] flex items-center px-4 lg:px-6 gap-4 shrink-0">
          <button
            onClick={() => setSidebarCollapsed((c) => !c)}
            className="p-2 rounded-lg text-neutral-500 hover:bg-[var(--bg-hover)] hover:text-neutral-200 hidden lg:flex cursor-pointer"
            aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {sidebarCollapsed ? <PanelLeft className="h-5 w-5" /> : <PanelLeftClose className="h-5 w-5" />}
          </button>
          <button
            onClick={() => setMobileOpen(true)}
            className="p-2 rounded-lg text-neutral-500 hover:bg-[var(--bg-hover)] lg:hidden cursor-pointer"
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div className="flex-1" />
          <ThemeToggle />
        </header>
        <main className="flex-1 overflow-auto p-4 lg:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
