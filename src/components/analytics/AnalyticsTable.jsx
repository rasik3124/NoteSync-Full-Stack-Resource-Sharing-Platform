export default function AnalyticsTable({ uploads }) {
  return (
    <div className="bg-white dark:bg-gray-900 rounded-xl border dark:border-gray-800 shadow-sm p-6">

      <h3 className="text-xl font-semibold mb-4">Recent Uploads</h3>

      {/* Desktop Table */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b dark:border-gray-800">
              <th className="py-2">Title</th>
              <th>Status</th>
              <th>Rating</th>
              <th>Downloads</th>
            </tr>
          </thead>
          <tbody>
            {uploads.map((item) => (
              <tr key={item.id} className="border-b dark:border-gray-800">
                <td className="py-2">{item.title}</td>
                <td>{item.status}</td>
                <td>{item.rating_avg}</td>
                <td>{item.downloads}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile Cards */}
      <div className="md:hidden space-y-4">
        {uploads.map((item) => (
          <div
            key={item.id}
            className="p-4 border rounded-xl dark:border-gray-800"
          >
            <p className="font-semibold">{item.title}</p>
            <p>Status: {item.status}</p>
            <p>Rating: {item.rating_avg}</p>
            <p>Downloads: {item.downloads}</p>
          </div>
        ))}
      </div>

    </div>
  );
}
