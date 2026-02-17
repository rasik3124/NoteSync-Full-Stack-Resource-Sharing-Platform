export default function SuccessAlert({ points }) {
  return (
    <div className="mt-6 p-4 rounded-xl bg-green-100 text-green-800 border">
      <h3 className="font-semibold text-lg">Upload Successful</h3>
      <p>Points awarded: +{points}</p>
    </div>
  );
}
