import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Ticket,
  MessageSquare,
  BookOpen,
  Settings,
  MessageCircle,
  Shield,
  Users,
  User,
  ChevronDown,
  ChevronRight,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { useAuthStore } from '../../stores/authStore';
import type { UserRole } from '../../types';

interface SidebarProps {
  open: boolean;
  onClose: () => void;
}

interface NavItem {
  label: string;
  path: string;
  icon: React.ReactNode;
  roles: UserRole[];
  children?: NavItem[];
}

const navItems: NavItem[] = [
  { label: 'Dashboard', path: '/', icon: <LayoutDashboard size={20} />, roles: ['admin', 'agent'] },
  { label: 'Tickets', path: '/tickets', icon: <Ticket size={20} />, roles: ['admin', 'agent'] },
  { label: 'My Tickets', path: '/my-tickets', icon: <Ticket size={20} />, roles: ['customer'] },
  { label: 'Live Chat', path: '/chat', icon: <MessageSquare size={20} />, roles: ['admin', 'agent'] },
  { label: 'Knowledge Base', path: '/kb', icon: <BookOpen size={20} />, roles: ['admin', 'agent', 'customer'] },
  {
    label: 'Settings',
    path: '/settings',
    icon: <Settings size={20} />,
    roles: ['admin', 'agent'],
    children: [
      { label: 'Canned Responses', path: '/settings/canned-responses', icon: <MessageCircle size={18} />, roles: ['admin', 'agent'] },
      { label: 'SLA Policies', path: '/settings/sla-policies', icon: <Shield size={18} />, roles: ['admin'] },
      { label: 'Users', path: '/settings/users', icon: <Users size={18} />, roles: ['admin'] },
      { label: 'Account', path: '/settings/account', icon: <User size={18} />, roles: ['admin', 'agent', 'customer'] },
    ],
  },
];

export function Sidebar({ open, onClose }: SidebarProps) {
  const { user } = useAuthStore();
  const [expandedSections, setExpandedSections] = useState<string[]>(['Settings']);
  const role = user?.role || 'customer';

  const toggleSection = (label: string) => {
    setExpandedSections((prev) =>
      prev.includes(label) ? prev.filter((s) => s !== label) : [...prev, label]
    );
  };

  const filteredItems = navItems.filter((item) => item.roles.includes(role));

  const linkClass = (isActive: boolean) =>
    `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
      isActive
        ? 'bg-indigo-600 text-white'
        : 'text-slate-300 hover:text-white hover:bg-slate-700'
    }`;

  return (
    <>
      {open && (
        <div className="fixed inset-0 bg-black/50 z-40 lg:hidden" onClick={onClose} />
      )}
      <aside
        className={`fixed top-0 left-0 z-50 h-full w-64 bg-slate-800 flex flex-col transition-transform lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        } lg:static lg:z-auto`}
      >
        <div className="flex items-center justify-between px-5 py-5 border-b border-slate-700">
          <h1 className="text-xl font-bold text-white tracking-tight">HelpDesk Pro</h1>
          <button onClick={onClose} className="lg:hidden text-slate-400 hover:text-white">
            <X size={20} />
          </button>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {filteredItems.map((item) => {
            if (item.children) {
              const visibleChildren = item.children.filter((c) => c.roles.includes(role));
              if (visibleChildren.length === 0) return null;
              const expanded = expandedSections.includes(item.label);
              return (
                <div key={item.label}>
                  <button
                    onClick={() => toggleSection(item.label)}
                    className="flex items-center justify-between w-full px-3 py-2.5 rounded-lg text-sm font-medium text-slate-300 hover:text-white hover:bg-slate-700 transition-colors"
                  >
                    <span className="flex items-center gap-3">
                      {item.icon}
                      {item.label}
                    </span>
                    {expanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                  </button>
                  {expanded && (
                    <div className="ml-4 mt-1 space-y-1">
                      {visibleChildren.map((child) => (
                        <NavLink
                          key={child.path}
                          to={child.path}
                          onClick={onClose}
                          className={({ isActive }) => linkClass(isActive)}
                        >
                          {child.icon}
                          {child.label}
                        </NavLink>
                      ))}
                    </div>
                  )}
                </div>
              );
            }
            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === '/'}
                onClick={onClose}
                className={({ isActive }) => linkClass(isActive)}
              >
                {item.icon}
                {item.label}
              </NavLink>
            );
          })}
        </nav>

        <div className="px-4 py-4 border-t border-slate-700">
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-full bg-indigo-500 flex items-center justify-center text-white text-sm font-medium">
              {user?.name?.charAt(0)?.toUpperCase() || 'U'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-white truncate">{user?.name || 'User'}</p>
              <p className="text-xs text-slate-400 truncate">{user?.role || 'user'}</p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
