import { useTheme } from '../theme/ThemeContext';

export default function BotanicalWatermark({ className = '' }) {
  const { t } = useTheme();

  return (
    <svg
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`pointer-events-none select-none ${className}`}
      aria-hidden="true"
    >
      <path
        d="M22 98C40 74 68 46 98 22"
        stroke={t.primary}
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeOpacity="0.45"
      />
      <path
        d="M44 74C32 62 32 46 44 36C56 46 56 62 44 74Z"
        stroke={t.primary}
        strokeWidth="1.2"
        strokeOpacity="0.35"
      />
      <path
        d="M68 50C80 38 96 38 106 50C96 62 80 62 68 50Z"
        stroke={t.primary}
        strokeWidth="1.2"
        strokeOpacity="0.35"
      />
      <path
        d="M60 58C48 58 38 70 38 84C52 84 62 72 60 58Z"
        stroke={t.accent}
        strokeWidth="1.2"
        strokeOpacity="0.4"
      />
      <circle cx="88" cy="28" r="3" fill={t.highlight} fillOpacity="0.55" />
    </svg>
  );
}
