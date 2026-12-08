import { useTheme } from '../theme/ThemeContext';

export function getRankTitle(level) {
  if (level >= 5) return 'Eloquent Fellow';
  if (level >= 3) return 'Articulate Scholar';
  return 'Apprentice Orator';
}

export default function XPBar({ totalXP = 0 }) {
  const { t, cardStyle } = useTheme();

  const currentLevel = Math.floor(totalXP / 500) + 1;
  const nextLevel = currentLevel + 1;
  const xpInLevel = totalXP % 500;
  const xpPercent = Math.min(100, Math.round((xpInLevel / 500) * 100));
  const rankTitle = getRankTitle(currentLevel);

  return (
    <div className="p-4" style={cardStyle('default')}>
      <div className="flex items-center justify-between gap-3 mb-3">
        <div className="flex items-center gap-3">
          <div
            className="w-10 h-10 rounded-2xl flex flex-col items-center justify-center text-white shrink-0"
            style={{ backgroundColor: t.primary }}
          >
            <span className="text-[8px] font-semibold uppercase tracking-wider leading-none opacity-80">
              LVL
            </span>
            <span className="font-mono text-[15px] font-semibold leading-tight">
              {currentLevel}
            </span>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-serif text-[18px] font-medium leading-tight" style={{ color: t.text }}>
                {rankTitle}
              </h3>
              <span
                className="px-2 py-0.5 rounded-full font-mono text-[11px] font-medium"
                style={{ backgroundColor: t.softSurface, color: t.primary }}
              >
                {xpPercent}%
              </span>
            </div>
            <p className="text-[12px] mt-0.5" style={{ color: t.muted }}>
              {500 - xpInLevel} XP to Level {nextLevel}
            </p>
          </div>
        </div>

        <span
          className="font-mono text-[12px] font-medium shrink-0"
          style={{ color: t.text }}
        >
          {xpInLevel}/500
        </span>
      </div>

      <div
        className="w-full h-3 rounded-full overflow-hidden"
        style={{ backgroundColor: t.bg }}
      >
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{
            width: `${xpPercent}%`,
            background: `linear-gradient(90deg, ${t.primary}, ${t.accent})`,
          }}
        />
      </div>

      <div className="flex items-center justify-between mt-1.5">
        {[0, 100, 200, 300, 400, 500].map((tick) => (
          <span
            key={tick}
            className="font-mono text-[10px]"
            style={{ color: t.muted }}
          >
            {tick}
          </span>
        ))}
      </div>
    </div>
  );
}
