import { HashRouter, Route, Routes, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import { AppStateProvider } from './context/AppStateContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { BookingsDrawer } from './components/BookingsDrawer';
import { ChatDrawer } from './components/ChatDrawer';
import { HomePage } from './pages/HomePage';
import { TourDetailPage } from './pages/TourDetailPage';
import { MatchPage } from './pages/MatchPage';
import { BookingHubPage } from './pages/BookingHubPage';
import { ItinerariesPage } from './pages/ItinerariesPage';
import { EmergencyPage } from './pages/EmergencyPage';
import { ReviewPage } from './pages/ReviewPage';
import { AuthPage } from './pages/AuthPage';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export function App() {
  return (
    <AppStateProvider>
      <HashRouter>
        <ScrollToTop />
        <div className="flex min-h-dvh flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)]">
          <Navbar />
          <BookingsDrawer />
          <ChatDrawer />
          <main className="flex-1">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/tour/:slug" element={<TourDetailPage />} />
              <Route path="/ghep-keo" element={<MatchPage />} />
              <Route path="/dat-ve" element={<BookingHubPage />} />
              <Route path="/goi-y-lich-trinh" element={<ItinerariesPage />} />
              <Route path="/khan-cap" element={<EmergencyPage />} />
              <Route path="/review" element={<ReviewPage />} />
              <Route path="/auth" element={<AuthPage />} />
              <Route path="*" element={<HomePage />} />
            </Routes>
          </main>
          <Footer />
        </div>
      </HashRouter>
    </AppStateProvider>
  );
}

export default App;
