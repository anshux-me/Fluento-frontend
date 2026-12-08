import { Mic, RotateCcw, Square, Volume2 } from 'lucide-react';
import { useTheme } from '../theme/ThemeContext';

export default function AudioRecorder({
  isRecording = false,
  isEvaluating = false,
  isPlayingRef = false,
  onStartRecording,
  onStopRecording,
  onListen,
  onSkip,
}) {
  const { t } = useTheme();

  const handleMicClick = () => {
    if (isEvaluating) return;
    if (isRecording) {
      onStopRecording?.();
    } else {
      onStartRecording?.();
    }
  };

  return (
    <div className="flex items-center justify-center gap-4 pt-2">
      <button
        type="button"
        onClick={onListen}
        disabled={isRecording || isEvaluating || isPlayingRef}
        className="h-12 px-4 rounded-full border flex items-center gap-2 text-[13px] font-semibold transition-transform active:scale-95 disabled:opacity-50"
        style={{
          backgroundColor: t.card,
          borderColor: t.border,
          color: t.text,
        }}
      >
        <Volume2 size={17} className={isPlayingRef ? 'animate-pulse' : ''} />
        <span>Listen</span>
      </button>

      <button
        type="button"
        onClick={handleMicClick}
        disabled={isEvaluating}
        className="w-[76px] h-[76px] rounded-full flex items-center justify-center text-white shadow-lg transition-transform active:scale-95 disabled:opacity-60"
        style={{
          backgroundColor: isRecording ? t.primary : t.accent,
        }}
        aria-label={isRecording ? 'Stop recording' : 'Start recording'}
      >
        {isRecording ? <Square size={26} fill="currentColor" /> : <Mic size={28} />}
      </button>

      <button
        type="button"
        onClick={onSkip}
        disabled={isRecording || isEvaluating}
        className="h-12 px-4 rounded-full border flex items-center gap-2 text-[13px] font-semibold transition-transform active:scale-95 disabled:opacity-50"
        style={{
          backgroundColor: t.card,
          borderColor: t.border,
          color: t.text,
        }}
      >
        <RotateCcw size={16} />
        <span>Skip</span>
      </button>
    </div>
  );
}
