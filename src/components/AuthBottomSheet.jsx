import { useState } from 'react';
import { Eye, EyeOff, X } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../theme/ThemeContext';

export default function AuthBottomSheet({
  isOpen = true,
  onClose,
  dismissible = true,
}) {
  const { user, login, register, signInWithGoogle, logout, error, clearError } =
    useAuth();
  const { t, buttonStyle } = useTheme();

  const [mode, setMode] = useState('login');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [localError, setLocalError] = useState('');

  if (!isOpen) return null;

  const switchMode = (next) => {
    setMode(next);
    setLocalError('');
    clearError?.();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLocalError('');
    clearError?.();

    if (!email.trim() || !password.trim()) {
      setLocalError('Please enter your email and password.');
      return;
    }
    if (mode === 'register' && !fullName.trim()) {
      setLocalError('Please enter your full name.');
      return;
    }

    setSubmitting(true);
    try {
      if (mode === 'login') {
        await login(email.trim(), password);
      } else {
        await register(email.trim(), password, fullName.trim());
      }
      onClose?.();
    } catch (err) {
      setLocalError(err?.message || 'Authentication failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogle = async () => {
    setLocalError('');
    clearError?.();
    setSubmitting(true);
    try {
      await signInWithGoogle();
      onClose?.();
    } catch (err) {
      setLocalError(err?.message || 'Google sign-in failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogout = async () => {
    setSubmitting(true);
    try {
      await logout();
      onClose?.();
    } finally {
      setSubmitting(false);
    }
  };

  const displayError = localError || error;

  return (
    <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center md:p-4 bg-black/45 backdrop-blur-[2px]">
      <div
        className="w-full max-w-[430px] md:max-w-md rounded-t-3xl md:rounded-3xl p-6 pb-8 md:pb-6 shadow-2xl max-h-[88vh] overflow-y-auto"
        style={{
          backgroundColor: t.card,
          color: t.text,
          borderTop: `1px solid ${t.border}`,
        }}
      >
        <div className="flex items-center justify-between mb-4">
          <div>
            <p
              className="text-[10px] font-semibold uppercase tracking-[0.14em]"
              style={{ color: t.muted }}
            >
              FLUENTO ACCOUNT
            </p>
            <h2 className="font-serif text-[24px] font-medium leading-tight">
              {user ? 'Manage Account' : mode === 'login' ? 'Welcome back' : 'Create account'}
            </h2>
          </div>
          {dismissible && onClose && (
            <button
              type="button"
              onClick={onClose}
              className="w-9 h-9 rounded-full flex items-center justify-center"
              style={{ backgroundColor: t.bg, color: t.muted }}
              aria-label="Close"
            >
              <X size={18} />
            </button>
          )}
        </div>

        {user ? (
          <div className="space-y-4">
            <div
              className="p-4 rounded-2xl border"
              style={{ backgroundColor: t.bg, borderColor: t.border }}
            >
              <p className="text-[13px] font-semibold">{user.displayName || 'Learner'}</p>
              <p className="text-[12px]" style={{ color: t.muted }}>
                {user.email}
              </p>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              disabled={submitting}
              className="w-full py-3.5 text-[14px] font-semibold transition-transform active:scale-95 disabled:opacity-60"
              style={buttonStyle('accent')}
            >
              {submitting ? 'Signing out...' : 'Sign Out'}
            </button>
          </div>
        ) : (
          <>
            <div
              className="grid grid-cols-2 p-1 rounded-full mb-5 border"
              style={{ backgroundColor: t.bg, borderColor: t.border }}
            >
              <button
                type="button"
                onClick={() => switchMode('login')}
                className="py-2 rounded-full text-[13px] font-semibold transition-colors"
                style={{
                  backgroundColor: mode === 'login' ? t.primary : 'transparent',
                  color: mode === 'login' ? '#FFFFFF' : t.muted,
                }}
              >
                Login
              </button>
              <button
                type="button"
                onClick={() => switchMode('register')}
                className="py-2 rounded-full text-[13px] font-semibold transition-colors"
                style={{
                  backgroundColor: mode === 'register' ? t.primary : 'transparent',
                  color: mode === 'register' ? '#FFFFFF' : t.muted,
                }}
              >
                Register
              </button>
            </div>

            {displayError && (
              <div
                className="mb-4 px-3.5 py-2.5 rounded-xl text-[12px] font-medium"
                style={{
                  backgroundColor: `${t.accent}18`,
                  color: t.accentDark,
                  border: `1px solid ${t.accent}44`,
                }}
              >
                {displayError}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-3.5">
              {mode === 'register' && (
                <div>
                  <label
                    className="block text-[10px] font-semibold uppercase tracking-[0.14em] mb-1.5"
                    style={{ color: t.muted }}
                  >
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Ada Lovelace"
                    className="w-full px-3.5 py-3 rounded-xl text-base outline-none border"
                    style={{
                      backgroundColor: t.bg,
                      borderColor: t.border,
                      color: t.text,
                    }}
                  />
                </div>
              )}

              <div>
                <label
                  className="block text-[10px] font-semibold uppercase tracking-[0.14em] mb-1.5"
                  style={{ color: t.muted }}
                >
                  Email
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  autoComplete="email"
                  className="w-full px-3.5 py-3 rounded-xl text-base outline-none border"
                  style={{
                    backgroundColor: t.bg,
                    borderColor: t.border,
                    color: t.text,
                  }}
                />
              </div>

              <div>
                <label
                  className="block text-[10px] font-semibold uppercase tracking-[0.14em] mb-1.5"
                  style={{ color: t.muted }}
                >
                  Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                    className="w-full px-3.5 py-3 pr-11 rounded-xl text-base outline-none border"
                    style={{
                      backgroundColor: t.bg,
                      borderColor: t.border,
                      color: t.text,
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1"
                    style={{ color: t.muted }}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3.5 text-[14px] font-semibold transition-transform active:scale-95 disabled:opacity-60"
                style={buttonStyle('primary')}
              >
                {submitting
                  ? 'Please wait...'
                  : mode === 'login'
                    ? 'Sign In'
                    : 'Create Account'}
              </button>
            </form>

            <div className="my-4 flex items-center gap-3">
              <div className="h-px flex-1" style={{ backgroundColor: t.border }} />
              <span className="text-[11px] font-medium" style={{ color: t.muted }}>
                or
              </span>
              <div className="h-px flex-1" style={{ backgroundColor: t.border }} />
            </div>

            <button
              type="button"
              onClick={handleGoogle}
              disabled={submitting}
              className="w-full py-3 rounded-2xl border text-[13px] font-semibold transition-transform active:scale-95 disabled:opacity-60"
              style={{
                backgroundColor: t.bg,
                borderColor: t.border,
                color: t.text,
              }}
            >
              Continue with Google
            </button>
          </>
        )}
      </div>
    </div>
  );
}
