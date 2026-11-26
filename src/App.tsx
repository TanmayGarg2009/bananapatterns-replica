import { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useParams } from 'react-router-dom';
import { AppProvider, useApp } from './context/AppContext';
import { Layout } from './components/Layout';
import { AuthModal } from './components/AuthModal';
import { StockDrawer } from './components/StockDrawer';
import { HomePage } from './pages/HomePage';
import { BriefPage } from './pages/BriefPage';
import { ScreensPage } from './pages/ScreensPage';
import { BacktestPage } from './pages/BacktestPage';
import {
  IndicesPage,
  IndustryPage,
  MarketBreadthPage,
  MarketComparePage,
  MarketRotationPage,
  MarketSectorsPage,
} from './pages/MarketPages';
import { ScreenLibraryPage, WatchlistPage } from './pages/WatchlistAndLibraryPages';
import { HowItWorksPage, IdeasPage, LegalInfoPage, PricingPage, ResourcesPage } from './pages/LearnAndInfoPages';

function StockRouteBridge() {
  const { slug } = useParams();
  const { openStockDrawer } = useApp();

  useEffect(() => {
    if (slug) openStockDrawer(slug);
  }, [slug, openStockDrawer]);

  return <ScreensPage />;
}

export function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Layout>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/brief" element={<BriefPage />} />
            <Route path="/screens" element={<ScreensPage />} />
            <Route path="/screens/library" element={<ScreenLibraryPage />} />
            <Route path="/backtest" element={<BacktestPage />} />
            <Route path="/watchlist" element={<WatchlistPage />} />
            <Route path="/market/breadth" element={<MarketBreadthPage />} />
            <Route path="/market/rotation" element={<MarketRotationPage />} />
            <Route path="/market/sectors" element={<MarketSectorsPage />} />
            <Route path="/market/compare" element={<MarketComparePage />} />
            <Route path="/industry" element={<Navigate to="/industry/telecom-equipment-accessories" replace />} />
            <Route path="/industry/:slug" element={<IndustryPage />} />
            <Route path="/indices" element={<IndicesPage />} />
            <Route path="/stock/:slug" element={<StockRouteBridge />} />
            <Route path="/how-it-works" element={<HowItWorksPage />} />
            <Route path="/ideas" element={<IdeasPage />} />
            <Route path="/resources" element={<ResourcesPage />} />
            <Route path="/pricing" element={<PricingPage />} />
            <Route path="/about" element={<LegalInfoPage page="about" />} />
            <Route path="/terms" element={<LegalInfoPage page="terms" />} />
            <Route path="/privacy" element={<LegalInfoPage page="privacy" />} />
            <Route path="/refund-policy" element={<LegalInfoPage page="refund" />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Layout>
        <StockDrawer />
        <AuthModal />
      </BrowserRouter>
    </AppProvider>
  );
}

export default App;
