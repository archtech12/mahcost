import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import StudentLayout from "../../components/StudentLayout";
import axios from "axios";

const StudentCourses = () => {
  const [enrolledSubjects, setEnrolledSubjects] = useState([]);
  const [availableSubjects, setAvailableSubjects] = useState([]);
  const [studentProgram, setStudentProgram] = useState(null);
  const [assignedProgram, setAssignedProgram] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState("enrolled");
  const [isEnrolling, setIsEnrolling] = useState(false);
  const [context, setContext] = useState("enrolledProgram");
  const [accountType, setAccountType] = useState("");

  const navigate = useNavigate();

  useEffect(() => {
    fetchSubjects();
  }, []);

  const fetchSubjects = async () => {
    try {
      const token = localStorage.getItem("studentToken");
      if (!token) {
        navigate("/student/login");
        return;
      }

      // Fetch student dashboard data to get program information
      const dashboardResponse = await axios.get(
        `${import.meta.env.VITE_API_URL}/student/dashboard`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setStudentProgram(dashboardResponse.data.data.student.program);
      setAssignedProgram(dashboardResponse.data.data.student.assignedProgram);
      setAccountType(dashboardResponse.data.data.student.accountType || "");

      // Fetch subjects data
      const response = await axios.get(
        `${import.meta.env.VITE_API_URL}/student/courses`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = response.data.data;
      setEnrolledSubjects(data.enrolledSubjects || []);
      setAvailableSubjects(data.availableSubjects || []);
      setContext(data.context || "enrolledProgram");
    } catch (err) {
      if (err.response?.status === 401) {
        localStorage.removeItem("studentToken");
        localStorage.removeItem("student");
        navigate("/student/login");
      } else {
        setError(
          "Failed to fetch subjects: " +
            (err.response?.data?.message || err.message)
        );
      }
    } finally {
      setIsLoading(false);
    }
  };

  const dropSubject = async (subjectId, level) => {
    try {
      if (parseInt(level || "100", 10) <= 100) {
        setError("Error: You cannot drop courses at level 100");
        return;
      }
      setIsEnrolling(true);
      setError("");
      const token = localStorage.getItem("studentToken");
      await axios.delete(
        `${import.meta.env.VITE_API_URL}/student/courses/${subjectId}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      await fetchSubjects();
      setError("Success: Course dropped successfully");
    } catch (err) {
      const errorMessage = err.response?.data?.message || "Failed to drop course";
      setError(`Error: ${errorMessage}`);
    } finally {
      setIsEnrolling(false);
    }
  };

  const enrollInSubject = async (subjectId) => {
    try {
      setIsEnrolling(true);
      setError("");

      const token = localStorage.getItem("studentToken");
      const response = await axios.post(
        `${import.meta.env.VITE_API_URL}/student/courses/${subjectId}/enroll`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      // Refresh subjects after enrollment
      fetchSubjects();

      // Show success message
      setError(`Success: ${response.data.message}`);
    } catch (err) {
      const errorMessage =
        err.response?.data?.message || "Failed to enroll in subject";
      setError(`Error: ${errorMessage}`);
      console.error("Enrollment error:", err);
    } finally {
      setIsEnrolling(false);
    }
  };

  const getSubjectProgress = (subject) => {
    if (!subject.progress) return 0;
    const completed = subject.progress.completedLessons || 0;
    const total = subject.progress.totalLessons || 1;
    return Math.round((completed / total) * 100);
  };

  const getProgressColor = (progress) => {
    if (progress >= 80) return "bg-green-500";
    if (progress >= 50) return "bg-yellow-500";
    return "bg-blue-500";
  };

  const getSubjectStatusColor = (status) => {
    switch (status) {
      case "completed":
        return "bg-green-100 text-green-800";
      case "in-progress":
        return "bg-blue-100 text-blue-800";
      case "failed":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  if (isLoading) {
    return (
      <StudentLayout title="Courses">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      </StudentLayout>
    );
  }

  return (
    <StudentLayout title="Courses">
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-gray-900">My Subjects</h1>
          <p className="text-gray-600 mt-1">
            Manage your enrolled subjects and discover new courses
          </p>
          {accountType !== "enrolled" && (
            <div className="mt-4 p-4 rounded-lg border border-yellow-300 bg-yellow-50 text-yellow-800 flex items-center justify-between gap-4">
              <div>
                <p className="font-medium">Complete your registration payment to enroll in courses</p>
                <p className="text-sm">Once your payment is confirmed, you will be able to enroll and print your course registration form.</p>
              </div>
              <button
                onClick={() => navigate("/student/payments")}
                className="shrink-0 bg-yellow-600 hover:bg-yellow-700 text-white px-4 py-2 rounded-lg font-medium transition-colors"
              >
                Go to Payments
              </button>
            </div>
          )}
          <div className="mt-4 flex items-center gap-3">
            <button
              onClick={() => window.print()}
              className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg font-medium transition-colors"
            >
              Print Registration Form
            </button>
            {context === "assignedProgram" && (
              <span className="text-sm text-blue-700 bg-blue-50 border border-blue-200 px-3 py-1 rounded">
                Showing default Level 100 - First Semester subjects for initial registration
              </span>
            )}
          </div>
        </div>

        {/* Program Information */}
        {(studentProgram || assignedProgram) && (
          <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold text-gray-900">
                  {studentProgram ? studentProgram.name : assignedProgram}
                </h2>
                <p className="text-gray-600">
                  {studentProgram
                    ? `Program Code: ${studentProgram.code}`
                    : "Assigned program - Course enrollment will be available after account setup"}
                </p>
              </div>
              <div
                className={`px-3 py-1 rounded-full text-sm font-medium ${
                  studentProgram
                    ? "bg-green-100 text-green-800"
                    : "bg-yellow-100 text-yellow-800"
                }`}
              >
                {studentProgram ? "Active" : "Assigned"}
              </div>
            </div>
          </div>
        )}

        {error && (
          <div
            className={`border px-4 py-3 rounded-lg ${
              error.startsWith("Success:")
                ? "bg-green-50 border-green-200 text-green-700"
                : "bg-red-50 border-red-200 text-red-700"
            }`}
          >
            {error}
          </div>
        )}

        {/* Subject Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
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
                    strokeWidth="2"
                    d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
                  />
                </svg>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Enrolled</p>
                <p className="text-2xl font-bold text-gray-900">
                  {enrolledSubjects.length}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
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
                    strokeWidth="2"
                    d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Completed</p>
                <p className="text-2xl font-bold text-gray-900">
                  {
                    enrolledSubjects.filter((s) => s.status === "completed")
                      .length
                  }
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
            <div className="flex items-center">
              <div className="p-2 bg-yellow-100 rounded-lg">
                <svg
                  className="w-6 h-6 text-yellow-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">In Progress</p>
                <p className="text-2xl font-bold text-gray-900">
                  {
                    enrolledSubjects.filter((s) => s.status === "in-progress")
                      .length
                  }
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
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
                    strokeWidth="2"
                    d="M13 10V3L4 14h7v7l9-11h-7z"
                  />
                </svg>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Available</p>
                <p className="text-2xl font-bold text-gray-900">
                  {availableSubjects.length}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="bg-white rounded-lg shadow-sm">
          <div className="border-b border-gray-200">
            <nav className="flex space-x-8 px-6">
              {[
                { key: "enrolled", label: "My Subjects" },
                { key: "available", label: "Available Subjects" },
              ].map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  className={`py-4 px-1 border-b-2 font-medium text-sm ${
                    activeTab === tab.key
                      ? "border-blue-500 text-blue-600"
                      : "border-transparent text-gray-500 hover:text-gray-700"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </nav>
          </div>

          <div className="p-6">
            {activeTab === "enrolled" ? (
              <div>
                {enrolledSubjects.length === 0 ? (
                  <div className="text-center py-12">
                    <div className="text-6xl mb-4">📚</div>
                    <h3 className="text-xl font-semibold text-gray-900 mb-2">
                      No Enrolled Subjects
                    </h3>
                    <p className="text-gray-600 mb-6">
                      Start learning by enrolling in your first subject
                    </p>
                    <button
                      onClick={() => setActiveTab("available")}
                      className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium transition-colors"
                    >
                      Browse Subjects
                    </button>
                  </div>
                ) : (
                  <div className="grid gap-6">
                    {enrolledSubjects.map((subject) => (
                      <div
                        key={subject._id}
                        className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow"
                      >
                        <div className="flex items-start justify-between mb-4">
                          <div className="flex items-start space-x-4">
                            <div className="w-16 h-16 bg-blue-100 rounded-lg flex items-center justify-center">
                              <span className="text-2xl">📖</span>
                            </div>
                            <div>
                              <h3 className="text-lg font-semibold text-gray-900">
                                {subject.subject?.name || "Unknown Subject"}
                              </h3>
                              <p className="text-gray-600 mt-1">
                                {subject.subject?.description ||
                                  "No description available"}
                              </p>
                              <div className="flex items-center space-x-4 mt-2 text-sm text-gray-500">
                                <span>
                                  Code: {subject.subject?.code || "N/A"}
                                </span>
                                <span>•</span>
                                <span>Level: {subject.level || "N/A"}</span>
                                <span>•</span>
                                <span>
                                  Semester: {subject.semester || "N/A"}
                                </span>
                              </div>
                            </div>
                          </div>
                          <span
                            className={`px-3 py-1 rounded-full text-xs font-medium ${getSubjectStatusColor(
                              subject.status
                            )}`}
                          >
                            {subject.status || "not-started"}
                          </span>
                        </div>

                        {/* Progress Bar */}
                        <div className="mb-4">
                          <div className="flex items-center justify-between text-sm text-gray-600 mb-2">
                            <span>Progress</span>
                            <span>{getSubjectProgress(subject)}%</span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div
                              className={`h-2 rounded-full ${getProgressColor(
                                getSubjectProgress(subject)
                              )}`}
                              style={{
                                width: `${getSubjectProgress(subject)}%`,
                              }}
                            ></div>
                          </div>
                        </div>

                        <div className="flex items-center justify-between">
                          <div className="text-sm text-gray-600">
                            Enrolled:{" "}
                            {new Date(subject.enrolledAt).toLocaleDateString()}
                          </div>
                          <div className="space-x-3">
                            <button className="text-blue-600 hover:text-blue-500 font-medium">
                              Continue Learning
                            </button>
                            <button className="text-gray-600 hover:text-gray-500 font-medium">
                              View Syllabus
                            </button>
                            {parseInt(subject.level || "100", 10) > 100 && (
                              <button
                                onClick={() => dropSubject(subject.subject?._id || subject._id, subject.level)}
                                disabled={isEnrolling}
                                className="text-red-600 hover:text-red-500 font-medium"
                              >
                                {isEnrolling ? "Dropping..." : "Drop"}
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div>
                {availableSubjects.length === 0 ? (
                  <div className="text-center py-12">
                    <div className="text-6xl mb-4">🎓</div>
                    <h3 className="text-xl font-semibold text-gray-900 mb-2">
                      {assignedProgram && !studentProgram
                        ? "Account Setup in Progress"
                        : "No Available Subjects"}
                    </h3>
                    <p className="text-gray-600">
                      {assignedProgram && !studentProgram
                        ? "Your courses will be available shortly after your account is fully set up for the assigned program."
                        : "New subjects will be available based on your program enrollment"}
                    </p>
                    {assignedProgram && !studentProgram && (
                      <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg text-left max-w-md mx-auto">
                        <p className="text-yellow-800 text-sm">
                          <strong>Assigned Program:</strong> {assignedProgram}
                        </p>
                        <p className="text-yellow-700 text-sm mt-2">
                          You'll be automatically enrolled in first-semester
                          courses for this program.
                        </p>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {availableSubjects.map((subject) => (
                      <div
                        key={subject._id}
                        className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow"
                      >
                        <div className="flex items-start space-x-4 mb-4">
                          <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                            <span className="text-xl">📚</span>
                          </div>
                          <div className="flex-1">
                            <h3 className="text-lg font-semibold text-gray-900">
                              {subject.name}
                            </h3>
                            <p className="text-gray-600 text-sm mt-1">
                              {subject.description}
                            </p>
                          </div>
                        </div>

                        <div className="space-y-2 text-sm text-gray-600 mb-4">
                          <div className="flex items-center justify-between">
                            <span>Code:</span>
                            <span>{subject.code}</span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span>Level:</span>
                            <span>{subject.level}</span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span>Semester:</span>
                            <span>{subject.semester}</span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span>Credits:</span>
                            <span>{subject.credits}</span>
                          </div>
                        </div>

                        <div className="flex items-center justify-between">
                          <div className="text-sm text-gray-500">
                            Program: {subject.program?.name || "N/A"}
                          </div>
                          <button
                            onClick={() => enrollInSubject(subject._id)}
                            disabled={
                              isEnrolling ||
                              (assignedProgram && !studentProgram) ||
                              accountType !== "enrolled"
                            }
                            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                              assignedProgram && !studentProgram || accountType !== "enrolled"
                                ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                                : "bg-blue-600 hover:bg-blue-700 text-white"
                            }`}
                          >
                            {isEnrolling ? "Enrolling..." : "Enroll Now"}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </StudentLayout>
  );
};

export default StudentCourses;
