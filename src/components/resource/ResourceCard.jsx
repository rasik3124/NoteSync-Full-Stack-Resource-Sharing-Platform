import React from "react";
import { useNavigate } from "react-router-dom";
import DocumentPreview from "./DocumentPreview";

const ResourceCard = ({ resource }) => {
  const navigate = useNavigate();

  const handleClick = () => {
    navigate(`/resource/${resource.id}`);
  };

  const ratingAvg = resource.rating_avg ?? 0;
  const ratingCount = resource.rating_count ?? 0;
  const downloads = resource.downloads ?? 0;

  return (
    <DocumentPreview resource={resource}>
    <div
      className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm hover:shadow-xl hover:border-indigo-200 hover:scale-[1.02] cursor-pointer transition-all duration-200 focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
      onClick={handleClick}
      onKeyDown={(e) => e.key === "Enter" && handleClick()}
      role="button"
      tabIndex={0}
    >
      <h3 className="font-bold text-lg text-gray-900 mb-2">{resource.title}</h3>
      <p className="text-sm text-gray-600 mb-1">
        {resource.subject} | {resource.semester} | {resource.branch}
      </p>
      <p className="text-sm text-gray-500 mb-2">
        {resource.resource_type} | {resource.year}
      </p>
      <p className="text-sm text-gray-600 mb-2">
        Downloads: {downloads} • Rating: {Number(ratingAvg).toFixed(1)} ({ratingCount})
      </p>

      {resource.privacy === "public" ? (
        <span className="inline-block bg-indigo-50 text-indigo-700 text-xs font-medium px-2 py-1 rounded-lg">
          Public
        </span>
      ) : (
        <span className="inline-block bg-amber-50 text-amber-800 text-xs font-medium px-2 py-1 rounded-lg">
          Private – {resource.college}
        </span>
      )}
    </div>
    </DocumentPreview>
  );
};

export default ResourceCard;
