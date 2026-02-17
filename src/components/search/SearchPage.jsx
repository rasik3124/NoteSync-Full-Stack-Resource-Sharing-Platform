import React, { useEffect, useState } from "react";
import ResourceCard from "../resource/ResourceCard";
import api from "../../services/api";

const inputClass =
  "w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition";
const selectClass =
  "px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition bg-white";

const SearchPage = () => {
  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    subject: "",
    semester: "",
    branch: "",
    resource_type: "",
    year: "",
    privacy: "",
    search: "",
    sort: "latest",
  });

  const fetchResources = async () => {
    try {
      setLoading(true);
      const data = await api.getAll(filters);
      setResources(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
      setResources([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchResources();
  }, [filters.subject, filters.semester, filters.branch, filters.resource_type, filters.year, filters.privacy, filters.sort]);

  const handleSearch = (e) => {
    e?.preventDefault?.();
    fetchResources();
  };

  return (
    <div className="min-h-screen w-full px-4 sm:px-6 lg:px-8 py-8 bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      <div className="max-w-6xl mx-auto animate-fade-in">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-2">
            Discover Resources
          </h1>
          <p className="text-gray-600">
            Search and browse study materials shared by the community
          </p>
        </div>

        {/* Search & Filters Card */}
        <div className="bg-white rounded-2xl shadow-xl p-6 sm:p-8 mb-8 border border-gray-100 animate-fade-in-up">
          <form onSubmit={handleSearch} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Search by title or tags
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Search..."
                  className={inputClass}
                  value={filters.search}
                  onChange={(e) =>
                    setFilters({ ...filters, search: e.target.value })
                  }
                />
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg transition hover:scale-[1.02] active:scale-[0.98]"
                >
                  Search
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
              <input
                placeholder="Subject"
                className={inputClass}
                value={filters.subject}
                onChange={(e) =>
                  setFilters({ ...filters, subject: e.target.value })
                }
              />
              <input
                placeholder="Semester"
                className={inputClass}
                value={filters.semester}
                onChange={(e) =>
                  setFilters({ ...filters, semester: e.target.value })
                }
              />
              <input
                placeholder="Branch"
                className={inputClass}
                value={filters.branch}
                onChange={(e) =>
                  setFilters({ ...filters, branch: e.target.value })
                }
              />
              <input
                placeholder="Type"
                className={inputClass}
                value={filters.resource_type}
                onChange={(e) =>
                  setFilters({ ...filters, resource_type: e.target.value })
                }
              />
              <select
                className={selectClass}
                value={filters.privacy}
                onChange={(e) =>
                  setFilters({ ...filters, privacy: e.target.value })
                }
              >
                <option value="">All Privacy</option>
                <option value="public">Public</option>
                <option value="private">Private</option>
              </select>
              <select
                className={selectClass}
                value={filters.sort}
                onChange={(e) =>
                  setFilters({ ...filters, sort: e.target.value })
                }
              >
                <option value="latest">Latest</option>
                <option value="rating">Highest Rated</option>
                <option value="popular">Most Popular</option>
              </select>
            </div>
          </form>
        </div>

        {/* Results */}
        {loading ? (
          <div className="flex justify-center py-16">
            <p className="text-gray-600 animate-pulse-soft">Loading resources...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-stagger">
            {resources.map((r) => (
              <ResourceCard key={r.id} resource={r} />
            ))}
          </div>
        )}

        {!loading && resources.length === 0 && (
          <div className="text-center py-16 bg-white rounded-2xl shadow-xl">
            <p className="text-gray-600">No resources found. Try adjusting your filters.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default SearchPage;
