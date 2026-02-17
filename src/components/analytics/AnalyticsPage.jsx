import { useEffect, useState } from "react";
import StatsCard from "./StatsCard";
import AnalyticsTable from "./AnalyticsTable";
import api from "../../services/api";

export default function AnalyticsPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const response = await api.getUserAnalytics();
        setData(response);
      } catch (err) {
        setError("Failed to load analytics");
      } finally {
        setLoading(false);
      }
    };

    fetchAnalytics();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
        <p className="text-gray-600 animate-pulse-soft">Loading analytics...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
        <div className="bg-white rounded-2xl shadow-xl p-8">
          <p className="text-red-600">{error}</p>
        </div>
      </div>
    );
  }

  const stats = [
    { label: "Total Uploads", value: data?.total_uploads ?? 0 },
    { label: "Total Downloads", value: data?.total_downloads ?? 0 },
    { label: "Points", value: data?.points ?? 0 },
    { label: "Average Rating", value: data?.average_rating ?? 0 },
  ];

  return (
    <div className="min-h-screen w-full px-4 sm:px-6 lg:px-8 py-8 bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      <div className="max-w-6xl mx-auto animate-fade-in">
        <div className="mb-8">
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-2">
            Contributor Dashboard
          </h1>
          <p className="text-gray-600">
            Track your uploads, downloads, and engagement
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8 animate-stagger">
          {stats.map((s) => (
            <StatsCard key={s.label} label={s.label} value={s.value} />
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="animate-fade-in-up">
            <AnalyticsTable uploads={data?.recent_uploads ?? []} />
          </div>

          <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden animate-fade-in-up gradient-border-animated">
            <div className="p-6 border-b border-gray-100">
              <h3 className="text-xl font-bold text-gray-900">Downloads Report</h3>
              <p className="text-sm text-gray-600 mt-1">
                Top resources by downloads
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-gray-200 bg-gray-50/50">
                    <th className="py-4 px-6 text-sm font-semibold text-gray-700">Title</th>
                    <th className="py-4 px-6 text-sm font-semibold text-gray-700">Downloads</th>
                    <th className="py-4 px-6 text-sm font-semibold text-gray-700">Rating</th>
                  </tr>
                </thead>
                <tbody>
                  {(Array.isArray(data?.downloads_report) ? data.downloads_report : []).map((r) => (
                    <tr
                      key={r.id}
                      className="border-b border-gray-100 hover:bg-indigo-50/30 transition"
                    >
                      <td className="py-4 px-6 font-medium text-gray-900">{r.title}</td>
                      <td className="py-4 px-6 text-gray-600">{r.downloads}</td>
                      <td className="py-4 px-6 text-gray-600">{Number(r.rating_avg ?? 0).toFixed(1)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {(!data?.downloads_report || data.downloads_report.length === 0) && (
                <div className="p-8 text-center text-gray-500">No data yet.</div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
