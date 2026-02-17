import { useState } from "react";

const inputClass =
  "w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition";
const labelClass = "block text-sm font-medium text-gray-700 mb-1.5";

export default function UploadForm({ onSubmit, loading }) {
  const [form, setForm] = useState({
    title: "",
    subject: "",
    semester: "",
    branch: "",
    year: "",
    resource_type: "",
    description: "",
    tags: "",
    privacy: "public",
  });

  const [file, setFile] = useState(null);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const data = new FormData();
    data.append("title", form.title);
    data.append("subject", form.subject);
    data.append("semester", form.semester);
    data.append("branch", form.branch);
    data.append("year", form.year);
    data.append("resource_type", form.resource_type);
    data.append("description", form.description);
    data.append("tags", form.tags || "");
    data.append("privacy", form.privacy);
    data.append("file", file);

    onSubmit(data);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white rounded-2xl shadow-xl p-8 sm:p-10 border border-gray-100 space-y-6 animate-fade-in-up"
    >
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Upload Resource</h2>
        <p className="text-gray-600 mt-1">Share your study materials with the community</p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div>
          <label className={labelClass}>Title *</label>
          <input
            name="title"
            placeholder="Resource title"
            value={form.title}
            onChange={handleChange}
            required
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass}>Subject *</label>
          <input
            name="subject"
            placeholder="e.g. Mathematics"
            value={form.subject}
            onChange={handleChange}
            required
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass}>Semester *</label>
          <input
            name="semester"
            placeholder="e.g. 3"
            value={form.semester}
            onChange={handleChange}
            required
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass}>Branch *</label>
          <input
            name="branch"
            placeholder="e.g. Computer Science"
            value={form.branch}
            onChange={handleChange}
            required
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass}>Year *</label>
          <input
            name="year"
            placeholder="e.g. 2024"
            value={form.year}
            onChange={handleChange}
            required
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass}>Document Type *</label>
          <input
            name="resource_type"
            placeholder="e.g. Notes, Previous Year"
            value={form.resource_type}
            onChange={handleChange}
            required
            className={inputClass}
          />
        </div>
      </div>

      <div>
        <label className={labelClass}>Description</label>
        <textarea
          name="description"
          placeholder="Brief description of the resource"
          value={form.description}
          onChange={handleChange}
          rows={3}
          className={`${inputClass} resize-none`}
        />
      </div>

      <div>
        <label className={labelClass}>Tags (comma-separated)</label>
        <input
          name="tags"
          placeholder="e.g. algorithms, data-structures"
          value={form.tags}
          onChange={handleChange}
          className={inputClass}
        />
      </div>

      <div>
        <label className={labelClass}>Privacy</label>
        <select
          name="privacy"
          value={form.privacy}
          onChange={handleChange}
          className={inputClass}
        >
          <option value="public">Public</option>
          <option value="private">Private (college only)</option>
        </select>
      </div>

      <div>
        <label className={labelClass}>File *</label>
        <input
          type="file"
          onChange={handleFileChange}
          required
          className="block w-full text-sm text-gray-600 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
        />
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 px-4 rounded-lg transition disabled:opacity-50 hover:scale-[1.01] active:scale-[0.99]"
      >
        {loading ? "Uploading..." : "Upload Resource"}
      </button>
    </form>
  );
}
