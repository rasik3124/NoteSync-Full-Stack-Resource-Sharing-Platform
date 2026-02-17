import { Link, useNavigate } from "react-router-dom";

export default function Navbar({ user, onLogout }) {
  const navigate = useNavigate();

  const handleLogout = () => {
    onLogout();
    navigate("/login");
  };

  return (
    <div className="bg-white dark:bg-gray-900 shadow-sm border-b dark:border-gray-800 px-6 py-4 flex justify-between items-center">
      
      {/* Logo → Dashboard */}
      <Link to="/dashboard" className="text-xl font-bold">
        NoteSync
      </Link>

      <div className="flex gap-6 items-center">

        <Link to="/upload" className="hover:text-blue-500">
          Upload
        </Link>

        <Link to="/analytics" className="hover:text-blue-500">
          Analytics
        </Link>

        {user?.is_admin && (
          <Link to="/admin" className="hover:text-blue-500">
            Admin
          </Link>
        )}

        <button
          onClick={handleLogout}
          className="px-4 py-2 bg-red-500 text-white rounded-xl"
        >
          Logout
        </button>

      </div>
    </div>
  );
}
