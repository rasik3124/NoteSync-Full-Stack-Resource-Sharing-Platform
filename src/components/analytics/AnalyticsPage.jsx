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
    return <div className="p-6">Loading analytics...</div>;
  }

  if (error) {
    return <div className="p-6 text-red-500">{error}</div>;
  }

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-8">

      <h2 className="text-3xl font-bold">Contributor Dashboard</h2>

      {/* Stats Section */}
      <div className="grid md:grid-cols-4 gap-6">
        <StatsCard label="Total Uploads" value={data.total_uploads} />
        <StatsCard label="Approved Uploads" value={data.approved_uploads} />
        <StatsCard label="Total Points" value={data.total_points} />
        <StatsCard label="Average Rating" value={data.average_rating} />
      </div>

      {/* Table Section */}
      <AnalyticsTable uploads={data.recent_uploads} />

    </div>
  );
}
