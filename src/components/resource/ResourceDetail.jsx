import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import api from "../../services/api";
import ReviewSection from "./ReviewSection";
import DownloadButton from "./DownloadButton";

const API_BASE = "http://localhost:5000";

const ResourceDetail = () => {
  const { id } = useParams();
  const [resource, setResource] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchResource = async () => {
      try {
        setLoading(true);
        const data = await api.getById(id);
        setResource(data);
      } catch (err) {
        setError(err.response?.data?.error || "Error fetching resource");
      } finally {
        setLoading(false);
      }
    };
    fetchResource();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
        <p className="text-gray-600 animate-pulse-soft">Loading...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
        <div className="bg-white rounded-2xl shadow-xl p-8 text-center">
          <p className="text-red-600 mb-4">{error}</p>
          <Link
            to="/search"
            className="text-indigo-600 hover:text-indigo-500 font-semibold"
          >
            Back to Search
          </Link>
        </div>
      </div>
    );
  }

  if (!resource) return null;

  const pdfUrl = resource.file_path?.endsWith(".pdf")
    ? `${API_BASE}/${resource.file_path}`
    : null;

  return (
    <div className="min-h-screen w-full px-4 sm:px-6 lg:px-8 py-8 bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      <div className="max-w-4xl mx-auto animate-fade-in">
        {/* Back link */}
        <Link
          to="/search"
          className="inline-flex items-center text-indigo-600 hover:text-indigo-500 font-medium mb-6 transition"
        >
          ← Back to Search
        </Link>

        {/* Main Card */}
        <div className="bg-white rounded-2xl shadow-xl p-8 sm:p-10 border border-gray-100 mb-6 animate-fade-in-up">
          <div className="flex flex-wrap gap-2 mb-4">
            {resource.privacy === "public" ? (
              <span className="inline-block bg-indigo-50 text-indigo-700 text-sm font-medium px-3 py-1 rounded-lg">
                Public
              </span>
            ) : (
              <span className="inline-block bg-amber-50 text-amber-800 text-sm font-medium px-3 py-1 rounded-lg">
                Private – {resource.college}
              </span>
            )}
          </div>

          <h1 className="text-3xl font-bold text-gray-900 mb-2">{resource.title}</h1>
          <p className="text-gray-600 mb-1">
            {resource.subject} | {resource.semester} | {resource.branch}
          </p>
          <p className="text-gray-600 mb-2">
            {resource.resource_type} | {resource.year}
          </p>
          <p className="text-sm text-gray-500 mb-4">
            College: {resource.college}
          </p>

          {resource.description && (
            <p className="text-gray-700 mb-6">{resource.description}</p>
          )}

          <div className="flex gap-4 items-center">
            <DownloadButton resource={resource} />
          </div>
        </div>

        {/* PDF Viewer or Download */}
        {pdfUrl ? (
          <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-100 mb-6 animate-fade-in-up" style={{ animationDelay: "0.1s" }}>
            <iframe
              src={pdfUrl}
              className="w-full h-[600px]"
              title="PDF Viewer"
            />
          </div>
        ) : (
          <div className="mb-6" />
        )}

        {/* Reviews */}
        <div className="animate-fade-in-up" style={{ animationDelay: "0.15s" }}>
          <ReviewSection
            resourceId={resource.id}
            reviews={resource.reviews || []}
            ratingAvg={resource.rating_avg || 0}
            onReviewSubmit={async () => {
              const updated = await api.getById(id);
              setResource((prev) => (prev ? { ...prev, ...updated } : updated));
            }}
          />
        </div>
      </div>
    </div>
  );
};

export default ResourceDetail;
