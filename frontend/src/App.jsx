import { Navigate, Route, Routes, useLocation, useParams } from 'react-router-dom';
import { useAuth } from './context/AuthContext.jsx';
import PortalLayout from './layouts/PortalLayout.jsx';
import LoginPage from './pages/LoginPage.jsx';
import HomePage from './pages/HomePage.jsx';
import GalleryPage from './pages/GalleryPage.jsx';
import AdminPage from './pages/admin/AdminPage.jsx';

function RequireStudent({ children }) {
  const { student } = useAuth();
  const location = useLocation();
  if (!student) return <Navigate to="/" replace state={{ from: location }} />;
  return children;
}

function PublicOnly({ children }) {
  const { student } = useAuth();
  if (student) return <Navigate to="/home" replace />;
  return children;
}

function GalleryRoute() {
  const { mode } = useParams();
  if (mode !== 'images' && mode !== 'videos') return <Navigate to="/home" replace />;
  // key forces a fresh page (page=1, new data) when switching images <-> videos
  return <GalleryPage key={mode} mode={mode} />;
}

export default function App() {
  return (
    <Routes>
      <Route
        path="/"
        element={
          <PublicOnly>
            <LoginPage />
          </PublicOnly>
        }
      />
      <Route
        element={
          <RequireStudent>
            <PortalLayout />
          </RequireStudent>
        }
      >
        <Route path="/home" element={<HomePage />} />
        <Route path="/gallery/:mode" element={<GalleryRoute />} />
      </Route>

      {/* Hidden admin route - not linked anywhere in the UI */}
      <Route path="/admin" element={<AdminPage />} />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
