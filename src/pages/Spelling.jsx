import { useCallback, useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { CheckCircle2, HelpCircle, RotateCcw, XCircle } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../theme/ThemeContext';
import { evaluateSpelling, getWord, updateUserStats } from '../services/api';
import AudioPlayer from '../components/AudioPlayer';

const DIFFICULTIES = ['easy', 'medium', 'hard'];

export default function Spelling() {
  const { user } = useAuth();
  const { t, cardStyle, buttonStyle } = useTheme();
  const location = useLocation();

  const [difficulty, setDifficulty] = useState('easy');
  const [wordObj, setWordObj] = useState(() => location.state?.preloadedWord || null);
  const [loadingWord, setLoadingWord] = useState(false);
  const [userSpelling, setUserSpelling] = useState('');
  const [showHint, setShowHint] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  const fetchNextWord = useCallback(
    async (diff = difficulty) => {
      setLoadingWord(true);
      setResult(null);
      setUserSpelling('');
      setShowHint(false);
      setErrorMsg('');
      try {
        const data = await getWord('spelling', diff);
        setWordObj(data);
      } catch {
        setErrorMsg('Could not load a word. Please try again.');
      } finally {
        setLoadingWord(false);
      }
    },
    [difficulty]
  );

  useEffect(() => {
    if (!location.state?.preloadedWord) {
      fetchNextWord(difficulty);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [difficulty]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!wordObj?.word || !userSpelling.trim() || submitting) return;

    setSubmitting(true);
    setErrorMsg('');
    try {
      const res = await evaluateSpelling(userSpelling.trim(), wordObj.word);
      setResult(res);

      if (user?.uid && typeof res?.score === 'number') {
        updateUserStats(
          user.uid,
          res.score,
          'spelling',
          wordObj.word,
          difficulty
        ).catch(() => {});
      }
    } catch {
      setErrorMsg('Could not evaluate spelling. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const wordText = wordObj?.word || 'effervescent';
  const posText = wordObj?.pos || wordObj?.part_of_speech || 'word';

  return (
    <div className="max-w-xl mx-auto space-y-4 md:space-y-5 pb-28 md:pb-12">
      {/* Top Difficulty & Skip Row */}
      <div className="flex items-center justify-between gap-2">
        <div
          className="inline-flex p-1 rounded-full border"
          style={{ backgroundColor: t.card, borderColor: t.border }}
        >
          {DIFFICULTIES.map((diff) => {
            const active = difficulty === diff;
            return (
              <button
                key={diff}
                type="button"
                onClick={() => setDifficulty(diff)}
                className="px-3 py-1 rounded-full text-[12px] font-semibold capitalize transition-colors"
                style={{
                  backgroundColor: active ? t.primary : 'transparent',
                  color: active ? '#FFFFFF' : t.muted,
                }}
              >
                {diff}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => fetchNextWord(difficulty)}
          disabled={loadingWord}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-[12px] font-semibold transition-transform active:scale-95 disabled:opacity-50"
          style={{
            backgroundColor: t.card,
            borderColor: t.border,
            color: t.text,
          }}
        >
          <RotateCcw size={13} />
          <span>Skip</span>
        </button>
      </div>

      {/* Compact Audio Stage Card */}
      <section className="p-4 space-y-3" style={cardStyle('accent')}>
        <div className="flex items-center justify-between">
          <span
            className="px-2.5 py-1 rounded-full text-[11px] font-semibold capitalize"
            style={{ backgroundColor: t.softSurface, color: t.primary }}
          >
            {posText} · {wordText.length} letters
          </span>
        </div>

        {loadingWord ? (
          <p className="font-mono text-[13px] py-2" style={{ color: t.muted }}>
            Loading audio prompt...
          </p>
        ) : (
          <p className="text-[13px] leading-relaxed" style={{ color: t.text }}>
            {wordObj?.definition || 'Listen carefully and spell the word you hear.'}
          </p>
        )}

        <AudioPlayer word={wordText} />
      </section>

      {/* Spelling Input & Submit Card */}
      <section className="p-4 space-y-3" style={cardStyle('default')}>
        <div className="flex items-center justify-between gap-2">
          <label
            htmlFor="spelling-input"
            className="text-[10px] font-semibold uppercase tracking-[0.14em]"
            style={{ color: t.muted }}
          >
            ENTER SPELLING
          </label>
          <button
            type="button"
            onClick={() => setShowHint((prev) => !prev)}
            className="inline-flex items-center gap-1 text-[12px] font-medium"
            style={{ color: t.primary }}
          >
            <HelpCircle size={14} />
            <span>First-letter hint</span>
          </button>
        </div>

        {showHint && (
          <p
            className="px-3 py-1.5 rounded-xl font-mono text-[12px]"
            style={{ backgroundColor: t.softSurface, color: t.primary }}
          >
            Starts with: “{wordText.charAt(0)}...”
          </p>
        )}

        <form onSubmit={handleSubmit} className="space-y-3">
          <input
            id="spelling-input"
            type="text"
            value={userSpelling}
            onChange={(e) => setUserSpelling(e.target.value)}
            placeholder="Type what you hear..."
            autoComplete="off"
            autoCapitalize="none"
            spellCheck="false"
            className="w-full px-4 py-3.5 rounded-2xl border font-mono text-base tracking-wider outline-none"
            style={{
              backgroundColor: t.bg,
              borderColor: t.border,
              color: t.text,
            }}
          />

          <button
            type="submit"
            disabled={submitting || !userSpelling.trim() || loadingWord}
            className="w-full py-3.5 text-[14px] font-semibold transition-transform active:scale-95 disabled:opacity-60"
            style={buttonStyle('accent')}
          >
            {submitting ? 'Checking...' : 'Check Spelling'}
          </button>
        </form>
      </section>

      {errorMsg && (
        <div
          className="px-4 py-2.5 rounded-2xl text-[12px] font-medium text-center"
          style={{
            backgroundColor: `${t.accent}18`,
            color: t.accentDark,
            border: `1px solid ${t.accent}44`,
          }}
        >
          {errorMsg}
        </div>
      )}

      {/* Evaluation Result Card */}
      {result && (
        <section
          className="p-4 space-y-3"
          style={cardStyle(result.is_exact ? 'highlight' : 'default')}
        >
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              {result.is_exact ? (
                <CheckCircle2 size={24} style={{ color: t.primary }} />
              ) : (
                <XCircle size={24} style={{ color: t.accent }} />
              )}
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[16px] font-semibold" style={{ color: t.text }}>
                    {result.score ?? 0}/100
                  </span>
                  <span
                    className="px-2 py-0.5 rounded-full font-mono text-[11px] font-semibold"
                    style={{ backgroundColor: t.highlight, color: t.text }}
                  >
                    +{result.score ?? 0} XP
                  </span>
                </div>
                <p className="text-[12px]" style={{ color: t.muted }}>
                  {result.is_exact
                    ? 'Exact match!'
                    : `Levenshtein edit distance: ${result.distance ?? 0}`}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => fetchNextWord(difficulty)}
              className="px-4 py-2 text-[13px] font-semibold transition-transform active:scale-95"
              style={buttonStyle('primary')}
            >
              Next -&gt;
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div className="p-3 rounded-xl" style={{ backgroundColor: t.bg }}>
              <p
                className="text-[10px] font-semibold uppercase tracking-[0.14em] mb-1"
                style={{ color: t.muted }}
              >
                Your Entry
              </p>
              <p className="font-mono text-[13px] break-all" style={{ color: t.text }}>
                {userSpelling || '—'}
              </p>
            </div>
            <div className="p-3 rounded-xl" style={{ backgroundColor: t.bg }}>
              <p
                className="text-[10px] font-semibold uppercase tracking-[0.14em] mb-1"
                style={{ color: t.muted }}
              >
                Correct Word
              </p>
              <p className="font-mono text-[13px] break-all" style={{ color: t.primary }}>
                {result.target_word || wordText}
              </p>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
