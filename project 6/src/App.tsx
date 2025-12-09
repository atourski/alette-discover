import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './hooks/useAuth';
import { Auth } from './pages/Auth';
import { Deals } from './pages/Deals';
import { NewOpportunity } from './pages/NewOpportunity';
import { OpportunityDetail } from './pages/OpportunityDetail';
import { Export } from './pages/Export';
import { PageLayout } from './components/layout/PageLayout';

function App() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FAF9F7] flex items-center justify-center">
        <div className="text-center">
          <svg
            width="48"
            height="48"
            viewBox="0 0 24 24"
            fill="none"
            className="mx-auto mb-4 animate-pulse"
          >
            <path
              d="M3 21C3 16.5 6 14 12 14C18 14 21 16.5 21 21"
              stroke="#C4745A"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <path
              d="M3 14C3 9.5 6 7 12 7C18 7 21 9.5 21 14"
              stroke="#C4745A"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          </svg>
          <p className="text-[#A8A29E]">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <BrowserRouter>
        <Auth />
      </BrowserRouter>
    );
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/"
          element={
            <PageLayout>
              <Deals userId={user.id} />
            </PageLayout>
          }
        />
        <Route
          path="/new"
          element={<NewOpportunity userId={user.id} />}
        />
        <Route
          path="/opportunity/:id"
          element={<OpportunityDetail userId={user.id} />}
        />
        <Route
          path="/export"
          element={
            <PageLayout>
              <Export />
            </PageLayout>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
