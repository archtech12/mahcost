import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import AdminLayout from "../../components/AdminLayout";
import { applicationsAPI, authAPI, programsAPI } from "../../utils/api";

const AdminDashboard = () => {
  const [dashboardData, setDashboardData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [timeRange, setTimeRange] = useState("30");
  const [fees, setFees] = useState({ applicationFee: 0, registrationFee: 0 });
  const [lastUpdated, setLastUpdated] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const verifyAuth = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          navigate("/admin/login");
          return;
        }

        await authAPI.verify();
        fetchDashboardData();
      } catch (err) {
        console.error("Auth verification failed:", err);
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/admin/login");
      }
    };

    verifyAuth();
    // Load dynamic fees for subtitles
    (async () => {
      try {
        const res = await fetch(
          `${import.meta.env.VITE_API_URL}/payments/fees`
        );
        const json = await res.json();
        if (json?.status === "success") {
          setFees({
            applicationFee: json.data.applicationFee || 0,
            registrationFee: json.data.registrationFee || 0,
          });
        }
      } catch (e) {
        // non-blocking
      }
    })();
  }, [navigate]);

  // Add auto-refresh effect
  useEffect(() => {
    // Set up interval to refresh data every 30 seconds
    const intervalId = setInterval(() => {
      fetchDashboardData();
    }, 30000); // 30 seconds

    // Clean up interval on component unmount
    return () => clearInterval(intervalId);
  }, []);

  const fetchDashboardData = async () => {
    try {
      const response = await applicationsAPI.getDashboardData();
      setDashboardData(response.data.data);
      setLastUpdated(new Date());
      setError(""); // Clear any previous errors
    } catch (err) {
      setError("Failed to fetch dashboard data");
      console.error("Dashboard error:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const StatCard = ({ title, value, icon, color, subtitle, trend }) => (
    <div className="bg-white rounded-xl shadow-sm p-6 hover:shadow-md transition-all duration-300 border border-gray-100 hover:border-gray-200">
      <div className="flex items-center justify-between">
        <div className={`p-3 rounded-lg ${color} bg-opacity-10`}>
          <span className={`text-2xl ${color}`}>{icon}</span>
        </div>
        {trend && (
          <div
            className={`flex items-center text-sm font-medium ${
              trend > 0 ? "text-green-600" : "text-red-600"
            }`}
          >
            {trend > 0 ? "↑" : "↓"} {Math.abs(trend)}%
          </div>
        )}
      </div>
      <div className="mt-4">
        <p className="text-sm font-medium text-gray-600">{title}</p>
        <p className="text-2xl font-bold text-gray-900 mt-1">
          {value?.toLocaleString() || 0}
        </p>
        {subtitle && <p className="text-xs text-gray-500 mt-1">{subtitle}</p>}
      </div>
    </div>
  );

  const ActivityItem = ({ activity }) => (
    <div className="flex items-center space-x-3 p-3 hover:bg-gray-50 rounded-lg transition-colors">
      <div className="flex-shrink-0 w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center">
        <span className="text-white font-medium text-sm">
          {activity.surname?.charAt(0)}
          {activity.otherNames?.charAt(0)}
        </span>
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-gray-900 truncate">
          {activity.surname} {activity.otherNames}
        </p>
        <p className="text-xs text-gray-500 truncate">
          Applied for {activity.programChoices?.[0] || "Unknown Program"}
        </p>
        <p className="text-xs text-gray-400">
          {new Date(activity.applicationDate).toLocaleDateString()}
        </p>
      </div>
      <div className="flex-shrink-0">
        <span
          className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
            activity.status === "accepted"
              ? "bg-green-100 text-green-800"
              : activity.status === "rejected"
              ? "bg-red-100 text-red-800"
              : activity.status === "under-review"
              ? "bg-yellow-100 text-yellow-800"
              : "bg-gray-100 text-gray-800"
          }`}
        >
          {activity.status}
        </span>
      </div>
    </div>
  );

  const ProgressBar = ({ data, title, color = "blue" }) => {
    if (!data || data.length === 0) return null;
    const maxValue = Math.max(...data.map((item) => item.count), 1);

    return (
      <div className="bg-white rounded-xl shadow-sm p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
          <span className="text-sm text-gray-500">{data.length} items</span>
        </div>
        <div className="space-y-4">
          {data.slice(0, 6).map((item, index) => (
            <div key={index} className="flex items-center">
              <div className="w-32 text-sm text-gray-600 truncate">
                {item._id || "Unknown"}
              </div>
              <div className="flex-1 mx-3">
                <div className="bg-gray-200 rounded-full h-2 overflow-hidden">
                  <div
                    className={`bg-gradient-to-r from-${color}-400 to-${color}-600 h-2 rounded-full transition-all duration-500`}
                    style={{ width: `${(item.count / maxValue) * 100}%` }}
                  ></div>
                </div>
              </div>
              <div className="w-12 text-sm font-medium text-gray-900 text-right">
                {item.count}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const QuickActionCard = ({ title, icon, color, onClick, subtitle }) => (
    <button
      onClick={onClick}
      className="w-full flex items-center p-4 text-left bg-white rounded-xl shadow-sm hover:shadow-md transition-all duration-300 border border-gray-100 hover:border-gray-200 group"
    >
      <div
        className={`flex-shrink-0 w-12 h-12 rounded-lg ${color} bg-opacity-10 flex items-center justify-center mr-4`}
      >
        <span
          className={`text-xl ${color} group-hover:scale-110 transition-transform`}
        >
          {icon}
        </span>
      </div>
      <div>
        <p className="font-medium text-gray-900">{title}</p>
        <p className="text-sm text-gray-600">{subtitle}</p>
      </div>
      <div className="ml-auto text-gray-300 group-hover:text-gray-400">
        <svg
          className="w-5 h-5"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M9 5l7 7-7 7"
          />
        </svg>
      </div>
    </button>
  );

  if (isLoading) {
    return (
      <AdminLayout title="Dashboard">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      </AdminLayout>
    );
  }

  if (!dashboardData) {
    return (
      <AdminLayout title="Dashboard">
        <div className="text-center py-12">
          <p className="text-gray-500">No dashboard data available</p>
        </div>
      </AdminLayout>
    );
  }

  const { overview, charts, recentActivities } = dashboardData;

  return (
    <AdminLayout title="Dashboard">
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
          {error}
        </div>
      )}

      {/* Welcome Section */}
      <div className="mb-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Dashboard Overview
            </h1>
            <p className="text-gray-600 mt-1">
              Welcome back! Here's what's happening at MACOHST College today.
            </p>
            {lastUpdated && (
              <p className="text-xs text-gray-500 mt-1">
                Last updated: {lastUpdated.toLocaleTimeString()}
              </p>
            )}
          </div>
          <div className="flex items-center space-x-3">
            <select
              value={timeRange}
              onChange={(e) => setTimeRange(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="7">Last 7 days</option>
              <option value="30">Last 30 days</option>
              <option value="90">Last 90 days</option>
            </select>
            <button
              onClick={fetchDashboardData}
              className="bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-all duration-300 flex items-center"
            >
              <svg
                className="w-4 h-4 mr-2"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                />
              </svg>
              Refresh
            </button>
          </div>
        </div>
      </div>

      {/* Main Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard
          title="Total Applications"
          value={overview?.totalApplications || 0}
          icon="📋"
          color="text-blue-600"
          subtitle={`${overview?.recentApplications || 0} new this week`}
          trend={5.2}
        />
        <StatCard
          title="Total Students"
          value={overview?.totalStudents || 0}
          icon="👥"
          color="text-green-600"
          subtitle={`${overview?.verifiedStudents || 0} verified`}
          trend={2.7}
        />
        <StatCard
          title="Active Programs"
          value={overview?.activePrograms || 0}
          icon="🏫"
          color="text-purple-600"
          subtitle={`${overview?.totalPrograms || 0} total programs`}
          trend={1.3}
        />
        <StatCard
          title="Total Revenue"
          value={
            overview?.totalRevenue
              ? `₦${overview.totalRevenue.toLocaleString()}`
              : "₦0"
          }
          icon="💰"
          color="text-yellow-600"
          subtitle="All time collected"
          trend={8.4}
        />
      </div>

      {/* Application Status Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard
          title="Pending Applications"
          value={overview?.pendingApplications || 0}
          icon="⏳"
          color="text-yellow-600"
          subtitle="Awaiting review"
        />
        <StatCard
          title="Under Review"
          value={overview?.reviewApplications || 0}
          icon="🔍"
          color="text-blue-600"
          subtitle="Being processed"
        />
        <StatCard
          title="Accepted Applications"
          value={overview?.acceptedApplications || 0}
          icon="✅"
          color="text-green-600"
          subtitle="Ready for enrollment"
        />
        <StatCard
          title="Rejected Applications"
          value={overview?.rejectedApplications || 0}
          icon="❌"
          color="text-red-600"
          subtitle="Not qualified"
        />
      </div>

      {/* Content Overview Section */}
      <div className="bg-white rounded-xl shadow-sm p-6 mb-8">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-gray-900">
            Content Overview
          </h3>
          <div className="flex space-x-2">
            <button className="text-sm text-blue-600 hover:text-blue-800 font-medium">
              View Reports
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="border border-gray-200 rounded-lg p-5">
            <div className="flex items-center">
              <div className="p-2 bg-blue-100 rounded-lg">
                <svg
                  className="w-6 h-6 text-blue-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z"
                  />
                </svg>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">
                  News & Updates
                </p>
                <p className="text-2xl font-bold text-gray-900">24</p>
              </div>
            </div>
            <p className="text-xs text-gray-500 mt-3">
              8 published, 3 drafts, 13 scheduled
            </p>
          </div>

          <div className="border border-gray-200 rounded-lg p-5">
            <div className="flex items-center">
              <div className="p-2 bg-green-100 rounded-lg">
                <svg
                  className="w-6 h-6 text-green-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
                  />
                </svg>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">
                  Academic Resources
                </p>
                <p className="text-2xl font-bold text-gray-900">156</p>
              </div>
            </div>
            <p className="text-xs text-gray-500 mt-3">
              PDFs, videos, and documents
            </p>
          </div>

          <div className="border border-gray-200 rounded-lg p-5">
            <div className="flex items-center">
              <div className="p-2 bg-purple-100 rounded-lg">
                <svg
                  className="w-6 h-6 text-purple-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
                  />
                </svg>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">
                  Community Posts
                </p>
                <p className="text-2xl font-bold text-gray-900">89</p>
              </div>
            </div>
            <p className="text-xs text-gray-500 mt-3">
              Student and faculty discussions
            </p>
          </div>
        </div>
      </div>

      {/* Fee Management Summary */}
      <div className="bg-white rounded-xl shadow-sm p-6 mb-8">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-gray-900">
            Financial Overview
          </h3>
          <button
            onClick={() => navigate("/admin/fees")}
            className="text-blue-600 hover:text-blue-500 text-sm font-medium flex items-center"
          >
            Manage Fees
            <svg
              className="w-4 h-4 ml-1"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 5l7 7-7 7"
              />
            </svg>
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <StatCard
            title="Application Fees"
            value={overview?.applicationFees || 0}
            icon="💳"
            color="text-indigo-600"
            subtitle={`₦${fees.applicationFee.toLocaleString()} per application`}
          />
          <StatCard
            title="Registration Fees"
            value={overview?.registrationFees || 0}
            icon="📝"
            color="text-teal-600"
            subtitle={`₦${fees.registrationFee.toLocaleString()} per student`}
          />
          <StatCard
            title="Successful Payments"
            value={overview?.successfulPayments || 0}
            icon="✅"
            color="text-green-600"
            subtitle="Total completed"
          />
        </div>
      </div>

      {/* Charts and Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <ProgressBar
          data={charts?.programStats}
          title="Most Popular Programs"
          color="blue"
        />
        <ProgressBar
          data={charts?.stateStats}
          title="Applications by State"
          color="green"
        />
      </div>

      {/* Recent Activity and Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Activities */}
        <div className="lg:col-span-2 bg-white rounded-xl shadow-sm">
          <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-900">
              Recent Applications
            </h3>
            <button
              onClick={() => navigate("/admin/applications")}
              className="text-blue-600 hover:text-blue-500 text-sm font-medium flex items-center"
            >
              View all
              <svg
                className="w-4 h-4 ml-1"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 5l7 7-7 7"
                />
              </svg>
            </button>
          </div>
          <div className="p-6">
            {recentActivities?.length > 0 ? (
              <div className="space-y-2">
                {recentActivities.map((activity) => (
                  <ActivityItem key={activity._id} activity={activity} />
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <div className="text-5xl mb-3">📋</div>
                <p className="text-gray-500">No recent applications</p>
              </div>
            )}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-xl shadow-sm">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900">
              Quick Actions
            </h3>
          </div>
          <div className="p-6 space-y-4">
            <QuickActionCard
              title="Review Applications"
              icon="📝"
              color="text-blue-600"
              subtitle={`${
                overview?.pendingApplications || 0
              } pending applications`}
              onClick={() => navigate("/admin/applications")}
            />

            <QuickActionCard
              title="Manage Programs"
              icon="🏫"
              color="text-purple-600"
              subtitle={`${overview?.activePrograms || 0} active programs`}
              onClick={() => navigate("/admin/programs")}
            />

            <QuickActionCard
              title="Manage Subjects"
              icon="📚"
              color="text-indigo-600"
              subtitle="Course curriculum management"
              onClick={() => navigate("/admin/subjects")}
            />

            <QuickActionCard
              title="Handle Inquiries"
              icon="✉️"
              color="text-orange-600"
              subtitle={`${overview?.pendingInquiries || 0} pending inquiries`}
              onClick={() => navigate("/admin/inquiries")}
            />

            <QuickActionCard
              title="Manage Fees"
              icon="💳"
              color="text-teal-600"
              subtitle="Application & registration fees"
              onClick={() => navigate("/admin/fees")}
            />

            <QuickActionCard
              title="Manage Users"
              icon="👥"
              color="text-green-600"
              subtitle="System administration"
              onClick={() => navigate("/admin/users")}
            />
          </div>
        </div>
      </div>
    </AdminLayout>
  );
};

export default AdminDashboard;
