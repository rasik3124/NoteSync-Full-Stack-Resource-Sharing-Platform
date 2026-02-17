export default function DuplicateAlert({ data }) {
  return (
    <div className="mt-6 p-4 rounded-xl bg-yellow-100 text-yellow-800 border">
      <h3 className="font-semibold text-lg">Duplicate Detected</h3>
      <p>This document already exists.</p>
      <p><strong>Title:</strong> {data.existing_title}</p>
      <p><strong>Uploaded On:</strong> {data.created_at}</p>

      <div className="mt-3 flex gap-3">
        <a
          href={`/resources/${data.resource_id}`}
          className="px-4 py-2 rounded-xl bg-yellow-400 text-black"
        >
          View Existing
        </a>
      </div>
    </div>
  );
}
