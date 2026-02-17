import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import api from "../../services/api";

const OAuthSuccess = ({ onSuccess, onNavigate }) => {
  const [searchParams] = useSearchParams();
  const [error, setError] = useState(null);

  useEffect(() => {
    const token = searchParams.get("token");

    if (!token) {
      setError("No token received");
      return;
    }

    const completeAuth = async () => {
      try {
        localStorage.setItem("token", token);
        const user = await api.getProfile();
        onSuccess(user);
        onNavigate("/dashboard");
      } catch (err) {
        localStorage.removeItem("token");
        setError("Sign-in failed. Please try again.");
      }
    };

    completeAuth();
  }, [searchParams, onSuccess, onNavigate]);

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
        <div className="bg-white rounded-2xl shadow-xl p-8 text-center animate-scale-in">
          <p className="text-red-600 mb-6">{error}</p>
          <button
            onClick={() => onNavigate("/login")}
            className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg transition"
          >
            Back to login
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      <div className="text-center animate-pulse-soft">
        <p className="text-gray-600 font-medium">Completing sign in...</p>
      </div>
    </div>
  );
};

export default OAuthSuccess;
