import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import ResourceCard from "../resource/ResourceCard";
import api from "../../services/api";

const Dashboard = ({ user }) => {
  const [uploads, setUploads] = useState([]);
  const [stats, setStats] = useState({
    totalUploads: 0,
    totalDownloads: 0,
    avgRating: 0,
    totalReviews: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchUploads = async () => {
    if (!user?.id) return;
    try {
      setLoading(true);
      const allResources = await api.getAll({});
      const myUploads = (Array.isArray(allResources) ? allResources : []).filter(
        (r) => r.uploader_id === user.id
      );

      const totalUploads = myUploads.length;
      const totalDownloads = myUploads.reduce((sum, r) => sum + (r.downloads || 0), 0);
      const totalReviews = myUploads.reduce((sum, r) => sum + (r.rating_count || 0), 0);
      const avgRating =
        myUploads.length > 0
          ? myUploads.reduce((sum, r) => sum + (r.rating_avg || 0), 0) / myUploads.length
          : 0;

      setUploads(myUploads);
      setStats({ totalUploads, totalDownloads, avgRating, totalReviews });
    } catch (err) {
      console.error(err);
      setError("Failed to load uploads.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUploads();
  }, [user?.id]);

  return (
    <div className="min-h-screen w-full px-4 sm:px-6 lg:px-8 py-8 bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      <div className="max-w-6xl mx-auto animate-fade-in">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-2">
            Welcome back{user?.name ? `, ${user.name}` : ""}
          </h1>
          <p className="text-gray-600">
            Manage your uploads and track your NoteSync activity
          </p>
        </div>

        {loading && (
          <div className="flex justify-center py-16">
            <p className="text-gray-600">Loading dashboard...</p>
          </div>
        )}

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
            <p className="text-red-600 text-sm">{error}</p>
          </div>
        )}

        {!loading && !error && (
          <>
            {/* Quick Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8 animate-stagger">
              <div className="bg-white rounded-2xl shadow-xl p-6 border border-gray-100 gradient-border-animated transition hover:shadow-2xl hover:scale-[1.02]">
                <p className="text-sm font-medium text-gray-600 mb-1">Uploads</p>
                <p className="text-2xl font-bold text-indigo-600">{stats.totalUploads}</p>
              </div>
              <div className="bg-white rounded-2xl shadow-xl p-6 border border-gray-100 gradient-border-animated transition hover:shadow-2xl hover:scale-[1.02]">
                <p className="text-sm font-medium text-gray-600 mb-1">Downloads</p>
                <p className="text-2xl font-bold text-indigo-600">{stats.totalDownloads}</p>
              </div>
              <div className="bg-white rounded-2xl shadow-xl p-6 border border-gray-100 gradient-border-animated transition hover:shadow-2xl hover:scale-[1.02]">
                <p className="text-sm font-medium text-gray-600 mb-1">Avg Rating</p>
                <p className="text-2xl font-bold text-indigo-600">
                  {stats.avgRating.toFixed(1)}
                </p>
              </div>
              <div className="bg-white rounded-2xl shadow-xl p-6 border border-gray-100 gradient-border-animated transition hover:shadow-2xl hover:scale-[1.02]">
                <p className="text-sm font-medium text-gray-600 mb-1">Reviews</p>
                <p className="text-2xl font-bold text-indigo-600">{stats.totalReviews}</p>
              </div>
            </div>

            {/* My Uploads */}
            <div className="bg-white rounded-2xl shadow-xl p-8 sm:p-10 border border-gray-100 mb-8">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
                <h2 className="text-xl font-bold text-gray-900">My Uploads</h2>
                <Link
                  to="/upload"
                  className="inline-flex items-center justify-center px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg transition"
                >
                  Upload New
                </Link>
              </div>

              {uploads.length === 0 ? (
                <div className="text-center py-12 text-gray-600">
                  <p className="mb-4">You haven't uploaded any resources yet.</p>
                  <Link
                    to="/upload"
                    className="text-indigo-600 hover:text-indigo-500 font-semibold"
                  >
                    Upload your first resource
                  </Link>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {uploads.map((r) => (
                    <ResourceCard key={r.id} resource={r} />
                  ))}
                </div>
              )}
            </div>

            {/* Recent Activity */}
            {uploads.length > 0 && (
              <div className="bg-white rounded-2xl shadow-xl p-8 sm:p-10 border border-gray-100">
                <h2 className="text-xl font-bold text-gray-900 mb-6">Recent Activity</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {uploads.slice(0, 6).map((r) => (
                    <ResourceCard key={`recent-${r.id}`} resource={r} />
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
