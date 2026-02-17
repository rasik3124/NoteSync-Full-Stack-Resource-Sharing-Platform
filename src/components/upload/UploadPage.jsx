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
        setSuccessPoints(response.points_awarded);
      }

    } catch (err) {
      setError("Upload failed. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <UploadForm onSubmit={handleUpload} loading={loading} />

      {duplicateData && (
        <DuplicateAlert data={duplicateData} />
      )}

      {successPoints && (
        <SuccessAlert points={successPoints} />
      )}

      {error && (
        <div className="mt-4 p-4 rounded-xl bg-red-100 text-red-700">
          {error}
        </div>
      )}
    </div>
  );
}
