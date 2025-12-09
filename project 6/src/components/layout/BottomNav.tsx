import { Plus, Home, FileText } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';

const navItems = [
  { path: '/new', icon: Plus, label: 'New' },
  { path: '/', icon: Home, label: 'Deals' },
  { path: '/export', icon: FileText, label: 'Export' }
];

export function BottomNav() {
  const location = useLocation();
  const navigate = useNavigate();

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 bg-white border-t border-[#E6E2DE] z-50"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
    >
      <div className="flex items-center justify-around px-4 py-2">
        {navItems.map(({ path, icon: Icon, label }) => {
          const isActive = location.pathname === path;
          return (
            <button
              key={path}
              onClick={() => navigate(path)}
              className="flex flex-col items-center gap-1 py-2 min-w-[64px] transition-colors"
            >
              <Icon
                className="w-6 h-6"
                style={{ color: isActive ? '#4A6156' : '#A8A29E' }}
                strokeWidth={1.5}
              />
              <span
                className="text-xs font-medium"
                style={{ color: isActive ? '#4A6156' : '#A8A29E' }}
              >
                {label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
