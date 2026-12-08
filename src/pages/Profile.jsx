import { useEffect, useState } from 'react';
import { LogOut } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../theme/ThemeContext';
import { getUserProfile, getUserStats } from '../services/api';
import BadgeDisplay, { evaluateBadges } from '../components/BadgeDisplay';
import { getRankTitle } from '../components/XPBar';
import AuthBottomSheet from '../components/AuthBottomSheet';

export default function Profile() {
  const { user } = useAuth();
  const { t, cardStyle } = useTheme();

  const [stats, setStats] = useState({ total_xp: 0, streak: 0, badges: [] });
  const [showAuthSheet, setShowAuthSheet] = useState(false);

  useEffect(() => {
    if (!user?.uid) return;
    let active = true;

    async function load() {
      try {
        const [profileRes, statsRes] = await Promise.allSettled([
          getUserProfile(user.uid),
          getUserStats(user.uid),
        ]);
        if (!active) return;

        const merged = {
          ...(profileRes.status === 'fulfilled' ? profileRes.value : {}),
          ...(statsRes.status === 'fulfilled' ? statsRes.value : {}),
        };
        setStats((prev) => ({ ...prev, ...merged }));
      } catch {
        // keep defaults
      }
    }

    load();
    return () => {
      active = false;
    };
  }, [user?.uid]);

  const displayName = user?.displayName || user?.email?.split('@')[0] || 'Scholar';
  const initial = displayName.charAt(0).toUpperCase();
  const totalXP = stats.total_xp || 0;
  const streak = stats.streak || 0;
  const currentLevel = Math.floor(totalXP / 500) + 1;
  const xpInLevel = totalXP % 500;
  const xpPercent = Math.min(100, Math.round((xpInLevel / 500) * 100));
  const rankTitle = getRankTitle(currentLevel);

  const evaluatedBadges = evaluateBadges(stats, stats.badges);
  const unlockedCount = evaluatedBadges.filter((b) => b.unlocked).length;

  return (
    <div className="space-y-5 lg:space-y-0 lg:grid lg:grid-cols-3 lg:gap-6 lg:items-start pb-28 md:pb-12">
      {/* Left Column: Summary, XP & Streak */}
      <div className="space-y-5 lg:col-span-1">
      {/* Compact Learner Header Card */}
      <section className="p-4 flex items-center justify-between gap-3" style={cardStyle('default')}>
        <div className="flex items-center gap-3 min-w-0">
          <div
            className="w-12 h-12 rounded-2xl flex items-center justify-center font-serif text-[22px] font-medium text-white shrink-0"
            style={{ backgroundColor: t.primary }}
          >
            {initial}
          </div>
          <div className="min-w-0">
            <h1 className="font-serif text-[20px] font-medium leading-tight truncate" style={{ color: t.text }}>
              {displayName}
            </h1>
            <p className="text-[12px] truncate" style={{ color: t.muted }}>
              {user?.email || 'Guest Scholar'}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowAuthSheet(true)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-[12px] font-semibold shrink-0 transition-transform active:scale-95"
          style={{
            backgroundColor: t.bg,
            borderColor: t.border,
            color: t.text,
          }}
        >
          <LogOut size={13} />
          <span>Account</span>
        </button>
      </section>

      {/* 3-Stat Horizontal Summary Strip */}
      <section className="grid grid-cols-3 gap-2.5">
        <div className="p-3.5 text-center" style={cardStyle('default')}>
          <p className="font-mono text-[18px] font-semibold" style={{ color: t.text }}>
            {totalXP}
          </p>
          <p className="text-[10px] font-semibold uppercase tracking-[0.14em] mt-0.5" style={{ color: t.muted }}>
            Total XP
          </p>
        </div>

        <div className="p-3.5 text-center" style={cardStyle('highlight')}>
          <p className="font-mono text-[18px] font-semibold" style={{ color: t.accent }}>
            {streak}d
          </p>
          <p className="text-[10px] font-semibold uppercase tracking-[0.14em] mt-0.5" style={{ color: t.muted }}>
            Streak
          </p>
        </div>

        <div className="p-3.5 text-center" style={cardStyle('default')}>
          <p className="font-mono text-[18px] font-semibold" style={{ color: t.text }}>
            {unlockedCount}/8
          </p>
          <p className="text-[10px] font-semibold uppercase tracking-[0.14em] mt-0.5" style={{ color: t.muted }}>
            Badges
          </p>
        </div>
      </section>

      {/* Level Progress Card */}
      <section className="p-4 space-y-2.5" style={cardStyle('default')}>
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-serif text-[17px] font-medium" style={{ color: t.text }}>
            Level {currentLevel} · {rankTitle}
          </h2>
          <span className="font-mono text-[12px] font-semibold" style={{ color: t.muted }}>
            {xpInLevel}/500 XP
          </span>
        </div>

        <div className="w-full h-3 rounded-full overflow-hidden" style={{ backgroundColor: t.bg }}>
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{
              width: `${xpPercent}%`,
              background: `linear-gradient(90deg, ${t.primary}, ${t.accent})`,
            }}
          />
        </div>
      </section>

      </div>

      {/* Right Column: Full 8-Badge Interactive Grid */}
      <section className="space-y-3 lg:col-span-2">
        <div>
          <p
            className="text-[10px] font-semibold uppercase tracking-[0.14em]"
            style={{ color: t.muted }}
          >
            ACHIEVEMENTS
          </p>
          <h2 className="font-serif text-[18px] font-medium" style={{ color: t.text }}>
            All Badges
          </h2>
        </div>
        <BadgeDisplay
          stats={stats}
          badges={stats.badges}
          showCriteria={true}
          gridClassName="grid grid-cols-2 sm:grid-cols-2 gap-2.5 md:gap-3"
        />
      </section>

      <AuthBottomSheet
        isOpen={showAuthSheet}
        onClose={() => setShowAuthSheet(false)}
        dismissible={true}
      />
    </div>
  );
}
