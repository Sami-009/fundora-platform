import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext.jsx';
import { Navbar } from './components/Navbar.jsx';
import { HeroSection } from './components/HeroSection.jsx';
import { ProblemSection } from './components/ProblemSection.jsx';
import { SolutionSection } from './components/SolutionSection.jsx';
import { FeaturesSection } from './components/FeaturesSection.jsx';
import { HowItWorksSection } from './components/HowItWorksSection.jsx';
import { AIAgentsSection } from './components/AIAgentsSection.jsx';
import { TrustSection } from './components/TrustSection.jsx';
import { CTASection } from './components/CTASection.jsx';
import { Footer } from './components/Footer.jsx';
import { BackToTop } from './components/BackToTop.jsx';
import { AuthPage } from './pages/AuthPage.jsx';
import { WorkspaceLayout } from './components/workspace/WorkspaceLayout.jsx';

const LandingPage = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  const handleGetStarted = () => {
    navigate(isAuthenticated ? '/platform' : '/register');
  };

  const handleSignIn = () => {
    navigate(isAuthenticated ? '/platform' : '/auth');
  };

  const handleExplorePlatform = () => {
    navigate('/platform');
  };

  return (
    <div className="min-h-screen bg-white text-[#111827] flex flex-col font-sans selection:bg-[#2563EB]/15 selection:text-[#111827] relative overflow-x-hidden">
      <Navbar
        onSignIn={handleSignIn}
        onGetStarted={handleGetStarted}
        onOpenWorkspace={handleExplorePlatform}
      />

      <main className="flex-1">
        <HeroSection
          onStartJourney={handleGetStarted}
          onExplorePlatform={handleExplorePlatform}
        />
        <ProblemSection />
        <SolutionSection />
        <FeaturesSection />
        <HowItWorksSection />
        <AIAgentsSection />
        <TrustSection />
        <CTASection
          onGetStarted={handleGetStarted}
          onExplorePlatform={handleExplorePlatform}
        />
      </main>

      <Footer />
      <BackToTop />
    </div>
  );
};

const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F7F8FA] flex items-center justify-center">
        <div className="text-xs font-mono text-[#667085] animate-pulse">
          Verifying Fundora workspace session...
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/auth" replace state={{ from: location.pathname }} />;
  }

  return children;
};

export const App = () => {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/auth" element={<AuthPage defaultMode="login" />} />
          <Route path="/register" element={<AuthPage defaultMode="register" />} />
          <Route
            path="/platform"
            element={
              <ProtectedRoute>
                <WorkspaceLayout />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
};

export default App;
