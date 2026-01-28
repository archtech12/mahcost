import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import StudentLayout from "../../components/StudentLayout";
import axios from "axios";

const StudentApplications = () => {
  const [applications, setApplications] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    fetchApplications();
  }, []);

  const fetchApplications = async () => {
    try {
      const token = localStorage.getItem("studentToken");
      if (!token) {
        navigate("/student/login");
        return;
      }

      const response = await axios.get(
        `${import.meta.env.VITE_API_URL}/student/applications`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setApplications(response.data.data.applications || []);
    } catch (err) {
      if (err.response?.status === 401) {
        localStorage.removeItem("studentToken");
        localStorage.removeItem("student");
        navigate("/student/login");
      } else {
        setError("Failed to fetch applications");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "pending":
        return "bg-yellow-100 text-yellow-800";
      case "accepted":
        return "bg-green-100 text-green-800";
      case "rejected":
        return "bg-red-100 text-red-800";
      case "in-review":
        return "bg-blue-100 text-blue-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case "pending":
        return "⏳";
      case "accepted":
        return "✅";
      case "rejected":
        return "❌";
      case "in-review":
        return "🔍";
      default:
        return "📄";
    }
  };

  if (isLoading) {
    return (
      <StudentLayout title="Applications">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      </StudentLayout>
    );
  }

  return (
    <StudentLayout title="Applications">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              My Applications
            </h1>
            <p className="text-gray-600 mt-1">
              Track the status of all your program applications
            </p>
          </div>
          <button
            onClick={() => navigate("/admissions/apply")}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition-colors"
          >
            New Application
          </button>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
            {error}
          </div>
        )}

        {/* Applications List */}
        {applications.length === 0 ? (
          <div className="bg-white rounded-xl shadow-sm p-12 text-center">
            <div className="text-6xl mb-4">📝</div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              No Applications Yet
            </h3>
            <p className="text-gray-600 mb-6">
              Start your journey by submitting your first application
            </p>
            <button
              onClick={() => navigate("/admissions/apply")}
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium transition-colors"
            >
              Submit Application
            </button>
          </div>
        ) : (
          <div className="grid gap-6">
            {applications.map((application) => (
              <div
                key={application._id}
                className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow"
              >
                <div className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center">
                      <div className="text-2xl mr-3">
                        {getStatusIcon(application.status)}
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900">
                          {application.desiredProgram || "Program Application"}
                        </h3>
                        <p className="text-sm text-gray-600">
                          Application ID: {application._id.slice(-8)}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(
                        application.status
                      )}`}
                    >
                      {application.status}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                    <div>
                      <p className="text-sm text-gray-600">Submitted</p>
                      <p className="font-medium">
                        {new Date(application.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Program Level</p>
                      <p className="font-medium">
                        {application.academicLevel || "Not specified"}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Session</p>
                      <p className="font-medium">
                        {application.intendedSession || "Not specified"}
                      </p>
                    </div>
                  </div>

                  {application.applicationFee && (
                    <div className="border-t border-gray-200 pt-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-gray-600">
                            Application Fee
                          </p>
                          <p className="font-medium">
                            ₦{application.applicationFee.toLocaleString()}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm text-gray-600">
                            Payment Status
                          </p>
                          <span
                            className={`inline-block px-2 py-1 rounded text-xs font-medium ${
                              application.paymentStatus === "paid"
                                ? "bg-green-100 text-green-800"
                                : "bg-yellow-100 text-yellow-800"
                            }`}
                          >
                            {application.paymentStatus || "pending"}
                          </span>
                        </div>
                      </div>
                    </div>
                  )}

                  {application.statusHistory &&
                    application.statusHistory.length > 0 && (
                      <div className="border-t border-gray-200 pt-4 mt-4">
                        <p className="text-sm font-medium text-gray-900 mb-2">
                          Application Timeline
                        </p>
                        <div className="space-y-2">
                          {application.statusHistory
                            .slice(-3)
                            .map((status, index) => (
                              <div
                                key={index}
                                className="flex items-center text-sm"
                              >
                                <div className="w-2 h-2 bg-blue-600 rounded-full mr-3"></div>
                                <span className="text-gray-600">
                                  {new Date(status.date).toLocaleDateString()} -{" "}
                                  {status.status}
                                </span>
                              </div>
                            ))}
                        </div>
                      </div>
                    )}
                </div>

                <div className="bg-gray-50 px-6 py-3">
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-gray-600">
                      Last updated:{" "}
                      {new Date(application.updatedAt).toLocaleDateString()}
                    </p>
                    <button className="text-blue-600 hover:text-blue-500 text-sm font-medium">
                      View Details
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </StudentLayout>
  );
};

export default StudentApplications;
