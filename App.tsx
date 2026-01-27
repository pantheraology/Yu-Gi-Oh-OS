
import React, { Suspense, lazy } from 'react';
import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import LauncherHome from './launcher/pages/LauncherHome';
import { NotificationProvider } from './shared/contexts/NotificationContext';
import { AuthProvider } from './shared/contexts/AuthContext';
import { ErrorBoundary } from './shared/components/ErrorBoundary';
import { AppLoadingScreen } from './shared/components/AppLoadingScreen';
import { LoginPage } from './shared/components/auth/LoginPage';
import { SignUpPage } from './shared/components/auth/SignUpPage';
import { ProfilePage } from './shared/components/auth/ProfilePage';

// Lazy load apps
const DeckBuilder = lazy(() => import('./apps/deck-builder'));
const LPCalculator = lazy(() => import('./apps/lp-calculator'));
const CardDatabase = lazy(() => import('./apps/card-db'));

const App: React.FC = () => {
  return (
    <Router>
      <NotificationProvider>
        <AuthProvider>
          <div className="min-h-screen bg-slate-950 text-slate-200 selection:bg-cyan-500/30">
            <Suspense fallback={<AppLoadingScreen />}>
              <ErrorBoundary>
                <Routes>
                  <Route path="/" element={<LauncherHome />} />
                  <Route path="/login" element={<LoginPage />} />
                  <Route path="/signup" element={<SignUpPage />} />
                  <Route path="/profile" element={<ProfilePage />} />
                  <Route path="/deck-builder/*" element={<DeckBuilder />} />
                  <Route path="/lp-calculator/*" element={<LPCalculator />} />
                  <Route path="/card-db/*" element={<CardDatabase />} />
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </ErrorBoundary>
            </Suspense>
          </div>
        </AuthProvider>
      </NotificationProvider>
    </Router>
  );
};

export default App;
