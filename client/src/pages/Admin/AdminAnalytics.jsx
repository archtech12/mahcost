import React, { useState, useEffect } from "react";
import AdminLayout from "../../components/AdminLayout";
import api from "../../utils/api";

const AdminAnalytics = () => {
  const [timeRange, setTimeRange] = useState("30");
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("overview");
  const [dashboardData, setDashboardData] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.get("/admin/dashboard");
      setDashboardData(response.data.data);
    } catch (err) {
      console.error("Error loading dashboard data:", err);
      setError("Failed to load dashboard data. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const refreshData = () => {
    loadDashboardData();
  };

  const tabs = [
    { id: "overview", name: "Overview" },
    { id: "applications", name: "Applications" },
    { id: "students", name: "Students" },
    { id: "finance", name: "Finance" },
  ];

  const StatCard = ({ title, value, subtitle, icon, color, change }) => (
    <div className="bg-white rounded-xl shadow-sm p-6 hover:shadow-md transition-shadow border border-gray-100">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{value}</p>
          {subtitle && <p className="text-xs text-gray-500 mt-1">{subtitle}</p>}
          {change && (
            <div
              className={`flex items-center mt-2 text-sm ${
                change > 0 ? "text-green-600" : "text-red-600"
              }`}
            >
              <span>
                {change > 0 ? "↑" : "↓"} {Math.abs(change)}%
              </span>
              <span className="ml-1">from last period</span>
            </div>
          )}
        </div>
        <div className={`p-3 rounded-lg ${color} bg-opacity-10`}>
          <span className={`text-xl ${color}`}>{icon}</span>
        </div>
      </div>
    </div>
  );

  const ProgressBar = ({ label, value, max, color, percentage }) => (
    <div className="mb-3">
      <div className="flex justify-between text-sm mb-1">
        <span className="font-medium text-gray-700">{label}</span>
        <span className="text-gray-600">
          {value} ({percentage}%)
        </span>
      </div>
      <div className="w-full bg-gray-200 rounded-full h-2">
        <div
          className={`h-2 rounded-full ${color}`}
          style={{ width: `${(value / max) * 100}%` }}
        ></div>
      </div>
    </div>
  );

  const BarChart = ({ data, title }) => {
    if (!data || data.length === 0) return null;

    const maxValue = Math.max(
      ...data.map((item) => item.count || item.applications),
      0
    );

    return (
      <div className="bg-white rounded-xl shadow-sm p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">{title}</h3>
        <div className="space-y-4">
          {data.map((item, index) => (
            <div key={index} className="flex items-center">
              <div className="w-24 text-sm text-gray-600 truncate">
                {item._id || item.month}
              </div>
              <div className="flex-1 mx-3">
                <div className="bg-gray-200 rounded-full h-3">
                  <div
                    className="bg-gradient-to-r from-blue-500 to-indigo-600 h-3 rounded-full"
                    style={{
                      width: `${
                        ((item.count || item.applications) / maxValue) * 100
                      }%`,
                    }}
                  ></div>
                </div>
              </div>
              <div className="w-10 text-sm font-medium text-gray-900 text-right">
                {item.count || item.applications}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  if (loading && !dashboardData) {
    return (
      <AdminLayout title="Analytics">
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
        </div>
      </AdminLayout>
    );
  }

  if (error) {
    return (
      <AdminLayout title="Analytics">
        <div className="bg-red-50 border border-red-200 rounded-lg p-6">
          <div className="flex items-center">
            <svg
              className="h-5 w-5 text-red-400"
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path
                fillRule="evenodd"
                d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                clipRule="evenodd"
              />
            </svg>
            <h3 className="ml-3 text-lg font-medium text-red-800">
              Error Loading Data
            </h3>
          </div>
          <div className="mt-2 text-sm text-red-700">
            <p>{error}</p>
          </div>
          <div className="mt-4">
            <button
              onClick={refreshData}
              className="bg-red-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-red-700"
            >
              Try Again
            </button>
          </div>
        </div>
      </AdminLayout>
    );
  }

  const overview = dashboardData?.overview || {};
  const charts = dashboardData?.charts || {};
  const recentActivities = dashboardData?.recentActivities || [];

  return (
    <AdminLayout title="Analytics">
      <div className="analytics-container">
        {/* Header */}
        <div className="mb-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                Analytics Dashboard
              </h1>
              <p className="text-gray-600 mt-1">
                Comprehensive insights into college operations and performance
                metrics
              </p>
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
                <option value="365">Last year</option>
              </select>
              <button
                onClick={refreshData}
                disabled={loading}
                className="bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-all duration-300 flex items-center disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <svg
                      className="animate-spin -ml-1 mr-2 h-4 w-4 text-white"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      ></circle>
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      ></path>
                    </svg>
                    Refreshing...
                  </>
                ) : (
                  <>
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
                    Refresh Data
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="mb-6 border-b border-gray-200">
          <nav className="-mb-px flex space-x-8">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === tab.id
                    ? "border-blue-500 text-blue-600"
                    : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                }`}
              >
                {tab.name}
              </button>
            ))}
          </nav>
        </div>

        {/* Overview Tab */}
        {activeTab === "overview" && (
          <>
            {/* Key Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <StatCard
                title="Total Applications"
                value={overview.totalApplications?.toLocaleString() || "0"}
                subtitle={`${overview.recentApplications || 0} this week`}
                icon="📋"
                color="text-blue-600"
                change={12}
              />
              <StatCard
                title="Active Students"
                value={overview.activeStudents?.toLocaleString() || "0"}
                subtitle={`${
                  overview.totalStudents?.toLocaleString() || "0"
                } total enrolled`}
                icon="👥"
                color="text-green-600"
                change={8}
              />
              <StatCard
                title="Total Revenue"
                value={`₦${(overview.totalRevenue || 0).toLocaleString()}`}
                subtitle="All time collected"
                icon="💰"
                color="text-yellow-600"
                change={5}
              />
              <StatCard
                title="Programs Offered"
                value={overview.totalPrograms || "0"}
                subtitle={`${overview.activePrograms || 0} active, ${
                  overview.totalPrograms - overview.activePrograms || 0
                } upcoming`}
                icon="🏫"
                color="text-purple-600"
                change={0}
              />
            </div>

            {/* Charts and Stats */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
              <div className="lg:col-span-2 bg-white rounded-xl shadow-sm p-6">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-semibold text-gray-900">
                    Application Status Overview
                  </h3>
                  <div className="text-sm text-gray-500">
                    {overview.totalApplications?.toLocaleString() || "0"} total
                    applications
                  </div>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="bg-blue-50 rounded-lg p-4 text-center">
                    <div className="text-2xl font-bold text-blue-600">
                      {overview.pendingApplications || 0}
                    </div>
                    <div className="text-sm text-gray-600 mt-1">Pending</div>
                  </div>
                  <div className="bg-yellow-50 rounded-lg p-4 text-center">
                    <div className="text-2xl font-bold text-yellow-600">
                      {overview.reviewApplications || 0}
                    </div>
                    <div className="text-sm text-gray-600 mt-1">Review</div>
                  </div>
                  <div className="bg-green-50 rounded-lg p-4 text-center">
                    <div className="text-2xl font-bold text-green-600">
                      {overview.acceptedApplications || 0}
                    </div>
                    <div className="text-sm text-gray-600 mt-1">Accepted</div>
                  </div>
                  <div className="bg-red-50 rounded-lg p-4 text-center">
                    <div className="text-2xl font-bold text-red-600">
                      {overview.rejectedApplications || 0}
                    </div>
                    <div className="text-sm text-gray-600 mt-1">Rejected</div>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-xl shadow-sm p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-6">
                  Gender Distribution
                </h3>
                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="font-medium text-gray-700">Male</span>
                      <span className="text-gray-600">52%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-3">
                      <div
                        className="bg-blue-500 h-3 rounded-full"
                        style={{ width: "52%" }}
                      ></div>
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="font-medium text-gray-700">Female</span>
                      <span className="text-gray-600">48%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-3">
                      <div
                        className="bg-pink-500 h-3 rounded-full"
                        style={{ width: "48%" }}
                      ></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Charts Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
              <BarChart data={charts.programStats} title="Program Popularity" />

              <div className="bg-white rounded-xl shadow-sm p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  Applications by State
                </h3>
                <div className="space-y-3">
                  {charts.stateStats &&
                    charts.stateStats.map((state, index) => (
                      <div key={index} className="flex items-center">
                        <div className="w-24 text-sm text-gray-600 truncate">
                          {state._id}
                        </div>
                        <div className="flex-1 mx-3">
                          <div className="bg-gray-200 rounded-full h-2">
                            <div
                              className="bg-gradient-to-r from-green-400 to-blue-500 h-2 rounded-full"
                              style={{
                                width: `${
                                  (state.count /
                                    (charts.stateStats[0]?.count || 1)) *
                                  100
                                }%`,
                              }}
                            ></div>
                          </div>
                        </div>
                        <div className="w-16 text-sm font-medium text-gray-900 text-right">
                          {state.count}
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            </div>

            {/* Recent Activity */}
            <div className="bg-white rounded-xl shadow-sm p-6 mb-8">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Recent Activity
              </h3>
              <div className="space-y-4">
                {recentActivities &&
                  recentActivities.map((activity) => (
                    <div
                      key={activity._id}
                      className="flex items-start py-3 border-b border-gray-100 last:border-0"
                    >
                      <div
                        className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
                          activity.status === "pending"
                            ? "bg-blue-100 text-blue-600"
                            : activity.status === "accepted"
                            ? "bg-green-100 text-green-600"
                            : activity.status === "rejected"
                            ? "bg-red-100 text-red-600"
                            : "bg-yellow-100 text-yellow-600"
                        }`}
                      >
                        {activity.status === "pending"
                          ? "📋"
                          : activity.status === "accepted"
                          ? "✅"
                          : activity.status === "rejected"
                          ? "❌"
                          : "📄"}
                      </div>
                      <div className="ml-3 flex-1">
                        <p className="text-sm font-medium text-gray-900">
                          {activity.surname} {activity.otherNames}
                        </p>
                        <p className="text-sm text-gray-600">
                          Applied for{" "}
                          {Array.isArray(activity.programChoices)
                            ? activity.programChoices[0]
                            : activity.programChoices}
                        </p>
                      </div>
                      <div className="text-xs text-gray-500">
                        {new Date(
                          activity.applicationDate
                        ).toLocaleDateString()}
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          </>
        )}

        {/* Applications Tab */}
        {activeTab === "applications" && (
          <div className="bg-white rounded-xl shadow-sm p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-6">
              Application Analytics
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <div className="bg-blue-50 rounded-lg p-5">
                <div className="text-3xl font-bold text-blue-600">
                  {overview.totalApplications?.toLocaleString() || "0"}
                </div>
                <div className="text-gray-700 mt-1">Total Applications</div>
                <div className="text-sm text-gray-600 mt-2">
                  +12% from last month
                </div>
              </div>
              <div className="bg-green-50 rounded-lg p-5">
                <div className="text-3xl font-bold text-green-600">
                  {overview.acceptedApplications?.toLocaleString() || "0"}
                </div>
                <div className="text-gray-700 mt-1">Accepted</div>
                <div className="text-sm text-gray-600 mt-2">
                  {overview.totalApplications
                    ? Math.round(
                        (overview.acceptedApplications /
                          overview.totalApplications) *
                          100
                      )
                    : 0}
                  % acceptance rate
                </div>
              </div>
              <div className="bg-yellow-50 rounded-lg p-5">
                <div className="text-3xl font-bold text-yellow-600">
                  {overview.pendingApplications?.toLocaleString() || "0"}
                </div>
                <div className="text-gray-700 mt-1">Pending Review</div>
                <div className="text-sm text-gray-600 mt-2">
                  Avg. 3 days processing time
                </div>
              </div>
            </div>

            <div className="mb-6">
              <h4 className="font-medium text-gray-900 mb-4">
                Application Status Distribution
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-gray-50 rounded-lg p-4">
                  <div className="flex justify-between mb-2">
                    <span className="text-gray-700">Pending</span>
                    <span className="font-medium">
                      {overview.pendingApplications || 0}
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-blue-500 h-2 rounded-full"
                      style={{
                        width: `${
                          overview.totalApplications
                            ? (overview.pendingApplications /
                                overview.totalApplications) *
                              100
                            : 0
                        }%`,
                      }}
                    ></div>
                  </div>
                </div>
                <div className="bg-gray-50 rounded-lg p-4">
                  <div className="flex justify-between mb-2">
                    <span className="text-gray-700">Under Review</span>
                    <span className="font-medium">
                      {overview.reviewApplications || 0}
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-yellow-500 h-2 rounded-full"
                      style={{
                        width: `${
                          overview.totalApplications
                            ? (overview.reviewApplications /
                                overview.totalApplications) *
                              100
                            : 0
                        }%`,
                      }}
                    ></div>
                  </div>
                </div>
                <div className="bg-gray-50 rounded-lg p-4">
                  <div className="flex justify-between mb-2">
                    <span className="text-gray-700">Accepted</span>
                    <span className="font-medium">
                      {overview.acceptedApplications || 0}
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-green-500 h-2 rounded-full"
                      style={{
                        width: `${
                          overview.totalApplications
                            ? (overview.acceptedApplications /
                                overview.totalApplications) *
                              100
                            : 0
                        }%`,
                      }}
                    ></div>
                  </div>
                </div>
                <div className="bg-gray-50 rounded-lg p-4">
                  <div className="flex justify-between mb-2">
                    <span className="text-gray-700">Rejected</span>
                    <span className="font-medium">
                      {overview.rejectedApplications || 0}
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-red-500 h-2 rounded-full"
                      style={{
                        width: `${
                          overview.totalApplications
                            ? (overview.rejectedApplications /
                                overview.totalApplications) *
                              100
                            : 0
                        }%`,
                      }}
                    ></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Students Tab */}
        {activeTab === "students" && (
          <div className="bg-white rounded-xl shadow-sm p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-6">
              Student Analytics
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <div className="bg-blue-50 rounded-lg p-5">
                <div className="text-3xl font-bold text-blue-600">
                  {overview.activeStudents?.toLocaleString() || "0"}
                </div>
                <div className="text-gray-700 mt-1">Active Students</div>
                <div className="text-sm text-gray-600 mt-2">
                  +8% from last semester
                </div>
              </div>
              <div className="bg-green-50 rounded-lg p-5">
                <div className="text-3xl font-bold text-green-600">
                  {overview.verifiedStudents?.toLocaleString() || "0"}
                </div>
                <div className="text-gray-700 mt-1">Verified Students</div>
                <div className="text-sm text-gray-600 mt-2">
                  {overview.totalStudents
                    ? Math.round(
                        (overview.verifiedStudents / overview.totalStudents) *
                          100
                      )
                    : 0}
                  % verified
                </div>
              </div>
              <div className="bg-purple-50 rounded-lg p-5">
                <div className="text-3xl font-bold text-purple-600">
                  {overview.totalStudents?.toLocaleString() || "0"}
                </div>
                <div className="text-gray-700 mt-1">Total Enrolled</div>
                <div className="text-sm text-gray-600 mt-2">
                  Across all programs
                </div>
              </div>
            </div>

            <div className="mb-6">
              <h4 className="font-medium text-gray-900 mb-4">
                Student Demographics
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h5 className="text-gray-700 mb-3">Gender Distribution</h5>
                  <div className="space-y-3">
                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="font-medium text-gray-700">Male</span>
                        <span className="text-gray-600">52%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-3">
                        <div
                          className="bg-blue-500 h-3 rounded-full"
                          style={{ width: "52%" }}
                        ></div>
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="font-medium text-gray-700">
                          Female
                        </span>
                        <span className="text-gray-600">48%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-3">
                        <div
                          className="bg-pink-500 h-3 rounded-full"
                          style={{ width: "48%" }}
                        ></div>
                      </div>
                    </div>
                  </div>
                </div>
                <div>
                  <h5 className="text-gray-700 mb-3">Location Distribution</h5>
                  <div className="space-y-3">
                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="font-medium text-gray-700">
                          International
                        </span>
                        <span className="text-gray-600">15%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-3">
                        <div
                          className="bg-green-500 h-3 rounded-full"
                          style={{ width: "15%" }}
                        ></div>
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="font-medium text-gray-700">Local</span>
                        <span className="text-gray-600">85%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-3">
                        <div
                          className="bg-yellow-500 h-3 rounded-full"
                          style={{ width: "85%" }}
                        ></div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Finance Tab */}
        {activeTab === "finance" && (
          <div className="bg-white rounded-xl shadow-sm p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-6">
              Financial Analytics
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <div className="bg-green-50 rounded-lg p-5">
                <div className="text-3xl font-bold text-green-600">
                  ₦{(overview.totalRevenue || 0).toLocaleString()}
                </div>
                <div className="text-gray-700 mt-1">Total Revenue</div>
                <div className="text-sm text-gray-600 mt-2">
                  +5% from last quarter
                </div>
              </div>
              <div className="bg-blue-50 rounded-lg p-5">
                <div className="text-3xl font-bold text-blue-600">
                  {overview.applicationFees || 0}
                </div>
                <div className="text-gray-700 mt-1">Application Fees</div>
                <div className="text-sm text-gray-600 mt-2">
                  {overview.totalRevenue
                    ? Math.round(
                        ((overview.applicationFees * 10000) /
                          overview.totalRevenue) *
                          100
                      )
                    : 0}
                  % of total revenue
                </div>
              </div>
              <div className="bg-purple-50 rounded-lg p-5">
                <div className="text-3xl font-bold text-purple-600">
                  {overview.registrationFees || 0}
                </div>
                <div className="text-gray-700 mt-1">Registration Fees</div>
                <div className="text-sm text-gray-600 mt-2">
                  {overview.totalRevenue
                    ? Math.round(
                        ((overview.registrationFees * 50000) /
                          overview.totalRevenue) *
                          100
                      )
                    : 0}
                  % of total revenue
                </div>
              </div>
            </div>

            <div className="mb-6">
              <h4 className="font-medium text-gray-900 mb-4">
                Revenue Breakdown
              </h4>
              <div className="bg-gray-50 rounded-lg p-5">
                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between mb-1">
                      <span className="text-gray-700">Application Fees</span>
                      <span className="font-medium">
                        ₦
                        {(
                          overview.applicationFees * 10000 || 0
                        ).toLocaleString()}
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-3">
                      <div
                        className="bg-blue-500 h-3 rounded-full"
                        style={{
                          width: `${
                            overview.totalRevenue
                              ? ((overview.applicationFees * 10000) /
                                  overview.totalRevenue) *
                                100
                              : 0
                          }%`,
                        }}
                      ></div>
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between mb-1">
                      <span className="text-gray-700">Registration Fees</span>
                      <span className="font-medium">
                        ₦
                        {(
                          overview.registrationFees * 50000 || 0
                        ).toLocaleString()}
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-3">
                      <div
                        className="bg-green-500 h-3 rounded-full"
                        style={{
                          width: `${
                            overview.totalRevenue
                              ? ((overview.registrationFees * 50000) /
                                  overview.totalRevenue) *
                                100
                              : 0
                          }%`,
                        }}
                      ></div>
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between mb-1">
                      <span className="text-gray-700">Tuition Fees</span>
                      <span className="font-medium">
                        ₦
                        {(
                          (overview.totalRevenue || 0) -
                          (overview.applicationFees * 10000 || 0) -
                          (overview.registrationFees * 50000 || 0)
                        ).toLocaleString()}
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-3">
                      <div
                        className="bg-purple-500 h-3 rounded-full"
                        style={{
                          width: `${
                            overview.totalRevenue
                              ? (((overview.totalRevenue || 0) -
                                  (overview.applicationFees * 10000 || 0) -
                                  (overview.registrationFees * 50000 || 0)) /
                                  overview.totalRevenue) *
                                100
                              : 0
                          }%`,
                        }}
                      ></div>
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between mb-1">
                      <span className="text-gray-700">Pending Payments</span>
                      <span className="font-medium text-yellow-600">₦0</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-3">
                      <div
                        className="bg-yellow-500 h-3 rounded-full"
                        style={{ width: "0%" }}
                      ></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Additional Insights */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Key Insights
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-blue-50 rounded-lg p-4">
              <div className="text-blue-600 text-xl mb-2">📈</div>
              <h4 className="font-medium text-gray-900">
                Growing Applications
              </h4>
              <p className="text-sm text-gray-600 mt-1">
                25% increase in applications this quarter
              </p>
            </div>
            <div className="bg-green-50 rounded-lg p-4">
              <div className="text-green-600 text-xl mb-2">🎯</div>
              <h4 className="font-medium text-gray-900">
                High Acceptance Rate
              </h4>
              <p className="text-sm text-gray-600 mt-1">
                {overview.totalApplications
                  ? Math.round(
                      (overview.acceptedApplications /
                        overview.totalApplications) *
                        100
                    )
                  : 0}
                % acceptance rate for qualified candidates
              </p>
            </div>
            <div className="bg-purple-50 rounded-lg p-4">
              <div className="text-purple-600 text-xl mb-2">🏆</div>
              <h4 className="font-medium text-gray-900">Top Program</h4>
              <p className="text-sm text-gray-600 mt-1">
                {charts.programStats && charts.programStats.length > 0
                  ? charts.programStats[0]._id
                  : "Nursing"}{" "}
                program has highest enrollment
              </p>
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
};

export default AdminAnalytics;
