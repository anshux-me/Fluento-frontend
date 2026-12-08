import { createContext, useContext, useEffect, useState } from 'react';

export const THEMES = {
  botanical: {
    name: 'botanical',
    bg: '#F5F0E6',
    primary: '#174B3A',
    primaryDark: '#0F3327',
    accent: '#F07868',
    accentDark: '#C95647',
    card: '#FFFFFF',
    text: '#24332D',
    muted: '#6B7872',
    softSurface: '#DCE5DC',
    highlight: '#F6C873',
    border: '#E5DFD3',
    isTactile: false,
  },
  terracotta: {
    name: 'terracotta',
    bg: '#FDF6F0',
    primary: '#2B3A67',
    primaryDark: '#192342',
    accent: '#D95D39',
    accentDark: '#A53E20',
    card: '#FFFFFF',
    text: '#1F2438',
    muted: '#646A82',
    softSurface: '#E4E9F7',
    highlight: '#F3B65F',
    border: '#EADFD5',
    isTactile: true,
  },
};

const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  const [themeName, setThemeName] = useState(() => {
    try {
      const saved = localStorage.getItem('fluento-theme');
      return saved === 'terracotta' ? 'terracotta' : 'botanical';
    } catch {
      return 'botanical';
    }
  });

  const t = THEMES[themeName] || THEMES.botanical;

  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--fl-bg', t.bg);
    root.style.setProperty('--fl-border', t.border);
    root.style.setProperty('--fl-muted', t.muted);
    root.style.setProperty('--fl-primary', t.primary);
  }, [t]);

  const setTheme = (name) => {
    const next = name === 'terracotta' ? 'terracotta' : 'botanical';
    setThemeName(next);
    try {
      localStorage.setItem('fluento-theme', next);
    } catch {
      // ignore storage errors
    }
  };

  const cardStyle = (variant = 'default') => {
    if (!t.isTactile) {
      return {
        backgroundColor: t.card,
        border: `1px solid ${variant === 'highlight' ? t.highlight : t.border}`,
        borderRadius: '22px',
        boxShadow: '0 2px 12px rgba(23, 75, 58, 0.04)',
      };
    }

    const edgeColor =
      variant === 'accent'
        ? t.accent
        : variant === 'highlight'
          ? t.highlight
          : t.primary;

    return {
      backgroundColor: t.card,
      borderRadius: '24px',
      borderTop: `2px solid ${edgeColor}44`,
      borderLeft: `2px solid ${edgeColor}44`,
      borderRight: `2px solid ${edgeColor}44`,
      borderBottom: `5px solid ${edgeColor}`,
    };
  };

  const buttonStyle = (tone = 'primary') => {
    const bg = tone === 'accent' ? t.accent : t.primary;
    const darkShade = tone === 'accent' ? t.accentDark : t.primaryDark;

    if (!t.isTactile) {
      return {
        backgroundColor: bg,
        color: '#FFFFFF',
        borderRadius: '16px',
      };
    }

    return {
      backgroundColor: bg,
      color: '#FFFFFF',
      borderRadius: '18px',
      borderBottom: `4px solid ${darkShade}`,
    };
  };

  return (
    <ThemeContext.Provider
      value={{
        themeName,
        setTheme,
        t,
        cardStyle,
        buttonStyle,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return ctx;
}
