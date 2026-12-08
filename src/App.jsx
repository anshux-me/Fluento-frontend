import { useRef } from 'react';
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useLocation,
  useNavigate,
} from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { ThemeProvider, useTheme } from './theme/ThemeContext';
import ProtectedRoute from './components/ProtectedRoute';
import { TopBar, BottomNav } from './components/Navbar';

import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Pronunciation from './pages/Pronunciation';
import Spelling from './pages/Spelling';
import Profile from './pages/Profile';

const SWIPE_PATHS = ['/', '/pronunciation', '/spelling', '/profile'];

function AppShell() {
  const { t } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();
  const touchStart = useRef({ x: 0, y: 0 });

  const handleTouchStart = (e) => {
    const touch = e.touches?.[0];
    if (!touch) return;
    touchStart.current = { x: touch.clientX, y: touch.clientY };
  };

  const handleTouchEnd = (e) => {
    const touch = e.changedTouches?.[0];
    if (!touch) return;
    const dx = touch.clientX - touchStart.current.x;
    const dy = touch.clientY - touchStart.current.y;

    if (Math.abs(dx) > 65 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      const currentIdx = SWIPE_PATHS.findIndex((p) =>
        p === '/' ? location.pathname === '/' : location.pathname.startsWith(p)
      );
      if (currentIdx === -1) return;

      if (dx < 0 && currentIdx < SWIPE_PATHS.length - 1) {
        navigate(SWIPE_PATHS[currentIdx + 1]);
      } else if (dx > 0 && currentIdx > 0) {
        navigate(SWIPE_PATHS[currentIdx - 1]);
      }
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#1C211E] sm:py-6 flex items-center justify-center">
      <div
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="relative w-full sm:max-w-[430px] min-h-screen sm:min-h-[844px] sm:h-[844px] sm:rounded-[42px] sm:border-[8px] sm:border-[#2C332F] flex flex-col overflow-hidden"
        style={{ backgroundColor: t.bg, color: t.text }}
      >
        <TopBar />

        <main className="flex-1 overflow-y-auto overflow-x-hidden no-scrollbar px-4 pt-4">
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/pronunciation"
              element={
                <ProtectedRoute>
                  <Pronunciation />
                </ProtectedRoute>
              }
            />
            <Route
              path="/spelling"
              element={
                <ProtectedRoute>
                  <Spelling />
                </ProtectedRoute>
              }
            />
            <Route
              path="/profile"
              element={
                <ProtectedRoute>
                  <Profile />
                </ProtectedRoute>
              }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>

        <BottomNav />
      </div>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <AuthProvider>
          <AppShell />
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}

export default App;
