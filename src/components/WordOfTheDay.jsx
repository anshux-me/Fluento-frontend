import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles, Volume2 } from 'lucide-react';
import { useTheme } from '../theme/ThemeContext';
import { getTTSAudio, createAudioUrl, revokeAudioUrl } from '../services/api';
import BotanicalWatermark from './BotanicalWatermark';

const FALLBACK_WORD = {
  word: 'effervescent',
  ipa: '/ˌɛfərˈvɛsənt/',
  pos: 'adjective',
  definition: 'Vivacious and enthusiastic; giving off bubbles of gas.',
  example: 'Her effervescent spirit brightened the entire studio.',
};

export default function WordOfTheDay({ dailyWord }) {
  const { t, cardStyle } = useTheme();
  const navigate = useNavigate();
  const [playing, setPlaying] = useState(false);
  const audioRef = useRef(null);

  const item = dailyWord?.word ? dailyWord : FALLBACK_WORD;

  const handlePlayAudio = async () => {
    if (playing) return;
    setPlaying(true);
    try {
      const blob = await getTTSAudio(item.word);
      const url = createAudioUrl(blob);
      const audio = new Audio(url);
      audioRef.current = audio;
      audio.onended = () => {
        revokeAudioUrl(url);
        setPlaying(false);
      };
      audio.onerror = () => {
        revokeAudioUrl(url);
        setPlaying(false);
      };
      await audio.play();
    } catch {
      setPlaying(false);
    }
  };

  const handlePractice = (path) => {
    navigate(path, { state: { preloadedWord: item } });
  };

  return (
    <section
      className="relative p-4 overflow-hidden"
      style={cardStyle('highlight')}
    >
      <BotanicalWatermark className="absolute -bottom-3 -right-3 w-28 h-28 opacity-20" />

      <div className="relative z-10">
        <div className="flex items-center justify-between gap-2 mb-3">
          <span
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold"
            style={{ backgroundColor: `${t.highlight}55`, color: t.text }}
          >
            <Sparkles size={12} />
            Word of the Day
          </span>
          <span
            className="px-2.5 py-1 rounded-full text-[11px] font-medium"
            style={{ backgroundColor: t.softSurface, color: t.primary }}
          >
            {item.pos || item.part_of_speech || 'word'}
          </span>
        </div>

        <div className="flex items-center justify-between gap-3 mb-2.5">
          <div className="min-w-0">
            <h2
              className="font-serif text-[30px] font-medium leading-tight tracking-[-0.02em] truncate"
              style={{ color: t.text }}
            >
              {item.word}
            </h2>
            {item.ipa && (
              <p
                className="font-mono text-[12px] mt-0.5"
                style={{ color: t.muted }}
              >
                {item.ipa}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={handlePlayAudio}
            disabled={playing}
            className="w-12 h-12 rounded-full flex items-center justify-center shrink-0 transition-transform active:scale-95"
            style={{ backgroundColor: t.softSurface, color: t.primary }}
            aria-label={`Listen to ${item.word}`}
          >
            <Volume2 size={20} className={playing ? 'animate-pulse' : ''} />
          </button>
        </div>

        <p className="text-[13px] leading-relaxed mb-2.5" style={{ color: t.text }}>
          {item.definition}
        </p>

        {item.example && (
          <blockquote
            className="font-serif italic text-[14px] leading-relaxed pl-3 border-l-2 mb-3.5"
            style={{ borderColor: t.highlight, color: t.muted }}
          >
            “{item.example}”
          </blockquote>
        )}

        <div
          className="pt-3 border-t flex items-center justify-between text-[12px] font-semibold"
          style={{ borderColor: t.border }}
        >
          <span style={{ color: t.muted }}>Practice this word:</span>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => handlePractice('/pronunciation')}
              className="transition-opacity hover:opacity-80"
              style={{ color: t.primary }}
            >
              Speak &gt;
            </button>
            <button
              type="button"
              onClick={() => handlePractice('/spelling')}
              className="transition-opacity hover:opacity-80"
              style={{ color: t.accent }}
            >
              Spell &gt;
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
