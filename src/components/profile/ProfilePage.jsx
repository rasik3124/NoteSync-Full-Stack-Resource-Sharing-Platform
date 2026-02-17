import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../services/api";

export default function ProfilePage({ user, onUserUpdate }) {
  const [profile, setProfile] = useState(user);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const data = await api.getProfile();
        setProfile(data);
        onUserUpdate?.(data);
      } catch (err) {
        setProfile(user);
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
        <p className="text-gray-600 animate-pulse-soft">Loading profile...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full px-4 sm:px-6 lg:px-8 py-8 bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      <div className="max-w-2xl mx-auto animate-fade-in">
        <div className="bg-white rounded-2xl shadow-xl p-8 sm:p-10 border border-gray-100">
          <div className="flex flex-col sm:flex-row items-center gap-6 mb-8">
            <div className="w-24 h-24 rounded-full bg-indigo-100 flex items-center justify-center overflow-hidden">
              {profile?.profile_pic ? (
                <img
                  src={profile.profile_pic}
                  alt={profile.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="text-3xl font-bold text-indigo-600">
                  {profile?.name?.charAt(0) || "?"}
                </span>
              )}
            </div>
            <div className="text-center sm:text-left">
              <h1 className="text-2xl font-bold text-gray-900">{profile?.name}</h1>
              <p className="text-gray-600">{profile?.email}</p>
              <p className="text-sm text-gray-500 mt-1">{profile?.college}</p>
            </div>
          </div>

          <div className="grid gap-4">
            <div className="flex justify-between py-3 border-b border-gray-100">
              <span className="text-gray-600">Branch</span>
              <span className="font-medium">{profile?.branch || "—"}</span>
            </div>
            <div className="flex justify-between py-3 border-b border-gray-100">
              <span className="text-gray-600">Semester</span>
              <span className="font-medium">{profile?.semester || "—"}</span>
            </div>
            <div className="flex justify-between py-3 border-b border-gray-100">
              <span className="text-gray-600">Points</span>
              <span className="font-medium text-indigo-600">{profile?.points ?? 0}</span>
            </div>
            <div className="flex justify-between py-3">
              <span className="text-gray-600">Avg Rating</span>
              <span className="font-medium text-indigo-600">
                {Number(profile?.average_rating ?? 0).toFixed(1)} ⭐
              </span>
            </div>
          </div>

          <Link
            to="/profile/settings"
            className="mt-8 inline-block px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg transition"
          >
            Edit Profile
          </Link>
        </div>
      </div>
    </div>
  );
}
