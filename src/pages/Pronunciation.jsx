import { useCallback, useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../theme/ThemeContext';
import useAudioRecorder from '../hooks/useAudioRecorder';
import {
  createAudioUrl,
  evaluatePronunciation,
  getTTSAudio,
  getWord,
  revokeAudioUrl,
  updateUserStats,
} from '../services/api';
import AudioRecorder from '../components/AudioRecorder';

const DIFFICULTIES = ['easy', 'medium', 'hard'];

export default function Pronunciation() {
  const { user } = useAuth();
  const { t, cardStyle, buttonStyle } = useTheme();
  const location = useLocation();

  const [difficulty, setDifficulty] = useState('easy');
  const [wordObj, setWordObj] = useState(() => location.state?.preloadedWord || null);
  const [loadingWord, setLoadingWord] = useState(false);
  const [evaluating, setEvaluating] = useState(false);
  const [playingRef, setPlayingRef] = useState(false);
  const [result, setResult] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  const {
    isRecording,
    audioBlob,
    startRecording,
    stopRecording,
    clearAudio,
    error: recorderError,
  } = useAudioRecorder();

  const fetchNextWord = useCallback(
    async (diff = difficulty) => {
      setLoadingWord(true);
      setResult(null);
      setErrorMsg('');
      clearAudio();
      try {
        const data = await getWord('pronunciation', diff);
        setWordObj(data);
      } catch {
        setErrorMsg('Could not load a word. Please try again.');
      } finally {
        setLoadingWord(false);
      }
    },
    [difficulty, clearAudio]
  );

  useEffect(() => {
    if (!location.state?.preloadedWord) {
      fetchNextWord(difficulty);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [difficulty]);

  useEffect(() => {
    if (!audioBlob || !wordObj?.word) return;

    let active = true;
    async function evaluate() {
      setEvaluating(true);
      setErrorMsg('');
      try {
        const res = await evaluatePronunciation(audioBlob, wordObj.word);
        if (!active) return;
        setResult(res);

        if (user?.uid && typeof res?.score === 'number') {
          updateUserStats(
            user.uid,
            res.score,
            'pronunciation',
            wordObj.word,
            difficulty
          ).catch(() => {});
        }
      } catch {
        if (active) setErrorMsg('Evaluation failed. Please try recording again.');
      } finally {
        if (active) {
          setEvaluating(false);
          clearAudio();
        }
      }
    }

    evaluate();
    return () => {
      active = false;
    };
  }, [audioBlob, wordObj, user?.uid, difficulty, clearAudio]);

  const handleListen = async () => {
    if (!wordObj?.word || playingRef) return;
    setPlayingRef(true);
    try {
      const blob = await getTTSAudio(wordObj.word);
      const url = createAudioUrl(blob);
      const audio = new Audio(url);
      audio.onended = () => {
        revokeAudioUrl(url);
        setPlayingRef(false);
      };
      audio.onerror = () => {
        revokeAudioUrl(url);
        setPlayingRef(false);
      };
      await audio.play();
    } catch {
      setPlayingRef(false);
    }
  };

  const wordText = wordObj?.word || 'effervescent';
  const posText = wordObj?.pos || wordObj?.part_of_speech || 'word';

  return (
    <div className="max-w-2xl mx-auto flex flex-col min-h-[calc(100vh-8rem)] md:min-h-0 justify-between md:justify-start space-y-4 md:space-y-6 pb-28 md:pb-12">
      {/* Top Difficulty Pill */}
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
          disabled={loadingWord || isRecording}
          className="px-3 py-1.5 rounded-full border text-[12px] font-semibold transition-transform active:scale-95 disabled:opacity-50"
          style={{
            backgroundColor: t.card,
            borderColor: t.border,
            color: t.text,
          }}
        >
          New Word
        </button>
      </div>

      {/* Upper Word Stage Card */}
      <section className="p-6 text-center space-y-3" style={cardStyle('default')}>
        <span
          className="inline-block px-3 py-1 rounded-full text-[11px] font-semibold capitalize"
          style={{ backgroundColor: t.softSurface, color: t.primary }}
        >
          {posText} · {difficulty}
        </span>

        {loadingWord ? (
          <div className="py-8 font-mono text-[13px]" style={{ color: t.muted }}>
            Loading word...
          </div>
        ) : (
          <>
            <h1
              className="font-serif text-[36px] font-medium leading-tight tracking-[-0.02em]"
              style={{ color: t.text }}
            >
              {wordText}
            </h1>
            {wordObj?.ipa && (
              <p className="font-mono text-[14px]" style={{ color: t.muted }}>
                {wordObj.ipa}
              </p>
            )}
            {wordObj?.definition && (
              <p className="text-[13px] leading-relaxed max-w-xs mx-auto" style={{ color: t.muted }}>
                {wordObj.definition}
              </p>
            )}
          </>
        )}

        {/* 12-bar live waveform visualizer */}
        <div className="flex items-center justify-center gap-1.5 h-10 pt-2">
          {Array.from({ length: 12 }).map((_, i) => (
            <span
              key={i}
              className={`w-1.5 rounded-full transition-all ${
                isRecording ? 'animate-wave h-8' : 'h-2.5'
              }`}
              style={{
                backgroundColor: isRecording ? t.accent : t.border,
                animationDelay: `${(i % 5) * 0.12}s`,
              }}
            />
          ))}
        </div>

        {evaluating && (
          <p className="font-mono text-[12px]" style={{ color: t.primary }}>
            Evaluating phonemes...
          </p>
        )}

        <div className="hidden md:block pt-3">
          <AudioRecorder
            isRecording={isRecording}
            isEvaluating={evaluating}
            isPlayingRef={playingRef}
            onStartRecording={startRecording}
            onStopRecording={stopRecording}
            onListen={handleListen}
            onSkip={() => fetchNextWord(difficulty)}
          />
        </div>
      </section>

      {(errorMsg || recorderError) && (
        <div
          className="px-4 py-2.5 rounded-2xl text-[12px] font-medium text-center"
          style={{
            backgroundColor: `${t.accent}18`,
            color: t.accentDark,
            border: `1px solid ${t.accent}44`,
          }}
        >
          {errorMsg || recorderError}
        </div>
      )}

      {/* Evaluation Result Card */}
      {result && (
        <section className="p-4 space-y-3" style={cardStyle('highlight')}>
          <div className="flex items-center justify-between gap-3">
            <div>
              <p
                className="text-[10px] font-semibold uppercase tracking-[0.14em]"
                style={{ color: t.muted }}
              >
                PHONEME SIMILARITY
              </p>
              <div className="flex items-center gap-2.5 mt-0.5">
                <span
                  className="font-serif text-[30px] font-medium leading-none"
                  style={{ color: t.text }}
                >
                  {result.score ?? 0}
                </span>
                <span
                  className="px-2.5 py-0.5 rounded-full font-mono text-[11px] font-semibold"
                  style={{ backgroundColor: t.highlight, color: t.text }}
                >
                  +{result.score ?? 0} XP
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => fetchNextWord(difficulty)}
              className="px-4 py-2.5 text-[13px] font-semibold transition-transform active:scale-95"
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
                Target Phonemes
              </p>
              <p className="font-mono text-[12px] break-all" style={{ color: t.text }}>
                {result.target_phonemes || '—'}
              </p>
            </div>
            <div className="p-3 rounded-xl" style={{ backgroundColor: t.bg }}>
              <p
                className="text-[10px] font-semibold uppercase tracking-[0.14em] mb-1"
                style={{ color: t.muted }}
              >
                Recognized Speech
              </p>
              <p className="font-mono text-[12px] break-all" style={{ color: t.text }}>
                {result.recognized_phonemes || result.recognized_text || '—'}
              </p>
            </div>
          </div>
        </section>
      )}

      {/* Lower-Third Thumb-Docked Mic Controls (Mobile) */}
      <div className="md:hidden">
        <AudioRecorder
          isRecording={isRecording}
          isEvaluating={evaluating}
          isPlayingRef={playingRef}
          onStartRecording={startRecording}
          onStopRecording={stopRecording}
          onListen={handleListen}
          onSkip={() => fetchNextWord(difficulty)}
        />
      </div>
    </div>
  );
}
