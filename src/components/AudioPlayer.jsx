import { useRef, useState } from 'react';
import { Headphones, Volume2 } from 'lucide-react';
import { useTheme } from '../theme/ThemeContext';
import { createAudioUrl, getTTSAudio, revokeAudioUrl } from '../services/api';

export default function AudioPlayer({ word }) {
  const { t, buttonStyle } = useTheme();
  const [playingRate, setPlayingRate] = useState(null);
  const audioRef = useRef(null);

  const playAtRate = async (rate) => {
    if (!word || playingRate !== null) return;
    setPlayingRate(rate);
    try {
      const blob = await getTTSAudio(word);
      const url = createAudioUrl(blob);
      const audio = new Audio(url);
      audio.playbackRate = rate;
      audioRef.current = audio;
      audio.onended = () => {
        revokeAudioUrl(url);
        setPlayingRate(null);
      };
      audio.onerror = () => {
        revokeAudioUrl(url);
        setPlayingRate(null);
      };
      await audio.play();
    } catch {
      setPlayingRate(null);
    }
  };

  return (
    <div className="grid grid-cols-2 gap-2.5 pt-1">
      <button
        type="button"
        onClick={() => playAtRate(1.0)}
        disabled={!word || playingRate !== null}
        className="py-3 px-4 flex items-center justify-center gap-2 text-[13px] font-semibold transition-transform active:scale-95 disabled:opacity-60"
        style={buttonStyle('primary')}
      >
        <Volume2 size={17} className={playingRate === 1.0 ? 'animate-pulse' : ''} />
        <span>Play 1.0x</span>
      </button>

      <button
        type="button"
        onClick={() => playAtRate(0.7)}
        disabled={!word || playingRate !== null}
        className="py-3 px-4 rounded-2xl flex items-center justify-center gap-2 text-[13px] font-semibold transition-transform active:scale-95 disabled:opacity-60"
        style={{
          backgroundColor: t.softSurface,
          color: t.primary,
        }}
      >
        <Headphones size={17} className={playingRate === 0.7 ? 'animate-pulse' : ''} />
        <span>Slow 0.7x</span>
      </button>
    </div>
  );
}
