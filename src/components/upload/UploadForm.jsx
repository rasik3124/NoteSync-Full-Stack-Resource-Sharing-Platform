import { useState } from "react";

export default function UploadForm({ onSubmit, loading }) {
  const [form, setForm] = useState({
    title: "",
    subject: "",
    semester: "",
    university: "",
    year: "",
    doc_type: "",
    description: "",
    privacy: "public"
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
    Object.keys(form).forEach(key => {
      data.append(key, form[key]);
    });

    data.append("file", file);

    onSubmit(data);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white dark:bg-gray-900 rounded-xl p-6 shadow-sm border dark:border-gray-800 space-y-4"
    >
      <h2 className="text-2xl font-bold">Upload Resource</h2>

      <div className="grid md:grid-cols-2 gap-4">
        <input name="title" placeholder="Title" onChange={handleChange} required className="input" />
        <input name="subject" placeholder="Subject" onChange={handleChange} required className="input" />
        <input name="semester" placeholder="Semester" onChange={handleChange} required className="input" />
        <input name="university" placeholder="University" onChange={handleChange} required className="input" />
        <input name="year" placeholder="Year" onChange={handleChange} required className="input" />
        <input name="doc_type" placeholder="Document Type" onChange={handleChange} required className="input" />
      </div>

      <textarea
        name="description"
        placeholder="Description"
        onChange={handleChange}
        className="w-full p-3 rounded-xl border dark:bg-gray-800"
      />

      <select
        name="privacy"
        onChange={handleChange}
        className="w-full p-3 rounded-xl border dark:bg-gray-800"
      >
        <option value="public">Public</option>
        <option value="private">Private</option>
      </select>

      <input type="file" onChange={handleFileChange} required />

      <button
        type="submit"
        disabled={loading}
        className="w-full bg-cyan-500 hover:opacity-80 text-white px-4 py-2 rounded-xl transition"
      >
        {loading ? "Uploading..." : "Upload"}
      </button>
    </form>
  );
}
