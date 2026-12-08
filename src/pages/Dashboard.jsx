import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronUp, Headphones, Mic, X } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../theme/ThemeContext';
import { getDailyWords, getUserProfile, getUserStats } from '../services/api';
import BotanicalWatermark from '../components/BotanicalWatermark';
import WordOfTheDay from '../components/WordOfTheDay';
import XPBar from '../components/XPBar';
import BadgeDisplay from '../components/BadgeDisplay';

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export default function Dashboard() {
  const { user } = useAuth();
  const { t, cardStyle } = useTheme();
  const navigate = useNavigate();

  const [stats, setStats] = useState({ total_xp: 0, streak: 0, badges: [] });
  const [dailyWord, setDailyWord] = useState(null);
  const [showLeaderboardSheet, setShowLeaderboardSheet] = useState(false);

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const daily = await getDailyWords();
        if (active && daily) {
          const picked = Array.isArray(daily) ? daily[0] : daily.word ? daily : daily.words?.[0];
          if (picked) setDailyWord(picked);
        }
      } catch {
        // fallback handled by WordOfTheDay
      }

      if (!user?.uid) return;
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

  const firstName =
    (user?.displayName || user?.email?.split('@')[0] || 'Scholar').split(' ')[0];

  const userXP = stats.total_xp || 0;
  const leaderboard = [
    { id: '1', name: 'Elena Vance', total_xp: Math.max(1420, userXP + 180) },
    { id: '2', name: 'Marcus Chen', total_xp: Math.max(980, userXP + 65) },
    { id: 'self', name: user?.displayName || firstName, total_xp: userXP, isCurrentUser: true },
    { id: '4', name: 'Sofia Alvarez', total_xp: Math.max(320, Math.floor(userXP * 0.7)) },
    { id: '5', name: 'Liam O’Connor', total_xp: Math.max(180, Math.floor(userXP * 0.45)) },
  ].sort((a, b) => b.total_xp - a.total_xp);

  return (
    <div className="space-y-5 md:space-y-7 pb-28 md:pb-12">
      {/* 1. Uncluttered Greeting Header */}
      <header className="flex items-center justify-between gap-3 pt-1">
        <div>
          <p
            className="text-[10px] font-semibold uppercase tracking-[0.14em]"
            style={{ color: t.muted }}
          >
            POCKET EDITORIAL STUDIO
          </p>
          <h1
            className="font-serif text-[28px] font-medium leading-tight tracking-[-0.02em] mt-0.5"
            style={{ color: t.text }}
          >
            {getGreeting()},{' '}
            <span className="italic" style={{ color: t.primary }}>
              {firstName}
            </span>
          </h1>
        </div>
        <BotanicalWatermark className="w-16 h-16 opacity-65 shrink-0" />
      </header>

      {/* Middle Editorial Grid */}
      <div className="space-y-5 lg:space-y-0 lg:grid lg:grid-cols-12 lg:gap-6 lg:items-start">
        {/* Left / Main Column */}
        <div className="space-y-5 lg:col-span-7">
          {/* 2. Hero Word of the Day */}
          <WordOfTheDay dailyWord={dailyWord} />

          {/* 3. 2-Column Practice Launcher Bento Row */}
          <section className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => navigate('/pronunciation')}
              className="min-h-[138px] p-4 rounded-3xl text-left flex flex-col justify-between transition-transform active:scale-[0.98]"
              style={cardStyle('default')}
            >
              <div
                className="w-10 h-10 rounded-2xl flex items-center justify-center"
                style={{ backgroundColor: t.softSurface, color: t.primary }}
              >
                <Mic size={20} />
              </div>
              <div>
                <h2 className="font-serif text-[18px] font-medium leading-tight" style={{ color: t.text }}>
                  Pronunciation
                </h2>
                <p className="text-[12px] mt-0.5" style={{ color: t.muted }}>
                  Speak &amp; score phonemes
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => navigate('/spelling')}
              className="min-h-[138px] p-4 rounded-3xl text-left flex flex-col justify-between transition-transform active:scale-[0.98]"
              style={cardStyle('accent')}
            >
              <div
                className="w-10 h-10 rounded-2xl flex items-center justify-center"
                style={{ backgroundColor: `${t.accent}20`, color: t.accent }}
              >
                <Headphones size={20} />
              </div>
              <div>
                <h2 className="font-serif text-[18px] font-medium leading-tight" style={{ color: t.text }}>
                  Spelling Audio
                </h2>
                <p className="text-[12px] mt-0.5" style={{ color: t.muted }}>
                  Listen &amp; spell accurately
                </p>
              </div>
            </button>
          </section>

          {/* 5. Enhanced XP Progress Card */}
          <XPBar totalXP={userXP} />
        </div>

        {/* Right Column: Compact Weekly Leaderboard Card */}
        <section className="p-4 lg:col-span-5" style={cardStyle('default')}>
          <div className="flex items-center justify-between gap-2 mb-3">
            <div>
              <p
                className="text-[10px] font-semibold uppercase tracking-[0.14em]"
                style={{ color: t.muted }}
              >
                SCHOLAR CIRCLE
              </p>
              <h2 className="font-serif text-[18px] font-medium leading-tight" style={{ color: t.text }}>
                Weekly Leaderboard
              </h2>
            </div>

            <button
              type="button"
              onClick={() => setShowLeaderboardSheet(true)}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold border transition-transform active:scale-95"
              style={{
                backgroundColor: t.bg,
                borderColor: t.border,
                color: t.text,
              }}
            >
              <span>Full Standings</span>
              <ChevronUp size={13} />
            </button>
          </div>

          <div className="space-y-2">
            {leaderboard.map((entry, idx) => {
              const rank = idx + 1;
              return (
                <div
                  key={entry.id}
                  className={`${idx >= 3 ? 'hidden lg:flex' : 'flex'} items-center justify-between px-3 py-2.5 rounded-2xl`}
                  style={{
                    backgroundColor: entry.isCurrentUser ? `${t.softSurface}88` : t.bg,
                  }}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className="w-6 h-6 rounded-full font-mono text-[11px] font-semibold flex items-center justify-center shrink-0"
                      style={{
                        backgroundColor: rank === 1 ? t.highlight : t.card,
                        color: t.text,
                      }}
                    >
                      {rank}
                    </span>
                    <span
                      className="text-[13px] font-medium truncate"
                      style={{ color: t.text }}
                    >
                      {entry.name}
                    </span>
                    {entry.isCurrentUser && (
                      <span
                        className="px-1.5 py-0.5 rounded-full text-[9px] font-bold uppercase text-white shrink-0"
                        style={{ backgroundColor: t.accent }}
                      >
                        YOU
                      </span>
                    )}
                  </div>
                  <span
                    className="font-mono text-[12px] font-semibold shrink-0"
                    style={{ color: t.text }}
                  >
                    {entry.total_xp} XP
                  </span>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* 6. Achievement Badges Gallery (Full Width) */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <p
              className="text-[10px] font-semibold uppercase tracking-[0.14em]"
              style={{ color: t.muted }}
            >
              MILESTONES
            </p>
            <h2 className="font-serif text-[18px] font-medium leading-tight" style={{ color: t.text }}>
              Achievement Badges
            </h2>
          </div>
        </div>
        <BadgeDisplay
          stats={stats}
          badges={stats.badges}
          gridClassName="grid grid-cols-2 sm:grid-cols-4 gap-2.5 md:gap-3"
        />
      </section>

      {/* Full-Standings Bottom Sheet / Desktop Modal */}
      {showLeaderboardSheet && (
        <div
          className="fixed inset-0 z-50 flex items-end md:items-center justify-center md:p-4 bg-black/45 backdrop-blur-[2px]"
          onClick={() => setShowLeaderboardSheet(false)}
        >
          <div
            className="w-full max-w-[430px] md:max-w-md rounded-t-3xl md:rounded-3xl p-5 pb-8 md:pb-6 shadow-2xl max-h-[55vh] md:max-h-[75vh] overflow-y-auto"
            style={{
              backgroundColor: t.card,
              color: t.text,
              borderTop: `1px solid ${t.border}`,
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <div>
                <p
                  className="text-[10px] font-semibold uppercase tracking-[0.14em]"
                  style={{ color: t.muted }}
                >
                  SCHOLAR CIRCLE
                </p>
                <h3 className="font-serif text-[20px] font-medium">
                  Full Standings
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowLeaderboardSheet(false)}
                className="w-9 h-9 rounded-full flex items-center justify-center"
                style={{ backgroundColor: t.bg, color: t.muted }}
                aria-label="Close standings"
              >
                <X size={18} />
              </button>
            </div>

            <div className="space-y-2">
              {leaderboard.map((entry, idx) => {
                const rank = idx + 1;
                return (
                  <div
                    key={entry.id}
                    className="flex items-center justify-between px-3.5 py-2.5 rounded-2xl"
                    style={{
                      backgroundColor: entry.isCurrentUser ? `${t.softSurface}88` : t.bg,
                    }}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className="w-6 h-6 rounded-full font-mono text-[11px] font-semibold flex items-center justify-center shrink-0"
                        style={{
                          backgroundColor: rank === 1 ? t.highlight : t.card,
                          color: t.text,
                        }}
                      >
                        {rank}
                      </span>
                      <span className="text-[13px] font-medium truncate">
                        {entry.name}
                      </span>
                      {entry.isCurrentUser && (
                        <span
                          className="px-1.5 py-0.5 rounded-full text-[9px] font-bold uppercase text-white shrink-0"
                          style={{ backgroundColor: t.accent }}
                        >
                          YOU
                        </span>
                      )}
                    </div>
                    <span className="font-mono text-[12px] font-semibold shrink-0">
                      {entry.total_xp} XP
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
