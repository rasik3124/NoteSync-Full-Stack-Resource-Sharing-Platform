import { Link } from "react-router-dom";

export default function DuplicateAlert({ data }) {
  const resourceId = data.existing_resource_id ?? data.resource_id;

  return (
    <div className="bg-amber-50 border border-amber-200 rounded-2xl p-6 shadow-sm animate-scale-in">
      <h3 className="font-semibold text-lg text-amber-800">Duplicate Detected</h3>
      <p className="text-amber-700 mt-1">This document already exists.</p>
      <p className="text-amber-700 mt-1">
        <strong>Title:</strong> {data.existing_title}
      </p>
      {data.existing_college && (
        <p className="text-amber-700 mt-1">
          <strong>College:</strong> {data.existing_college}
        </p>
        )}

      {resourceId && (
        <Link
          to={`/resource/${resourceId}`}
          className="inline-block mt-4 px-4 py-2 bg-amber-100 hover:bg-amber-200 text-amber-800 font-semibold rounded-lg transition"
        >
          View Existing Resource
        </Link>
      )}
    </div>
  );
}
