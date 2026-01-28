import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";

const StudentLayout = ({ children, title }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const student = JSON.parse(localStorage.getItem("student") || "{}");

  // Check token expiration periodically
  useEffect(() => {
    const checkTokenExpiration = () => {
      const token = localStorage.getItem("studentToken");
      if (!token) {
        handleLogout();
        return;
      }

      try {
        // Decode JWT token to check expiration
        const payload = JSON.parse(atob(token.split(".")[1]));
        const expirationTime = payload.exp * 1000; // Convert to milliseconds
        const currentTime = Date.now();

        // If token is expired, logout
        if (currentTime > expirationTime) {
          alert("Your session has expired. Please log in again.");
          handleLogout();
        }
      } catch (error) {
        // If token is invalid, logout
        handleLogout();
      }
    };

    // Check immediately
    checkTokenExpiration();

    // Check every minute
    const interval = setInterval(checkTokenExpiration, 60000);

    return () => clearInterval(interval);
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem("studentToken");
    localStorage.removeItem("student");
    navigate("/student/login");
  };

  const menuItems = [
    { name: "Dashboard", path: "/student/dashboard", icon: "🏠" },
    { name: "Applications", path: "/student/applications", icon: "📝" },
    { name: "Profile", path: "/student/profile", icon: "👤" },
    { name: "Documents", path: "/student/documents", icon: "📄" },
    { name: "Payments", path: "/student/payments", icon: "💳" },
    { name: "Courses", path: "/student/courses", icon: "🎓" },
  ];

  return (
    <div className="flex h-screen bg-gray-100">
      {/* Sidebar - Hidden on mobile by default, shown when sidebarOpen is true */}
      <div
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-blue-900 transform transition-transform duration-300 ease-in-out lg:static lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-center h-16 px-4 bg-blue-800">
          <h1 className="text-white text-xl font-bold">MACOHST Student</h1>
        </div>
        <nav className="mt-8">
          <ul className="px-4 space-y-2">
            {menuItems.map((item) => (
              <li key={item.name}>
                <a
                  href={item.path}
                  className={`flex items-center px-4 py-3 text-white hover:bg-blue-700 rounded-lg transition-colors ${
                    location.pathname === item.path ? "bg-blue-700" : ""
                  }`}
                  onClick={() => setSidebarOpen(false)} // Close sidebar on mobile after clicking
                >
                  <span className="mr-3 text-lg">{item.icon}</span>
                  <span>{item.name}</span>
                </a>
              </li>
            ))}
          </ul>
        </nav>

        {/* User Info */}
        <div className="absolute bottom-0 left-0 right-0 p-4 bg-blue-800">
          <div className="flex items-center space-x-3 mb-3">
            <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center">
              <span className="text-white text-sm font-bold">
                {student.firstName?.charAt(0) || "S"}
              </span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-white truncate">
                {student.firstName
                  ? `${student.firstName} ${student.lastName}`
                  : "Student"}
              </p>
              <p className="text-xs text-blue-200 truncate">
                {student.accountType || "Prospective"}
              </p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="w-full px-4 py-2 text-sm text-white bg-blue-700 hover:bg-blue-600 rounded transition-colors"
          >
            Sign Out
          </button>
        </div>
      </div>

      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black bg-opacity-50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        ></div>
      )}

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="bg-white shadow-sm border-b border-gray-200">
          <div className="flex items-center justify-between px-4 py-3 sm:px-6">
            <div className="flex items-center">
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="text-gray-500 hover:text-gray-600 focus:outline-none focus:text-gray-600 lg:hidden"
              >
                <svg
                  className="h-6 w-6"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M4 6h16M4 12h16M4 18h16"
                  />
                </svg>
              </button>
              <h2 className="text-lg sm:text-xl font-semibold text-gray-800 ml-4 lg:ml-0">
                {title || "Student Portal"}
              </h2>
            </div>

            {/* Email verification notice - hidden on mobile, shown on larger screens */}
            {student.isEmailVerified === false && (
              <div className="hidden sm:flex items-center space-x-2 bg-yellow-50 text-yellow-800 px-3 py-1 rounded-lg">
                <svg
                  className="w-4 h-4"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
                    clipRule="evenodd"
                  />
                </svg>
                <span className="text-sm">Please verify your email</span>
              </div>
            )}

            {/* User menu */}
            <div className="flex items-center space-x-3">
              <div className="hidden md:flex flex-col items-end">
                <span className="text-sm font-medium text-gray-700">
                  {student.firstName
                    ? `${student.firstName} ${student.lastName}`
                    : "Student"}
                </span>
                <span className="text-xs text-gray-500">{student.email}</span>
              </div>
              <div className="w-8 h-8 sm:w-10 sm:h-10 bg-blue-600 rounded-full flex items-center justify-center">
                <span className="text-white text-sm font-bold">
                  {student.firstName?.charAt(0) || "S"}
                </span>
              </div>
            </div>
          </div>

          {/* Email verification notice - shown on mobile */}
          {student.isEmailVerified === false && (
            <div className="sm:hidden flex items-center justify-center bg-yellow-50 text-yellow-800 px-4 py-2">
              <svg
                className="w-4 h-4 mr-2"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path
                  fillRule="evenodd"
                  d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
                  clipRule="evenodd"
                />
              </svg>
              <span className="text-sm">Please verify your email</span>
            </div>
          )}
        </header>

        {/* Main content area - No footer here */}
        <main className="flex-1 overflow-y-auto bg-gray-50 p-4 sm:p-6">
          <div className="max-w-7xl mx-auto">{children}</div>
        </main>
      </div>
    </div>
  );
};

export default StudentLayout;
