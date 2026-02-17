export default function AnalyticsTable({ uploads }) {
  const list = Array.isArray(uploads) ? uploads : [];

  return (
    <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden animate-fade-in-up gradient-border-animated">
      <div className="p-6 border-b border-gray-100">
        <h3 className="text-xl font-bold text-gray-900">Recent Uploads</h3>
      </div>

      <div className="hidden md:block overflow-x-auto">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-gray-200 bg-gray-50/50">
              <th className="py-4 px-6 text-sm font-semibold text-gray-700">Title</th>
              <th className="py-4 px-6 text-sm font-semibold text-gray-700">Status</th>
              <th className="py-4 px-6 text-sm font-semibold text-gray-700">Rating</th>
              <th className="py-4 px-6 text-sm font-semibold text-gray-700">Downloads</th>
            </tr>
          </thead>
          <tbody>
            {list.map((item) => (
              <tr
                key={item.id}
                className="border-b border-gray-100 hover:bg-indigo-50/30 transition"
              >
                <td className="py-4 px-6 font-medium text-gray-900">{item.title}</td>
                <td className="py-4 px-6 text-gray-600">{item.status}</td>
                <td className="py-4 px-6 text-gray-600">{item.rating_avg}</td>
                <td className="py-4 px-6 text-gray-600">{item.downloads}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {list.length === 0 && (
          <div className="p-8 text-center text-gray-500">No uploads yet.</div>
        )}
      </div>

      <div className="md:hidden divide-y divide-gray-100">
        {list.map((item) => (
          <div
            key={item.id}
            className="p-4 hover:bg-indigo-50/30 transition"
          >
            <p className="font-semibold text-gray-900">{item.title}</p>
            <p className="text-sm text-gray-600">Status: {item.status}</p>
            <p className="text-sm text-gray-600">Rating: {item.rating_avg}</p>
            <p className="text-sm text-gray-600">Downloads: {item.downloads}</p>
          </div>
        ))}
        {list.length === 0 && (
          <div className="p-8 text-center text-gray-500">No uploads yet.</div>
        )}
      </div>
    </div>
  );
}
