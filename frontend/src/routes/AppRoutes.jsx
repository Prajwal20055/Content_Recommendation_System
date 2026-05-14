// ============================================
// AppRoutes – Route configuration
// ============================================
import { Routes, Route, Navigate } from 'react-router-dom';
import useAuth from '../hooks/useAuth';

// Layouts
import MainLayout from '../layouts/MainLayout';
import AuthLayout from '../layouts/AuthLayout';

// Pages
import Login          from '../pages/Login';
import Register       from '../pages/Register';
import Dashboard      from '../pages/Dashboard';
import Recommendations from '../pages/Recommendations';
import Quiz           from '../pages/Quiz';
import Profile        from '../pages/Profile';
import NotFound       from '../pages/NotFound';

import { ROUTES } from '../utils/constants';
import Loader from '../components/common/Loader';

// ---- Protected Route ----
const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();
  if (loading) return <Loader fullPage />;
  if (!isAuthenticated) return <Navigate to={ROUTES.LOGIN} replace />;
  return children;
};

// ---- Guest Route (redirect if already logged in) ----
const GuestRoute = ({ children }) => {
  const { isAuthenticated } = useAuth();
  if (isAuthenticated) return <Navigate to={ROUTES.DASHBOARD} replace />;
  return children;
};

const AppRoutes = () => {
  return (
    <Routes>
      {/* Public – redirect to login by default */}
      <Route path={ROUTES.HOME} element={<Navigate to={ROUTES.LOGIN} replace />} />

      {/* Auth Routes */}
      <Route element={<AuthLayout />}>
        <Route
          path={ROUTES.LOGIN}
          element={<GuestRoute><Login /></GuestRoute>}
        />
        <Route
          path={ROUTES.REGISTER}
          element={<GuestRoute><Register /></GuestRoute>}
        />
      </Route>

      {/* Protected App Routes */}
      <Route element={<ProtectedRoute><MainLayout /></ProtectedRoute>}>
        <Route path={ROUTES.DASHBOARD}       element={<Dashboard />} />
        <Route path={ROUTES.RECOMMENDATIONS} element={<Recommendations />} />
        <Route path={ROUTES.QUIZ}            element={<Quiz />} />
        <Route path="/quiz/:id"              element={<Quiz />} />
        <Route path="/quiz/course/:category" element={<Quiz />} />
        <Route path="/recommendations/course/:category" element={<Recommendations />} />
        <Route path={ROUTES.PROFILE}         element={<Profile />} />
      </Route>

      {/* 404 */}
      <Route path={ROUTES.NOT_FOUND} element={<NotFound />} />
    </Routes>
  );
};

export default AppRoutes;
