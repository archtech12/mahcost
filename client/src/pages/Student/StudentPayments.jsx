import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import StudentLayout from "../../components/StudentLayout";
import axios from "axios";

const StudentPayments = () => {
  const [payments, setPayments] = useState([]);
  const [pendingPayments, setPendingPayments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all");
  const navigate = useNavigate();

  useEffect(() => {
    fetchPayments();
  }, []);

  const fetchPayments = async () => {
    try {
      const token = localStorage.getItem("studentToken");
      if (!token) {
        navigate("/student/login");
        return;
      }

      const response = await axios.get(
        `${import.meta.env.VITE_API_URL}/student/payments`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = response.data.data;
      setPayments(data.payments || []);
      setPendingPayments(data.pendingPayments || []);
    } catch (err) {
      if (err.response?.status === 401) {
        localStorage.removeItem("studentToken");
        localStorage.removeItem("student");
        navigate("/student/login");
      } else {
        setError("Failed to fetch payments");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handlePayPendingTotal = () => {
    if (!pendingPayments || pendingPayments.length === 0) return;
    const first = pendingPayments[0];
    initiatePayment(
      first._id,
      first.amount,
      first.description,
      first.type || "application_fee",
      first.metadata || {}
    );
  };

  const initiatePayment = async (
    paymentId,
    amount,
    description,
    paymentType = "application_fee",
    metadata = {}
  ) => {
    try {
      const token = localStorage.getItem("studentToken");
      const student = JSON.parse(localStorage.getItem("student"));

      let response;

      // For application fees, always use the application payment endpoint
      // Check if this is an application payment by looking at the metadata or paymentType
      if (
        paymentType === "application" ||
        paymentType === "application_fee" ||
        (metadata && metadata.applicationId)
      ) {
        // Use the existing application payment endpoint
        response = await axios.post(
          `${import.meta.env.VITE_API_URL}/payments/initialize`,
          {
            applicationId: metadata.applicationId || paymentId,
            email: student.email,
          },
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );
      } else {
        // Use the new fee payment endpoint for other fee types
        response = await axios.post(
          `${import.meta.env.VITE_API_URL}/payments/initialize-fee`,
          {
            feeId: paymentId,
            studentId: student._id,
            email: student.email,
            metadata: metadata,
          },
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );
      }

      // Redirect to Paystack payment page (support multiple shapes)
      const authUrl =
        response.data?.authorizationUrl ||
        response.data?.data?.authorization_url;
      if (!authUrl) {
        throw new Error("Authorization URL missing");
      }
      window.location.href = authUrl;
    } catch (err) {
      // Handle Paystack service not configured error
      if (err.response?.status === 500) {
        setError(
          "Payment service is currently unavailable. Please contact the admissions office."
        );
      } else {
        setError(
          "Failed to initiate payment: " +
            (err.response?.data?.message || err.message || "Unknown error")
        );
      }
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "completed":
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

  const getStatusIcon = (status) => {
    switch (status) {
      case "completed":
      case "success":
        return "✅";
      case "pending":
        return "⏳";
      case "failed":
        return "❌";
      default:
        return "💳";
    }
  };

  const filteredPayments = payments.filter((payment) => {
    if (filter === "all") return true;
    return payment.status === filter;
  });

  const getTotalPaid = () => {
    return payments
      .filter((p) => p.status === "completed" || p.status === "success")
      .reduce((sum, p) => sum + p.amount, 0);
  };

  const getTotalPending = () => {
    return pendingPayments.reduce((sum, p) => sum + p.amount, 0);
  };

  if (isLoading) {
    return (
      <StudentLayout title="Payments">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      </StudentLayout>
    );
  }

  return (
    <StudentLayout title="Payments">
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Payment History</h1>
          <p className="text-gray-600 mt-1">
            View your payment history and manage pending payments
          </p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
            {error}
          </div>
        )}

        {/* Payment Summary */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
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
                    d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1"
                  />
                </svg>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Paid</p>
                <p className="text-2xl font-bold text-gray-900">
                  ₦{getTotalPaid().toLocaleString()}
                </p>
              </div>
              <div className="mt-4">
                <button
                  onClick={handlePayPendingTotal}
                  disabled={pendingPayments.length === 0}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition-colors disabled:opacity-50"
                >
                  {pendingPayments.length === 0
                    ? "No Pending Amount"
                    : `Pay Pending Amount (₦${getTotalPending().toLocaleString()})`}
                </button>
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
                <p className="text-sm font-medium text-gray-600">Pending</p>
                <p className="text-2xl font-bold text-gray-900">
                  ₦{getTotalPending().toLocaleString()}
                </p>
              </div>
            </div>
          </div>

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
                    d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                  />
                </svg>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">
                  Total Transactions
                </p>
                <p className="text-2xl font-bold text-gray-900">
                  {payments.length + pendingPayments.length}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Pending Payments */}
        {pendingPayments.length > 0 && (
          <div className="bg-white rounded-lg shadow-sm">
            <div className="p-6 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900">
                Pending Payments
              </h3>
              <p className="text-gray-600 text-sm mt-1">
                Complete these payments to proceed with your applications
              </p>
            </div>
            <div className="p-6">
              <div className="space-y-4">
                {pendingPayments.map((payment) => (
                  <div
                    key={payment._id}
                    className="flex items-center justify-between p-4 bg-yellow-50 border border-yellow-200 rounded-lg"
                  >
                    <div className="flex items-center">
                      <div className="text-2xl mr-3">💳</div>
                      <div>
                        <h4 className="font-medium text-gray-900">
                          {payment.description || "Application Fee"}
                        </h4>
                        <p className="text-sm text-gray-600">
                          Amount: ₦{payment.amount.toLocaleString()}
                        </p>
                        {payment.type && payment.type !== "application" && (
                          <p className="text-xs text-gray-500 mt-1">
                            Type: {payment.type}
                          </p>
                        )}
                        {payment.type === "application" && (
                          <p className="text-xs text-gray-500 mt-1">
                            Covers up to 3 program choices
                          </p>
                        )}
                        {payment.level && (
                          <p className="text-xs text-gray-500">
                            Level: {payment.level}
                          </p>
                        )}
                      </div>
                    </div>
                    <button
                      onClick={() =>
                        initiatePayment(
                          payment._id,
                          payment.amount,
                          payment.description,
                          payment.type || "application_fee",
                          payment.metadata || {}
                        )
                      }
                      className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition-colors"
                    >
                      Pay Now
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Filter Tabs */}
        <div className="bg-white rounded-lg shadow-sm">
          <div className="border-b border-gray-200">
            <nav className="flex space-x-8 px-6">
              {["all", "completed", "pending", "failed"].map((status) => (
                <button
                  key={status}
                  onClick={() => setFilter(status)}
                  className={`py-4 px-1 border-b-2 font-medium text-sm capitalize ${
                    filter === status
                      ? "border-blue-500 text-blue-600"
                      : "border-transparent text-gray-500 hover:text-gray-700"
                  }`}
                >
                  {status === "all" ? "All Payments" : status}
                </button>
              ))}
            </nav>
          </div>

          {/* Payment History */}
          <div className="p-6">
            {filteredPayments.length === 0 ? (
              <div className="text-center py-12">
                <div className="text-6xl mb-4">💳</div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  No {filter === "all" ? "" : filter} payments found
                </h3>
                <p className="text-gray-600">
                  {filter === "all"
                    ? "Your payment history will appear here"
                    : `You have no ${filter} payments`}
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredPayments.map((payment) => (
                  <div
                    key={payment._id}
                    className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex items-center space-x-4">
                      <div className="text-2xl">
                        {getStatusIcon(payment.status)}
                      </div>
                      <div>
                        <h4 className="font-medium text-gray-900">
                          {payment.description || "Payment"}
                        </h4>
                        <div className="flex items-center space-x-4 text-sm text-gray-600 mt-1">
                          <span>
                            Transaction ID:{" "}
                            {payment.reference || payment._id.slice(-8)}
                          </span>
                          <span>
                            {new Date(payment.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-gray-900">
                        ₦{payment.amount.toLocaleString()}
                      </p>
                      <span
                        className={`inline-block px-2 py-1 rounded text-xs font-medium ${getStatusColor(
                          payment.status
                        )}`}
                      >
                        {payment.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Payment Help */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <h3 className="font-medium text-blue-900 mb-2">
            Payment Information
          </h3>
          <div className="text-sm text-blue-700 space-y-1">
            <p>• All payments are processed securely through Paystack</p>
            <p>• Payment confirmations are sent to your registered email</p>
            <p>• For payment issues, contact our admissions office</p>
            <p>
              • Refunds (if applicable) are processed within 5-7 business days
            </p>
          </div>
        </div>
      </div>
    </StudentLayout>
  );
};

export default StudentPayments;
