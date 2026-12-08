import { useLocation, useNavigate } from 'react-router-dom';
import { Home, Mic, Headphones, User } from 'lucide-react';
import { useTheme } from '../theme/ThemeContext';

const TABS = [
  { id: 'home', path: '/', label: 'Home', Icon: Home },
  { id: 'speak', path: '/pronunciation', label: 'Speak', Icon: Mic },
  { id: 'spell', path: '/spelling', label: 'Spell', Icon: Headphones },
  { id: 'profile', path: '/profile', label: 'Profile', Icon: User },
];

export function TopBar() {
  const { themeName, setTheme, t } = useTheme();
  const navigate = useNavigate();

  return (
    <header
      className="sticky top-0 z-30 h-[54px] px-4 flex items-center justify-between backdrop-blur-md border-b shrink-0"
      style={{
        backgroundColor: `${t.bg}EB`,
        borderColor: t.border,
      }}
    >
      <button
        type="button"
        onClick={() => navigate('/')}
        className="flex items-center gap-2 focus:outline-none"
        aria-label="Fluento Home"
      >
        <span
          className="w-7 h-7 rounded-xl flex items-center justify-center font-serif font-semibold text-base text-white shadow-sm"
          style={{ backgroundColor: t.primary }}
        >
          F
        </span>
        <span
          className="font-serif text-[20px] font-medium tracking-[-0.02em]"
          style={{ color: t.text }}
        >
          Fluento
        </span>
      </button>

      <div
        className="flex items-center p-0.5 rounded-full border text-[11px] font-medium"
        style={{
          backgroundColor: t.card,
          borderColor: t.border,
        }}
        role="group"
        aria-label="Theme switcher"
      >
        <button
          type="button"
          onClick={() => setTheme('botanical')}
          className="flex items-center gap-1.5 px-2.5 py-1 rounded-full transition-colors"
          style={{
            backgroundColor: themeName === 'botanical' ? t.bg : 'transparent',
            color: themeName === 'botanical' ? t.text : t.muted,
          }}
        >
          <span
            className="w-2 h-2 rounded-full"
            style={{ backgroundColor: '#174B3A' }}
          />
          <span>Botanical</span>
        </button>
        <button
          type="button"
          onClick={() => setTheme('terracotta')}
          className="flex items-center gap-1.5 px-2.5 py-1 rounded-full transition-colors"
          style={{
            backgroundColor: themeName === 'terracotta' ? t.bg : 'transparent',
            color: themeName === 'terracotta' ? t.text : t.muted,
          }}
        >
          <span
            className="w-2 h-2 rounded-full"
            style={{ backgroundColor: '#D95D39' }}
          />
          <span>Terracotta</span>
        </button>
      </div>
    </header>
  );
}

export function BottomNav() {
  const location = useLocation();
  const navigate = useNavigate();
  const { t } = useTheme();

  return (
    <nav
      className="pointer-events-none absolute bottom-4 left-0 right-0 z-30 px-4 flex justify-center"
      aria-label="Primary navigation"
    >
      <div
        className="pointer-events-auto h-[64px] w-full max-w-[380px] px-2 rounded-full border shadow-[0_8px_28px_rgba(0,0,0,0.12)] grid grid-cols-4 items-center gap-1"
        style={{
          backgroundColor: t.card,
          borderColor: t.border,
        }}
      >
        {TABS.map(({ id, path, label, Icon }) => {
          const isActive =
            path === '/'
              ? location.pathname === '/'
              : location.pathname.startsWith(path);

          return (
            <button
              key={id}
              type="button"
              onClick={() => navigate(path)}
              className="h-[48px] rounded-full flex flex-col items-center justify-center gap-0.5 transition-all active:scale-95"
              style={{
                backgroundColor: isActive ? t.primary : 'transparent',
                color: isActive ? '#FFFFFF' : t.muted,
              }}
              aria-current={isActive ? 'page' : undefined}
            >
              <Icon size={19} strokeWidth={isActive ? 2.2 : 1.8} />
              <span className="text-[11px] font-medium leading-none">
                {label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}

export default function Navbar() {
  return <TopBar />;
}
