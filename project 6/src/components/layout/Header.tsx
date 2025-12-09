import { useState } from 'react';
import { Menu, X, Settings, LogOut, Plus } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useNavigate } from 'react-router-dom';

export function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await signOut();
    setMenuOpen(false);
  };

  return (
    <>
      <header
        className="fixed top-0 left-0 right-0 bg-[#FAF9F7] border-b border-[#E6E2DE] z-50"
        style={{ paddingTop: 'env(safe-area-inset-top)' }}
      >
        <div className="flex items-center justify-between px-4 h-14">
          <div className="flex items-center gap-2">
            <svg width="28" height="28" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M8 100V35C8 15.67 23.67 0 43 0V100H8Z" fill="#C4745A"/>
              <path d="M57 100V0C76.33 0 92 15.67 92 35V100H57Z" fill="#C4745A"/>
            </svg>

            <div className="flex items-baseline gap-1.5">
              <span
                className="text-lg text-[#C4745A] tracking-wide leading-none"
                style={{ fontFamily: 'Marcellus, serif' }}
              >
                Alette
              </span>
              <span
                className="text-sm font-medium leading-none"
                style={{ color: '#4A6156' }}
              >
                Discover
              </span>
            </div>
          </div>

          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="w-10 h-10 -mr-2 rounded-xl flex items-center justify-center hover:bg-[#E6E2DE]/50 transition-all active:scale-95"
          >
            {menuOpen ? (
              <X className="w-5 h-5 text-[#1C1917]" />
            ) : (
              <Menu className="w-5 h-5 text-[#1C1917]" />
            )}
          </button>
        </div>
      </header>

      {menuOpen && (
        <>
          <div
            className="fixed inset-0 bg-black/20 z-40"
            onClick={() => setMenuOpen(false)}
          />
          <div className="fixed top-0 right-0 w-80 max-w-[calc(100vw-2rem)] bg-white border-l border-[#E6E2DE] shadow-lg z-50 h-full">
            <div
              className="flex items-center justify-between p-4 border-b border-[#E6E2DE]"
              style={{ paddingTop: 'calc(1rem + env(safe-area-inset-top))' }}
            >
              <span className="text-lg font-medium text-[#1C1917]">Menu</span>
              <button
                onClick={() => setMenuOpen(false)}
                className="w-10 h-10 flex items-center justify-center rounded-xl hover:bg-[#E6E2DE]/50 transition-all"
              >
                <X className="w-5 h-5 text-[#1C1917]" />
              </button>
            </div>

            <div className="p-4 space-y-2">
              <div className="pb-4 border-b border-[#E6E2DE]">
                <p className="text-sm font-medium text-[#1C1917]">{user?.email}</p>
                <p className="text-xs text-[#A8A29E] mt-1">Manage your account</p>
              </div>

              <button className="flex items-center gap-3 w-full px-4 py-3 text-left text-[#1C1917] hover:bg-[#FAF9F7] rounded-xl transition-colors">
                <Settings className="w-5 h-5 text-[#A8A29E]" />
                <span className="text-sm font-medium">Settings</span>
              </button>

              <button
                onClick={handleSignOut}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-[#C97564] hover:bg-[#C97564]/10 transition-all"
              >
                <LogOut className="w-5 h-5" />
                <span className="text-sm font-medium">Sign Out</span>
              </button>
            </div>
          </div>
        </>
      )}

      <button
        onClick={() => navigate('/new')}
        className="fixed bottom-24 right-4 w-14 h-14 rounded-full bg-[#C4745A] text-white shadow-lg flex items-center justify-center hover:bg-[#B5654B] transition-all active:scale-95 z-40"
        style={{ marginBottom: 'env(safe-area-inset-bottom)' }}
        aria-label="Add Deal"
      >
        <Plus className="w-6 h-6" />
      </button>
    </>
  );
}
