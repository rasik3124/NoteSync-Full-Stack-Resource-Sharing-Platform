import { useEffect, useState } from "react";
import { Routes, Route, Navigate, useNavigate } from "react-router-dom";

import Navbar from "./components/shared/Navbar";
import Login from "./components/auth/Login";
import Register from "./components/auth/Register";
import OAuthSuccess from "./components/auth/OAuthSuccess";
import UploadPage from "./components/upload/UploadPage";
import AnalyticsPage from "./components/analytics/AnalyticsPage";
import AdminReview from "./components/admin/AdminReview";
import Dashboard from "./components/dashboard/Dashboard";
import ProfilePage from "./components/profile/ProfilePage";
import SettingsPage from "./components/profile/SettingsPage";
import SearchPage from "./components/search/SearchPage";
import ResourceDetail from "./components/resource/ResourceDetail";
import ProtectedRoute from "./components/shared/ProtectedRoute";

import api from "./services/api";

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  // -----------------------------
  // CHECK AUTH + OAUTH TOKEN
  // -----------------------------
  useEffect(() => {
    const checkAuth = async () => {
      const urlParams = new URLSearchParams(window.location.search);
      const tokenFromUrl = urlParams.get("token");

      // OAuth callback token support
      if (tokenFromUrl) {
        localStorage.setItem("token", tokenFromUrl);
      }

      const token = localStorage.getItem("token");

      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const profile = await api.getProfile();
        setUser(profile);
        if (tokenFromUrl) {
          navigate("/dashboard", { replace: true });
        }
      } catch (err) {
        localStorage.removeItem("token");
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, [navigate]);

  // -----------------------------
  // LOGIN / LOGOUT
  // -----------------------------
  const handleLogin = async (userData) => {
    setUser(userData);
    try {
      const profile = await api.getProfile();
      setUser(profile);
    } catch {
      // Keep userData if profile fetch fails
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    setUser(null);
  };

  // -----------------------------
  // LOADING SCREEN
  // -----------------------------
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
        <p className="text-gray-600 font-medium">Loading...</p>
      </div>
    );
  }

  return (
    <>
      {/* Navbar only if authenticated */}
      {user && <Navbar user={user} onLogout={handleLogout} />}

      <div className="flex-1">
        <Routes>
          {/* ---------------- PUBLIC ROUTES ---------------- */}

          <Route
            path="/login"
            element={
              user ? <Navigate to="/dashboard" /> :
              <Login
                onLogin={handleLogin}
                onSwitchToRegister={() => navigate("/register")}
              />
            }
          />

          <Route
            path="/register"
            element={
              user ? <Navigate to="/dashboard" /> :
              <Register
                onRegister={handleLogin}
                onSwitchToLogin={() => navigate("/login")}
              />
            }
          />

          <Route path="/oauth-success" element={<OAuthSuccess onSuccess={handleLogin} onNavigate={navigate} />} />

          {/* Public browsing */}
          <Route path="/search" element={<SearchPage />} />
          <Route path="/resource/:id" element={<ResourceDetail />} />

          {/* ---------------- PROTECTED ROUTES ---------------- */}

          <Route
            path="/dashboard"
            element={
              <ProtectedRoute user={user}>
                <Dashboard user={user} />
              </ProtectedRoute>
            }
          />

          <Route
            path="/upload"
            element={
              <ProtectedRoute user={user}>
                <UploadPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/analytics"
            element={
              <ProtectedRoute user={user}>
                <AnalyticsPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/profile"
            element={
              <ProtectedRoute user={user}>
                <ProfilePage
                  user={user}
                  onUserUpdate={(data) => setUser(data)}
                />
              </ProtectedRoute>
            }
          />

          <Route
            path="/profile/settings"
            element={
              <ProtectedRoute user={user}>
                <SettingsPage
                  user={user}
                  onUserUpdate={(data) => setUser(data)}
                />
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin"
            element={
              <ProtectedRoute user={user}>
                <AdminReview />
              </ProtectedRoute>
            }
          />

          {/* ---------------- DEFAULT ROUTE ---------------- */}

          <Route
            path="*"
            element={
              <Navigate to={user ? "/dashboard" : "/search"} />
            }
          />
        </Routes>
      </div>
    </>
  );
}

export default App;
