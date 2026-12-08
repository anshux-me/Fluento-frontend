import { useState } from 'react';
import {
  Award,
  Flame,
  Footprints,
  Mic,
  Sparkles,
  Star,
  Trophy,
  Headphones,
  Lock,
  Unlock,
  X,
} from 'lucide-react';
import { useTheme } from '../theme/ThemeContext';

export const BADGE_DEFINITIONS = [
  {
    id: 'first_steps',
    name: 'First Steps',
    criteria: 'Complete at least 1 practice session.',
    Icon: Footprints,
    check: (stats) => ({
      unlocked: (stats.total_sessions || 0) >= 1 || (stats.total_xp || 0) > 0,
      progress: `${Math.min(1, stats.total_sessions || ((stats.total_xp || 0) > 0 ? 1 : 0))} / 1 session`,
    }),
  },
  {
    id: 'century',
    name: 'Century',
    criteria: 'Accumulate at least 100 total XP.',
    Icon: Sparkles,
    check: (stats) => ({
      unlocked: (stats.total_xp || 0) >= 100,
      progress: `${Math.min(100, stats.total_xp || 0)} / 100 XP`,
    }),
  },
  {
    id: 'week_warrior',
    name: 'Week Warrior',
    criteria: 'Reach a 7-day consecutive practice streak.',
    Icon: Flame,
    check: (stats) => ({
      unlocked: (stats.streak || 0) >= 7,
      progress: `${Math.min(7, stats.streak || 0)} / 7 days`,
    }),
  },
  {
    id: 'monthly_master',
    name: 'Monthly Master',
    criteria: 'Reach a 30-day consecutive practice streak.',
    Icon: Trophy,
    check: (stats) => ({
      unlocked: (stats.streak || 0) >= 30,
      progress: `${Math.min(30, stats.streak || 0)} / 30 days`,
    }),
  },
  {
    id: 'rising_star',
    name: 'Rising Star',
    criteria: 'Reach Level 2 (500 total XP).',
    Icon: Star,
    check: (stats) => ({
      unlocked: (stats.total_xp || 0) >= 500,
      progress: `${Math.min(500, stats.total_xp || 0)} / 500 XP`,
    }),
  },
  {
    id: 'expert',
    name: 'Expert',
    criteria: 'Complete 5 sessions with a score of 85 or higher.',
    Icon: Award,
    check: (stats) => {
      const count = stats.high_score_sessions || 0;
      return {
        unlocked: count >= 5,
        progress: `${Math.min(5, count)} / 5 sessions`,
      };
    },
  },
  {
    id: 'perfect_pronunciation',
    name: 'Perfect Pronunciation',
    criteria: 'Score 95 or higher in Pronunciation Practice.',
    Icon: Mic,
    check: (stats) => {
      const best = stats.best_pronunciation_score || 0;
      return {
        unlocked: best >= 95,
        progress: `${Math.min(95, best)} / 95 score`,
      };
    },
  },
  {
    id: 'spelling_bee',
    name: 'Spelling Bee',
    criteria: 'Score 95 or higher in Spelling from Audio.',
    Icon: Headphones,
    check: (stats) => {
      const best = stats.best_spelling_score || 0;
      return {
        unlocked: best >= 95,
        progress: `${Math.min(95, best)} / 95 score`,
      };
    },
  },
];

export function evaluateBadges(stats = {}, backendBadges = []) {
  const unlockedSet = new Set(
    Array.isArray(backendBadges)
      ? backendBadges.map((b) => (typeof b === 'string' ? b : b?.id || b?.name))
      : []
  );

  return BADGE_DEFINITIONS.map((badge) => {
    const res = badge.check(stats);
    const unlocked =
      res.unlocked || unlockedSet.has(badge.id) || unlockedSet.has(badge.name);
    return {
      ...badge,
      unlocked,
      progress: unlocked ? 'Unlocked' : res.progress,
    };
  });
}

export default function BadgeDisplay({
  stats = {},
  badges = [],
  showCriteria = false,
  gridClassName = 'grid grid-cols-2 gap-2.5',
}) {
  const { t, cardStyle } = useTheme();
  const [selectedBadge, setSelectedBadge] = useState(null);
  const evaluated = evaluateBadges(stats, badges);

  return (
    <>
      <div className={gridClassName}>
        {evaluated.map((badge) => {
          const Icon = badge.Icon;
          return (
            <button
              key={badge.id}
              type="button"
              onClick={() => setSelectedBadge(badge)}
              className={`p-3.5 text-left transition-transform active:scale-[0.98] ${
                badge.unlocked ? '' : 'opacity-65'
              }`}
              style={cardStyle(badge.unlocked ? 'highlight' : 'default')}
            >
              <div className="flex items-start justify-between gap-2 mb-2">
                <div
                  className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                  style={{
                    backgroundColor: badge.unlocked ? t.highlight : t.bg,
                    color: badge.unlocked ? t.text : t.muted,
                  }}
                >
                  <Icon size={18} />
                </div>
                {badge.unlocked ? (
                  <Unlock size={13} style={{ color: t.primary }} />
                ) : (
                  <Lock size={13} style={{ color: t.muted }} />
                )}
              </div>
              <p
                className="text-[13px] font-semibold leading-snug"
                style={{ color: t.text }}
              >
                {badge.name}
              </p>
              <p
                className="font-mono text-[11px] mt-0.5"
                style={{ color: t.muted }}
              >
                {badge.progress}
              </p>
              {showCriteria && (
                <p
                  className="text-[11px] mt-1.5 leading-snug"
                  style={{ color: t.muted }}
                >
                  {badge.criteria}
                </p>
              )}
            </button>
          );
        })}
      </div>

      {selectedBadge && (
        <div
          className="fixed inset-0 z-50 flex items-end md:items-center justify-center md:p-4 bg-black/45 backdrop-blur-[2px]"
          onClick={() => setSelectedBadge(null)}
        >
          <div
            className="w-full max-w-[430px] md:max-w-md rounded-t-3xl md:rounded-3xl p-6 pb-8 md:pb-6 shadow-2xl"
            style={{
              backgroundColor: t.card,
              color: t.text,
              borderTop: `1px solid ${t.border}`,
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between mb-4">
              <div
                className="w-14 h-14 rounded-2xl flex items-center justify-center"
                style={{
                  backgroundColor: selectedBadge.unlocked ? t.highlight : t.bg,
                  color: selectedBadge.unlocked ? t.text : t.muted,
                }}
              >
                <selectedBadge.Icon size={28} />
              </div>
              <button
                type="button"
                onClick={() => setSelectedBadge(null)}
                className="w-9 h-9 rounded-full flex items-center justify-center"
                style={{ backgroundColor: t.bg, color: t.muted }}
                aria-label="Close badge details"
              >
                <X size={18} />
              </button>
            </div>

            <span
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold mb-2"
              style={{
                backgroundColor: selectedBadge.unlocked ? t.softSurface : t.bg,
                color: selectedBadge.unlocked ? t.primary : t.muted,
              }}
            >
              {selectedBadge.unlocked ? <Unlock size={12} /> : <Lock size={12} />}
              {selectedBadge.unlocked ? 'Unlocked' : selectedBadge.progress}
            </span>

            <h3 className="font-serif text-[24px] font-medium mb-1">
              {selectedBadge.name}
            </h3>
            <p className="text-[13px] leading-relaxed" style={{ color: t.muted }}>
              {selectedBadge.criteria}
            </p>
          </div>
        </div>
      )}
    </>
  );
}
