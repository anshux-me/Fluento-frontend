import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../theme/ThemeContext';
import AuthBottomSheet from './AuthBottomSheet';

export function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  const { t } = useTheme();

  if (loading) {
    return (
      <div
        className="flex-1 flex items-center justify-center p-6"
        style={{ backgroundColor: t.bg, color: t.text }}
      >
        <div className="text-center space-y-3">
          <div className="flex items-center justify-center gap-1.5">
            {[0, 1, 2, 3, 4].map((i) => (
              <span
                key={i}
                className="w-1.5 h-6 rounded-full animate-wave"
                style={{
                  backgroundColor: t.primary,
                  animationDelay: `${i * 0.1}s`,
                }}
              />
            ))}
          </div>
          <p className="font-mono text-xs tracking-wider" style={{ color: t.muted }}>
            LOADING STUDIO...
          </p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <>
        {children}
        <AuthBottomSheet isOpen={true} dismissible={false} />
      </>
    );
  }

  return children;
}

export default ProtectedRoute;
