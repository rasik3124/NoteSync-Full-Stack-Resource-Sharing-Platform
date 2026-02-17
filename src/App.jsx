import { Routes, Route, Navigate } from "react-router-dom";

import Navbar from "./components/shared/Navbar";
import Login from "./components/auth/Login";
import Register from "./components/auth/Register";
import UploadPage from "./components/upload/UploadPage";
import AnalyticsPage from "./components/analytics/AnalyticsPage";
import AdminReview from "./components/admin/AdminReview";
import Dashboard from "./components/dashboard/Dashboard";

function App() {
  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-950">
      
      {/* Always show navbar for now */}
      <Navbar />

      <div className="p-6">
        <Routes>
          {/* Public Pages */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Main Pages */}
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/upload" element={<UploadPage />} />
          <Route path="/analytics" element={<AnalyticsPage />} />
          <Route path="/admin" element={<AdminReview />} />

          {/* Default Route */}
          <Route path="*" element={<Navigate to="/dashboard" />} />
        </Routes>
      </div>

    </div>
  );
}

export default App;
