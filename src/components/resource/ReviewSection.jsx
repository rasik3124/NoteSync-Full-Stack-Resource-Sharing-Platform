import React, { useState, useEffect } from "react";
import api from "../../services/api";

const ReviewSection = ({ resourceId, reviews = [], ratingAvg, onReviewSubmit }) => {
  const [userRating, setUserRating] = useState(0);
  const [userComment, setUserComment] = useState("");
  const [avgRating, setAvgRating] = useState(ratingAvg ?? 0);
  useEffect(() => setAvgRating(ratingAvg ?? 0), [ratingAvg]);
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const handleSubmit = async () => {
    if (userRating < 1 || userRating > 5) {
      setErrorMsg("Please select a rating between 1 and 5");
      return;
    }

    try {
      setSubmitting(true);
      setErrorMsg("");
      setSuccessMsg("");
      await api.rate(resourceId, userRating, userComment);

      setSuccessMsg("Review submitted successfully!");
      setUserComment("");
      setUserRating(0);
      onReviewSubmit?.();
    } catch (err) {
      setErrorMsg(err.response?.data?.error || "Failed to submit review");
    } finally {
      setSubmitting(false);
    }
  };

  const displayReviews = reviews;

  return (
    <div className="bg-white rounded-2xl shadow-xl p-8 sm:p-10 border border-gray-100">
      <h2 className="text-xl font-bold text-gray-900 mb-6">
        Reviews
        <span className="ml-2 text-indigo-600 font-normal">
          (Avg: {Number(avgRating).toFixed(1)} ⭐)
        </span>
      </h2>

      {/* Submit Review */}
      <div className="mb-8 p-6 rounded-xl border border-gray-200 bg-gray-50/50">
        <h3 className="font-semibold text-gray-900 mb-4">Your Review</h3>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Rating</label>
            <select
              value={userRating}
              onChange={(e) => setUserRating(Number(e.target.value))}
              className="w-full max-w-[120px] px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition"
            >
              <option value={0}>Select (1-5)</option>
              {[1, 2, 3, 4, 5].map((n) => (
                <option key={n} value={n}>
                  {n} star{n > 1 ? "s" : ""}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Comment</label>
            <textarea
              value={userComment}
              onChange={(e) => setUserComment(e.target.value)}
              placeholder="Write your comment..."
              rows={3}
              className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition resize-none"
            />
          </div>
          {successMsg && (
            <p className="text-green-600 text-sm animate-fade-in">{successMsg}</p>
          )}
          {errorMsg && (
            <p className="text-red-600 text-sm animate-fade-in">{errorMsg}</p>
          )}
          <button
            onClick={handleSubmit}
            disabled={submitting}
            className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg transition disabled:opacity-50 hover:scale-[1.02] active:scale-[0.98]"
          >
            {submitting ? "Submitting..." : "Submit Review"}
          </button>
        </div>
      </div>

      {/* All Reviews */}
      <div className="space-y-4">
        {displayReviews.length === 0 && (
          <p className="text-gray-600">No reviews yet. Be the first to review!</p>
        )}
        {displayReviews.map((r, i) => (
          <div
            key={i}
            className="p-4 rounded-xl border border-gray-200 hover:border-indigo-200 transition"
          >
            <p className="font-medium text-gray-900">
              {r.user_name || "Anonymous"} · {r.rating} ⭐
            </p>
            <p className="text-gray-600 mt-1">{r.comment}</p>
            {r.created_at && (
              <p className="text-xs text-gray-500 mt-2">
                {new Date(r.created_at).toLocaleString()}
              </p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default ReviewSection;
