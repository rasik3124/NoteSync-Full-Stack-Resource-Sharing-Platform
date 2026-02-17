import { useEffect, useState } from "react";
import api from "../../services/api";

export default function AdminReview() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchReviews();
  }, []);

  const fetchReviews = async () => {
    try {
      const data = await api.getAdminReviews();
      setReviews(Array.isArray(data) ? data : []);
    } catch (err) {
      setError("Failed to load review requests.");
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (requestId) => {
    try {
      await api.approveReview(requestId);
      fetchReviews();
    } catch (err) {
      setError(err.response?.data?.error || "Failed to approve");
    }
  };

  const handleReject = async (requestId) => {
    try {
      await api.rejectReview(requestId);
      fetchReviews();
    } catch (err) {
      setError(err.response?.data?.error || "Failed to reject");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
        <p className="text-gray-600 animate-pulse-soft">Loading review requests...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
        <div className="bg-white rounded-2xl shadow-xl p-8">
          <p className="text-red-600">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full px-4 sm:px-6 lg:px-8 py-8 bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      <div className="max-w-3xl mx-auto animate-fade-in">
        <div className="mb-8">
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-2">
            Admin Review Panel
          </h1>
          <p className="text-gray-600">
            Review and approve resource submission requests
          </p>
        </div>

        {reviews.length === 0 && (
          <div className="bg-green-50 border border-green-200 rounded-2xl p-6 animate-fade-in-up">
            <p className="text-green-800 font-medium">No pending review requests.</p>
          </div>
        )}

        <div className="space-y-4 animate-stagger">
          {reviews.map((item) => (
            <div
              key={item.request_id ?? item.id}
              className="bg-white rounded-2xl shadow-xl p-6 border border-gray-100 hover:shadow-lg transition"
            >
              <div className="flex flex-wrap justify-between items-start gap-4 mb-4">
                <h3 className="text-xl font-semibold text-gray-900">
                  {item.resource_title}
                </h3>
                <span className="px-3 py-1 text-sm rounded-lg bg-amber-100 text-amber-800 font-medium">
                  {item.status}
                </span>
              </div>

              {item.college && (
                <p className="text-gray-600 mb-2">
                  <strong>College:</strong> {item.college}
                </p>
              )}

              <div className="flex gap-4 pt-4">
                <button
                  onClick={() => handleApprove(item.request_id ?? item.id)}
                  className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg transition hover:scale-[1.02] active:scale-[0.98]"
                >
                  Approve
                </button>
                <button
                  onClick={() => handleReject(item.request_id ?? item.id)}
                  className="px-6 py-2.5 bg-gray-200 hover:bg-red-100 text-gray-800 hover:text-red-700 font-semibold rounded-lg transition hover:scale-[1.02] active:scale-[0.98]"
                >
                  Reject
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
