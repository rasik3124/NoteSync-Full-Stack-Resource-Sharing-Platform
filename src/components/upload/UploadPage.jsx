import { useState } from "react";
import UploadForm from "./UploadForm";
import DuplicateAlert from "./DuplicateAlert";
import SuccessAlert from "./SuccessAlert";
import api from "../../services/api";

export default function UploadPage() {
  const [loading, setLoading] = useState(false);
  const [duplicateData, setDuplicateData] = useState(null);
  const [successPoints, setSuccessPoints] = useState(null);
  const [error, setError] = useState(null);

  const handleUpload = async (formData) => {
    try {
      setLoading(true);
      setDuplicateData(null);
      setSuccessPoints(null);
      setError(null);

      const response = await api.uploadResource(formData);

      if (response.status === "duplicate") {
        setDuplicateData(response);
      } else {
        setSuccessPoints(response.points_awarded ?? 10);
      }
    } catch (err) {
      setError(err.response?.data?.error || "Upload failed. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full px-4 sm:px-6 lg:px-8 py-8 bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      <div className="max-w-2xl mx-auto animate-fade-in">
        <div className="mb-8">
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-2">
            Upload Resource
          </h1>
          <p className="text-gray-600">
            Share your notes and study materials with the NoteSync community
          </p>
        </div>

        <div className="space-y-6">
          <UploadForm onSubmit={handleUpload} loading={loading} />

          {duplicateData && (
            <div className="animate-fade-in-up">
              <DuplicateAlert data={duplicateData} />
            </div>
          )}

          {successPoints && (
            <div className="animate-fade-in-up">
              <SuccessAlert points={successPoints} />
            </div>
          )}

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-xl p-4 animate-fade-in">
              <p className="text-red-600 text-sm">{error}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
