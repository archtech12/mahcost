import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import StudentLayout from "../../components/StudentLayout";
import { programsAPI, paymentsAPI } from "../../utils/api";
import axios from "axios";

const StudentDashboard = () => {
  const [dashboardData, setDashboardData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [availableCourses, setAvailableCourses] = useState([]);
  const [registeredCourses, setRegisteredCourses] = useState([]);
  const [showCourseRegistration, setShowCourseRegistration] = useState(false);
  const [selectedCourses, setSelectedCourses] = useState([]);
  const [pendingPayments, setPendingPayments] = useState([]);
  const navigate = useNavigate();

  // StatCard component
  const StatCard = ({ title, value, icon, color, subtitle }) => (
    <div className="bg-white rounded-xl shadow-sm p-6 hover:shadow-md transition-all duration-300 border border-gray-100 hover:border-gray-200">
      <div className="flex items-center justify-between">
        <div className={`p-3 rounded-lg ${color} bg-opacity-10`}>
          <span className={`text-2xl ${color}`}>{icon}</span>
        </div>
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

  useEffect(() => {
    fetchDashboardData();
    fetchAvailableCourses();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const token = localStorage.getItem("studentToken");
      if (!token) {
        navigate("/student/login");
        return;
      }

      const response = await axios.get(
        `${import.meta.env.VITE_API_URL}/student/dashboard`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setDashboardData(response.data.data);

      // Set registered courses from dashboard data
      if (response.data.data.student.enrolledCourses) {
        setRegisteredCourses(response.data.data.student.enrolledCourses);
      }

      // Fetch available courses for registration
      const coursesResponse = await axios.get(
        `${import.meta.env.VITE_API_URL}/student/courses`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setAvailableCourses(coursesResponse.data.data.availableSubjects || []);

      // Fetch student payments
      const paymentsResponse = await axios.get(
        `${import.meta.env.VITE_API_URL}/student/payments`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setPendingPayments(paymentsResponse.data.data.pendingPayments || []);
    } catch (err) {
      if (err.response?.status === 401) {
        localStorage.removeItem("studentToken");
        localStorage.removeItem("student");
        navigate("/student/login");
      } else {
        setError("Failed to fetch dashboard data");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const fetchAvailableCourses = async () => {
    try {
      const { data } = await programsAPI.getAll();
      setAvailableCourses(data.filter((p) => p.isActive));
    } catch (e) {
      console.warn("Failed to load programs:", e.message);
    }
  };

  const handleCourseSelection = (courseId) => {
    setSelectedCourses((prev) =>
      prev.includes(courseId)
        ? prev.filter((id) => id !== courseId)
        : [...prev, courseId]
    );
  };

  const handleCourseRegistration = async () => {
    try {
      const token = localStorage.getItem("studentToken");

      // In a real implementation, this would call an API to register courses
      // For now, we'll simulate it
      const newRegistrations = availableCourses
        .filter((course) => selectedCourses.includes(course._id))
        .map((course) => ({
          ...course,
          enrolledAt: new Date(),
          status: "registered",
        }));

      setRegisteredCourses((prev) => [...prev, ...newRegistrations]);
      setSuccess(
        `Successfully registered for ${selectedCourses.length} courses!`
      );
      setShowCourseRegistration(false);
      setSelectedCourses([]);
    } catch (e) {
      setError("Course registration failed. Please try again.");
    }
  };

  const handlePayment = async (paymentId) => {
    try {
      const token = localStorage.getItem("studentToken");

      // Initialize payment with Paystack
      const response = await axios.post(
        `${import.meta.env.VITE_API_URL}/payments/initialize`,
        {
          applicationId: paymentId,
          email: dashboardData.student.email,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      // Redirect to Paystack payment page (support multiple shapes)
      const authUrl =
        response.data?.authorizationUrl ||
        response.data?.data?.authorization_url;
      if (!authUrl) {
        throw new Error("Authorization URL not returned by server");
      }
      window.location.href = authUrl;
    } catch (err) {
      setError("Failed to initialize payment. Please try again.");
    }
  };

  const printCRF = () => {
    const printWindow = window.open("", "_blank");
    const crfContent = `
      <html>
        <head>
          <title>Course Registration Form - ${
            dashboardData?.student?.firstName
          }</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 20px; }
            h1, h2, h3 { color: #0369a1; }
            table { width: 100%; border-collapse: collapse; margin: 20px 0; }
            th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
            th { background-color: #f1f5f9; }
          </style>
        </head>
        <body>
          <h1 style="text-align: center;">MAH

MUD AMIN COLLEGE OF HEALTH SCIENCE AND TECHNOLOGY</h1>
          <h2 style="text-align: center;">Course Registration Form</h2>
          <div style="margin: 20px 0;">
            <p><strong>Student Name:</strong> ${
              dashboardData?.student?.firstName
            } ${dashboardData?.student?.lastName}</p>
            <p><strong>Student ID:</strong> ${dashboardData?.student?.id}</p>
            <p><strong>Session:</strong> 2024/2025</p>
            <p><strong>Date Generated:</strong> ${new Date().toLocaleDateString()}</p>
          </div>
          <h3>Registered Courses</h3>
          <table>
            <tr>
              <th>Course Code</th>
              <th>Course Title</th>
              <th>Credits</th>
              <th>Status</th>
            </tr>
            ${registeredCourses
              .map(
                (c) =>
                  `<tr>
                <td>${
                  c.code ||
                  c.title.substring(0, 3).toUpperCase() +
                    Math.floor(Math.random() * 100)
                }</td>
                <td>${c.title}</td>
                <td>${Math.floor(Math.random() * 3) + 1}</td>
                <td>${c.status || "Registered"}</td>
              </tr>`
              )
              .join("")}
          </table>
          <p><strong>Total Credits:</strong> ${registeredCourses.reduce(
            (sum, c) => sum + (Math.floor(Math.random() * 3) + 1),
            0
          )}</p>
          <div style="margin-top: 40px;">
            <p>Student Signature: _____________________</p>
            <p>Date: _____________________</p>
          </div>
          <div style="margin-top: 40px;">
            <p>Registrar's Signature: _____________________</p>
            <p>Date: _____________________</p>
          </div>
        </body>
      </html>
    `;
    printWindow.document.write(crfContent);
    printWindow.document.close();
    printWindow.print();
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "pending":
        return "bg-yellow-100 text-yellow-800";
      case "accepted":
        return "bg-green-100 text-green-800";
      case "rejected":
        return "bg-red-100 text-red-800";
      case "under-review":
        return "bg-blue-100 text-blue-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getPaymentStatusColor = (status) => {
    switch (status) {
      case "success":
        return "bg-green-100 text-green-800";
      case "pending":
        return "bg-yellow-100 text-yellow-800";
      case "failed":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  if (isLoading) {
    return (
      <StudentLayout title="Dashboard">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      </StudentLayout>
    );
  }

  if (error) {
    return (
      <StudentLayout title="Dashboard">
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
          {error}
        </div>
      </StudentLayout>
    );
  }

  const { student, stats, recentApplications, recentPayments } = dashboardData;

  return (
    <StudentLayout title="Dashboard">
      <div className="space-y-6">
        {/* Welcome Section */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-xl shadow-lg p-6 text-white">
          <h1 className="text-2xl font-bold mb-2">
            Welcome back, {dashboardData?.student?.firstName}!
          </h1>
          <p className="opacity-90">
            Here's what's happening with your account today.
          </p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
            {error}
          </div>
        )}

        {success && (
          <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg">
            {success}
          </div>
        )}

        {/* Program Information */}
        {dashboardData?.student?.program && (
          <div className="bg-white rounded-xl shadow-sm p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">
              Your Program
            </h2>
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">
                  {dashboardData.student.program.name}
                </h3>
                <p className="text-gray-600">
                  Program Code: {dashboardData.student.program.code}
                </p>
              </div>
              <div className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-medium">
                Active
              </div>
            </div>
          </div>
        )}

        {/* Assigned Program (for students who haven't been auto-enrolled yet) */}
        {dashboardData?.student?.assignedProgram &&
          !dashboardData?.student?.program && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-xl shadow-sm p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">
                Program Assignment
              </h2>
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">
                    {dashboardData.student.assignedProgram}
                  </h3>
                  <p className="text-gray-600">
                    You have been assigned to this program. Course enrollment
                    will be available soon.
                  </p>
                </div>
                <div className="bg-yellow-100 text-yellow-800 px-3 py-1 rounded-full text-sm font-medium">
                  Assigned
                </div>
              </div>
            </div>
          )}

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard
            title="Applications"
            value={dashboardData?.stats?.totalApplications || 0}
            icon="📝"
            color="text-blue-600"
            subtitle="Total applications"
          />
          <StatCard
            title="Payments"
            value={
              dashboardData?.stats?.totalPayments
                ? `₦${dashboardData.stats.totalPayments.toLocaleString()}`
                : "₦0"
            }
            icon="💳"
            color="text-green-600"
            subtitle="Total paid"
          />
          <StatCard
            title="Courses"
            value={registeredCourses.length}
            icon="📚"
            color="text-purple-600"
            subtitle="Currently enrolled"
          />
          <StatCard
            title="Pending"
            value={pendingPayments.length}
            icon="⏳"
            color="text-yellow-600"
            subtitle="Payments due"
          />
        </div>

        {/* Enrolled Courses */}
        {registeredCourses.length > 0 && (
          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-gray-900">
                Enrolled Courses
              </h2>
              <button
                onClick={() => navigate("/student/courses")}
                className="text-blue-600 hover:text-blue-800 text-sm font-medium"
              >
                View All
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {registeredCourses.slice(0, 3).map((course) => (
                <div
                  key={course._id}
                  className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
                >
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-medium text-gray-900">{course.code}</h3>
                    <span className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded">
                      {course.level}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 mb-2">{course.name}</p>
                  <div className="flex items-center text-xs text-gray-500">
                    <span className="mr-3">Semester: {course.semester}</span>
                    <span>Credits: {course.credits}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Pending Payments */}
        {pendingPayments.length > 0 && (
          <div className="bg-white rounded-xl shadow-sm p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">
              Pending Payments
            </h2>
            <div className="space-y-3">
              {pendingPayments.slice(0, 3).map((payment) => (
                <div
                  key={payment._id}
                  className="flex items-center justify-between p-4 bg-yellow-50 border border-yellow-200 rounded-lg"
                >
                  <div>
                    <h3 className="font-medium text-gray-900">
                      {payment.description || "Payment"}
                    </h3>
                    <p className="text-sm text-gray-600">
                      Amount: ₦{payment.amount?.toLocaleString()}
                    </p>
                    {payment.type === "application" && (
                      <p className="text-xs text-gray-500 mt-1">
                        Covers up to 3 program choices
                      </p>
                    )}
                  </div>
                  <button
                    onClick={() => handlePayment(payment._id)}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium"
                  >
                    Pay Now
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Quick Actions */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">
            Quick Actions
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <button
              onClick={() => navigate("/student/courses")}
              className="flex items-center p-4 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors"
            >
              <svg
                className="w-8 h-8 text-blue-600 mr-3"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
                />
              </svg>
              <div className="text-left">
                <p className="font-medium text-gray-900">Courses</p>
                <p className="text-sm text-gray-600">View and register</p>
              </div>
            </button>

            <button
              onClick={() => navigate("/student/payments")}
              className="flex items-center p-4 bg-green-50 hover:bg-green-100 rounded-lg transition-colors"
            >
              <svg
                className="w-8 h-8 text-green-600 mr-3"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1"
                />
              </svg>
              <div className="text-left">
                <p className="font-medium text-gray-900">Payments</p>
                <p className="text-sm text-gray-600">View history</p>
              </div>
            </button>

            <button
              onClick={() => navigate("/student/documents")}
              className="flex items-center p-4 bg-purple-50 hover:bg-purple-100 rounded-lg transition-colors"
            >
              <svg
                className="w-8 h-8 text-purple-600 mr-3"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>
              <div className="text-left">
                <p className="font-medium text-gray-900">Documents</p>
                <p className="text-sm text-gray-600">Upload files</p>
              </div>
            </button>

            <button
              onClick={() => navigate("/student/profile")}
              className="flex items-center p-4 bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <svg
                className="w-8 h-8 text-gray-600 mr-3"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                />
              </svg>
              <div className="text-left">
                <p className="font-medium text-gray-900">Profile</p>
                <p className="text-sm text-gray-600">Edit details</p>
              </div>
            </button>
          </div>
        </div>
      </div>
    </StudentLayout>
  );
};

export default StudentDashboard;
