import { useState } from "react";
import { paymentsAPI } from "../utils/api";

const PaymentButton = ({
  applicationId,
  email,
  amount,
  onSuccess,
  onError,
}) => {
  const [isLoading, setIsLoading] = useState(false);
  const [paymentUrl, setPaymentUrl] = useState("");
  const [error, setError] = useState("");

  const handlePayment = async () => {
    setIsLoading(true);
    setError("");
    try {
      const response = await paymentsAPI.initialize(applicationId, email);

      if (response.data.authorizationUrl) {
        setPaymentUrl(response.data.authorizationUrl);
        // Redirect to Paystack
        window.location.href = response.data.authorizationUrl;
      } else {
        throw new Error("No payment URL received");
      }
    } catch (error) {
      console.error("Payment initialization error:", error);
      const errorMessage =
        error.response?.data?.message ||
        error.response?.data?.error ||
        "Failed to initialize payment. Please check your internet connection and try again.";
      setError(errorMessage);
      onError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div>
      <button
        onClick={handlePayment}
        disabled={isLoading}
        className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg font-medium disabled:opacity-50"
      >
        {isLoading ? "Processing..." : `Pay Application Fee - ₦${amount}`}
      </button>

      {error && (
        <div className="mt-4 p-3 bg-red-100 text-red-700 rounded-lg">
          <p className="font-medium">Payment Error:</p>
          <p>{error}</p>
        </div>
      )}

      {paymentUrl && (
        <div className="mt-4 text-sm text-gray-600">
          <p>Redirecting to payment gateway...</p>
          <p className="text-xs">
            If you are not redirected automatically,
            <a href={paymentUrl} className="text-blue-600 hover:underline ml-1">
              click here
            </a>
          </p>
        </div>
      )}
    </div>
  );
};

export default PaymentButton;
