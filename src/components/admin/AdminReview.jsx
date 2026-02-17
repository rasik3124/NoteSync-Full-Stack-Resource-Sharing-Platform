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
      setReviews(data);
    } catch (err) {
      setError("Failed to load review requests.");
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (id) => {
    await api.approveReview(id);
    fetchReviews();
  };

  const handleReject = async (id) => {
    await api.rejectReview(id);
    fetchReviews();
  };

  if (loading) {
    return <div className="p-6">Loading review requests...</div>;
  }

  if (error) {
    return <div className="p-6 text-red-500">{error}</div>;
  }

  return (
    <div className="max-w-5xl mx-auto p-6 space-y-6">

      <h2 className="text-3xl font-bold">Admin Review Panel</h2>

      {reviews.length === 0 && (
        <div className="p-4 bg-green-100 text-green-700 rounded-xl">
          No pending review requests.
        </div>
      )}

      {reviews.map((item) => (
        <div
          key={item.id}
          className="bg-white dark:bg-gray-900 border dark:border-gray-800 shadow-sm rounded-xl p-6 space-y-3"
        >
          <div className="flex justify-between items-center">
            <h3 className="text-xl font-semibold">
              {item.resource_title}
            </h3>

            <span className="px-3 py-1 text-sm rounded-xl bg-yellow-100 text-yellow-800">
              {item.status}
            </span>
          </div>

          <p><strong>User:</strong> {item.user_name}</p>
          <p><strong>Reason:</strong> {item.reason}</p>

          <div className="flex gap-4 pt-2">
            <button
              onClick={() => handleApprove(item.id)}
              className="px-4 py-2 rounded-xl bg-green-500 text-white hover:opacity-80 transition"
            >
              Approve
            </button>

            <button
              onClick={() => handleReject(item.id)}
              className="px-4 py-2 rounded-xl bg-red-500 text-white hover:opacity-80 transition"
            >
              Reject
            </button>
          </div>
        </div>
      ))}

    </div>
  );
}
