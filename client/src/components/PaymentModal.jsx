import { useEffect, useState } from "react";
import { paymentsAPI } from "../utils/api";

const PaymentModal = ({ application, onSuccess, onError, onClose }) => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [selectedMethod, setSelectedMethod] = useState("card");
  const [fees, setFees] = useState({ applicationFee: 0, registrationFee: 0 });

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch(`${import.meta.env.VITE_API_URL}/payments/fees`);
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
  }, []);

  const handlePayment = async () => {
    if (!application) return;

    setIsProcessing(true);
    try {
      // Initialize payment with Paystack
      const response = await paymentsAPI.initialize({
        applicationId: application.id,
        email: application.email,
        amount: application.amount,
      });

      if (response.data.authorizationUrl) {
        // Redirect to Paystack payment page
        window.location.href = response.data.authorizationUrl;
      } else {
        throw new Error("Failed to initialize payment");
      }
    } catch (error) {
      console.error("Payment error:", error);
      onError(error.response?.data?.message || "Payment initialization failed");
      setIsProcessing(false);
    }
  };

  const paymentMethods = [
    { id: "card", name: "Credit/Debit Card", icon: "💳" },
    { id: "transfer", name: "Bank Transfer", icon: "📱" },
    { id: "ussd", name: "USSD", icon: "🏦" },
  ];

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-xl max-w-md w-full">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
          <h3 className="text-xl font-semibold text-gray-900">Payment</h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        {/* Body */}
        <div className="px-6 py-4">
          {/* Application Summary */}
          <div className="bg-gray-50 rounded-lg p-4 mb-6">
            <h4 className="font-semibold text-gray-900 mb-2">
              Application Summary
            </h4>
            <div className="space-y-1 text-sm text-gray-600">
              <p>
                <span className="font-medium">Name:</span> {application.name}
              </p>
              <p>
                <span className="font-medium">Program:</span>{" "}
                {application.program}
              </p>
              <p>
                <span className="font-medium">Application ID:</span>{" "}
                {application.id}
              </p>
            </div>
          </div>

          {/* Amount */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6 text-center">
            <p className="text-sm text-blue-700 mb-1">Application Fee</p>
            <p className="text-3xl font-bold text-blue-900">₦{fees.applicationFee.toLocaleString()}</p>
          </div>

          {/* Payment Methods */}
          <div className="mb-6">
            <h4 className="font-semibold text-gray-900 mb-3">
              Select Payment Method
            </h4>
            <div className="space-y-2">
              {paymentMethods.map((method) => (
                <label
                  key={method.id}
                  className={`flex items-center p-3 border-2 rounded-lg cursor-pointer transition-colors ${
                    selectedMethod === method.id
                      ? "border-primary-500 bg-primary-50"
                      : "border-gray-200 hover:border-gray-300"
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value={method.id}
                    checked={selectedMethod === method.id}
                    onChange={(e) => setSelectedMethod(e.target.value)}
                    className="text-primary-600 focus:ring-primary-500"
                  />
                  <span className="ml-3 text-lg mr-2">{method.icon}</span>
                  <span className="text-sm font-medium">{method.name}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Security Notice */}
          <div className="bg-green-50 border border-green-200 rounded-lg p-3 mb-6">
            <div className="flex items-center">
              <span className="text-green-600 mr-2">🔒</span>
              <p className="text-xs text-green-700">
                Your payment is secure and encrypted. We use Paystack for secure
                payment processing.
              </p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-gray-200 bg-gray-50 rounded-b-xl">
          <div className="flex space-x-3">
            <button
              onClick={onClose}
              className="flex-1 px-4 py-2 text-gray-700 bg-gray-200 rounded-lg hover:bg-gray-300 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handlePayment}
              disabled={isProcessing}
              className="flex-1 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {isProcessing ? "Processing..." : "Pay Now"}
            </button>
          </div>
          <p className="text-xs text-gray-500 text-center mt-3">
            By proceeding, you agree to our Terms of Service and Privacy Policy
          </p>
        </div>
      </div>
    </div>
  );
};

export default PaymentModal;
