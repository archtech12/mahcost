import { useState, useEffect } from "react";
import { applicationsAPI, authAPI } from "../../utils/api"; // Fixed import path
import { useNavigate } from "react-router-dom";
import AdminLayout from "../../components/AdminLayout"; // Also fixed this import

const AdminDashboard = () => {
  const [applications, setApplications] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const [stats, setStats] = useState({
    totalApplications: 0,
    pendingApplications: 0,
    acceptedApplications: 0,
    rejectedApplications: 0,
  });

  useEffect(() => {
    const verifyAuth = async () => {
      try {
        await authAPI.verify();
        fetchApplications();
        fetchStats();
      } catch (err) {
        navigate("/admin/login");
      }
    };

    verifyAuth();
  }, [navigate]);

  const fetchApplications = async () => {
    try {
      const response = await applicationsAPI.getAll();
      setApplications(response.data);
    } catch (err) {
      setError("Failed to fetch applications");
    } finally {
      setIsLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      // This should be implemented in your API
      const totalApplications = applications.length;
      const pendingApplications = applications.filter(
        (app) => app.status === "pending"
      ).length;
      const acceptedApplications = applications.filter(
        (app) => app.status === "accepted"
      ).length;
      const rejectedApplications = applications.filter(
        (app) => app.status === "rejected"
      ).length;

      setStats({
        totalApplications,
        pendingApplications,
        acceptedApplications,
        rejectedApplications,
      });
    } catch (err) {
      console.error("Failed to fetch stats:", err);
    }
  };

  const handleStatusChange = async (id, newStatus) => {
    try {
      await applicationsAPI.updateStatus(id, newStatus);
      fetchApplications(); // Refresh the list
      fetchStats(); // Refresh stats too
    } catch (err) {
      setError("Failed to update application status");
    }
  };

  const StatCard = ({ title, value, icon, color }) => (
    <div className="bg-white rounded-xl shadow-md p-6">
      <div className="flex items-center">
        <div className={`p-3 rounded-full ${color} bg-opacity-10`}>
          <span className={`text-2xl ${color}`}>{icon}</span>
        </div>
        <div className="ml-4">
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <p className="text-2xl font-bold text-gray-900">{value}</p>
        </div>
      </div>
    </div>
  );

  if (isLoading) {
    return (
      <AdminLayout title="Dashboard">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout title="Dashboard">
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard
          title="Total Applications"
          value={stats.totalApplications}
          icon="📋"
          color="text-blue-500"
        />
        <StatCard
          title="Pending Applications"
          value={stats.pendingApplications}
          icon="⏳"
          color="text-yellow-500"
        />
        <StatCard
          title="Accepted Applications"
          value={stats.acceptedApplications}
          icon="✅"
          color="text-green-500"
        />
        <StatCard
          title="Rejected Applications"
          value={stats.rejectedApplications}
          icon="❌"
          color="text-red-500"
        />
      </div>

      {/* Recent Applications */}
      <div className="bg-white rounded-xl shadow-md overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-medium text-gray-900">
            Recent Applications
          </h2>
          <p className="mt-1 text-sm text-gray-600">
            The 5 most recently submitted applications
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Applicant
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Program
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {applications.slice(0, 5).map((application) => (
                <tr key={application._id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="flex-shrink-0 h-10 w-10 bg-primary-100 rounded-full flex items-center justify-center">
                        <span className="text-primary-800 font-medium">
                          {application.surname.charAt(0)}
                          {application.otherNames.charAt(0)}
                        </span>
                      </div>
                      <div className="ml-4">
                        <div className="text-sm font-medium text-gray-900">
                          {application.surname} {application.otherNames}
                        </div>
                        <div className="text-sm text-gray-500">
                          {application.stateOfOrigin} State
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">
                      {application.programChoices[0]}
                    </div>
                    {application.programChoices.length > 1 && (
                      <div className="text-sm text-gray-500">
                        +{application.programChoices.length - 1} more
                      </div>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {new Date(application.applicationDate).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span
                      className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full
                      ${
                        application.status === "accepted"
                          ? "bg-green-100 text-green-800"
                          : application.status === "rejected"
                          ? "bg-red-100 text-red-800"
                          : application.status === "under-review"
                          ? "bg-yellow-100 text-yellow-800"
                          : "bg-gray-100 text-gray-800"
                      }`}
                    >
                      {application.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <select
                      value={application.status}
                      onChange={(e) =>
                        handleStatusChange(application._id, e.target.value)
                      }
                      className="text-sm border-gray-300 rounded focus:ring-primary-500 focus:border-primary-500"
                    >
                      <option value="pending">Pending</option>
                      <option value="under-review">Under Review</option>
                      <option value="accepted">Accepted</option>
                      <option value="rejected">Rejected</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {applications.length === 0 && (
          <div className="px-6 py-12 text-center">
            <p className="text-gray-500">No applications found</p>
          </div>
        )}

        <div className="px-6 py-4 bg-gray-50 border-t border-gray-200">
          <a
            href="/admin/applications"
            className="text-primary-600 hover:text-primary-700 font-medium"
            onClick={(e) => {
              e.preventDefault();
              navigate("/admin/applications");
            }}
          >
            View all applications →
          </a>
        </div>
      </div>
    </AdminLayout>
  );
};

export default AdminDashboard;
