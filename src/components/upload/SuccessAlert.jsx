export default function SuccessAlert({ points }) {
  return (
    <div className="bg-green-50 border border-green-200 rounded-2xl p-6 shadow-sm animate-scale-in">
      <h3 className="font-semibold text-lg text-green-800">Upload Successful</h3>
      <p className="text-green-700 mt-1">Points awarded: +{points}</p>
    </div>
  );
}
