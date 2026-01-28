import { useState } from "react";
import { applicationsAPI } from "../utils/api";
import Layout from "../components/Layout";

const ApplicationStatus = () => {
  const [searchData, setSearchData] = useState({
    applicationId: "",
    email: "",
    phone: "",
  });
  const [application, setApplication] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const handleInputChange = (e) => {
    setSearchData({
      ...searchData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");
    setApplication(null);

    // Check if at least one field is filled
    if (!searchData.applicationId && !searchData.email && !searchData.phone) {
      setError(
        "Please provide at least one of: Application ID, Email, or Phone Number"
      );
      setIsLoading(false);
      return;
    }

    try {
      const response = await applicationsAPI.checkStatus(searchData);
      setApplication(response.data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Error searching for application. Please try again."
      );
    } finally {
      setIsLoading(false);
    }
  };

  const StatusBadge = ({ status }) => {
    const statusConfig = {
      pending: { color: "bg-gray-100 text-gray-800", text: "Pending Review" },
      "under-review": {
        color: "bg-yellow-100 text-yellow-800",
        text: "Under Review",
      },
      accepted: { color: "bg-green-100 text-green-800", text: "Accepted" },
      rejected: { color: "bg-red-100 text-red-800", text: "Not Accepted" },
    };

    const config = statusConfig[status] || statusConfig.pending;

    return (
      <span
        className={`px-3 py-1 text-sm font-semibold rounded-full ${config.color}`}
      >
        {config.text}
      </span>
    );
  };

  return (
    <Layout>
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="bg-white rounded-xl shadow-md p-6">
          <h1 className="text-2xl font-bold text-center mb-6">
            Check Application Status
          </h1>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
            <p className="text-blue-800 text-sm">
              <span className="font-semibold">Note:</span> You can check your
              application status using any of the following: Application ID,
              Email Address, or Phone Number. You don't need to provide all
              three.
            </p>
          </div>

          <form onSubmit={handleSearch} className="space-y-4 mb-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Application ID
                </label>
                <input
                  type="text"
                  name="applicationId"
                  value={searchData.applicationId}
                  onChange={handleInputChange}
                  className="input-field"
                  placeholder="Enter your application ID"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  name="email"
                  value={searchData.email}
                  onChange={handleInputChange}
                  className="input-field"
                  placeholder="Enter your email"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Phone Number
              </label>
              <input
                type="tel"
                name="phone"
                value={searchData.phone}
                onChange={handleInputChange}
                className="input-field"
                placeholder="Enter your phone number"
              />
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full btn-primary disabled:opacity-50"
            >
              {isLoading ? "Searching..." : "Check Status"}
            </button>
          </form>

          {error && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
              {error}
            </div>
          )}

          {application && (
            <div className="border-t pt-6">
              <h2 className="text-xl font-semibold mb-4">
                Application Details
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <h4 className="text-sm font-medium text-gray-500">
                      Application ID
                    </h4>
                    <p className="text-sm">{application._id}</p>
                  </div>

                  <div>
                    <h4 className="text-sm font-medium text-gray-500">
                      Applicant Name
                    </h4>
                    <p className="text-sm">
                      {application.surname} {application.otherNames}
                    </p>
                  </div>

                  <div>
                    <h4 className="text-sm font-medium text-gray-500">Email</h4>
                    <p className="text-sm">{application.email}</p>
                  </div>

                  <div>
                    <h4 className="text-sm font-medium text-gray-500">Phone</h4>
                    <p className="text-sm">{application.phone}</p>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <h4 className="text-sm font-medium text-gray-500">
                      Application Status
                    </h4>
                    <div className="mt-1">
                      <StatusBadge status={application.status} />
                    </div>
                  </div>

                  <div>
                    <h4 className="text-sm font-medium text-gray-500">
                      Program Choices
                    </h4>
                    <ul className="text-sm list-disc list-inside">
                      {application.programChoices.map((choice, index) => (
                        <li key={index}>{choice}</li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <h4 className="text-sm font-medium text-gray-500">
                      Application Date
                    </h4>
                    <p className="text-sm">
                      {new Date(
                        application.applicationDate
                      ).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              </div>

              {application.status === "accepted" && (
                <div className="mt-6 p-4 bg-green-50 border border-green-200 rounded-lg">
                  <h4 className="font-semibold text-green-800 mb-2">
                    Congratulations!
                  </h4>
                  <p className="text-green-700 text-sm">
                    Your application has been accepted. You will receive further
                    instructions via email within the next 7 working days.
                    Please check your email regularly.
                  </p>
                </div>
              )}

              {application.status === "rejected" && (
                <div className="mt-6 p-4 bg-red-50 border border-red-200 rounded-lg">
                  <h4 className="font-semibold text-red-800 mb-2">
                    Application Update
                  </h4>
                  <p className="text-red-700 text-sm">
                    We regret to inform you that your application was not
                    successful at this time. You may contact the admissions
                    office for more information.
                  </p>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="mt-8 bg-white rounded-xl shadow-md p-6">
          <h3 className="text-xl font-semibold mb-4">Need Help?</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-medium text-gray-900 mb-2">
                Contact Admissions Office
              </h4>
              <p className="text-sm text-gray-600">
                Email: admissions@macohst.edu.ng
                <br />
                Phone: 08068403357, 0705 748 7450
                <br />
                Hours: Mon-Fri, 8:00 AM - 4:00 PM
              </p>
            </div>

            <div>
              <h4 className="font-medium text-gray-900 mb-2">
                Application Process
              </h4>
              <p className="text-sm text-gray-600">
                Applications typically take 2-3 weeks to process. You'll receive
                email notifications at each stage of the review process.
              </p>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default ApplicationStatus;
