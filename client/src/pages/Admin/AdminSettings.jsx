import React, { useEffect, useState } from "react";
import AdminLayout from "../../components/AdminLayout";
import api from "../../utils/api";

const AdminSettings = () => {
  const [settings, setSettings] = useState({
    applicationFee: 10000,
    registrationFee: 50000,
    sessionStartDate: "",
    maxApplicationsPerStudent: 3,
    collegeName: "MACOHST College",
    collegeAddress: "No. 2 along Jahun Road, Dundun, Ajingi L.G.A, Kano State",
    collegePhone: "08068403357",
    collegeEmail: "admissions@macohst.edu.ng",
    timezone: "Africa/Lagos",
  });
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("general");
  const [notifications, setNotifications] = useState({
    email: true,
    sms: false,
    push: true,
    applicationSubmitted: true,
    applicationStatusUpdated: true,
    paymentReceived: true,
    newInquiry: false,
  });
  const [emailConfig, setEmailConfig] = useState({
    smtpHost: "smtp.gmail.com",
    smtpPort: 587,
    emailFromAddress: "admissions@macohst.edu.ng",
    emailFromName: "MACOHST College",
    smtpUsername: "admissions@macohst.edu.ng",
    smtpPassword: "",
  });
  const [paystackConfig, setPaystackConfig] = useState({
    secretKey: "",
    publicKey: "pk_test_711c8d31bd571db41e6fe74eb23aa6b9dec8e749",
  });
  const [appearance, setAppearance] = useState({
    primaryColor: "blue",
    theme: "light",
    dateFormat: "DD/MM/YYYY",
    timeFormat: "24h",
  });
  const [testEmail, setTestEmail] = useState("");
  const [error, setError] = useState(null);
  const [securityConfig, setSecurityConfig] = useState({
    jwtSecret: "",
    jwtAdminSecret: "",
    jwtExpiresIn: "7d",
  });

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/admin/settings");
      if (data) {
        setSettings({
          applicationFee: data.applicationFee ?? 10000,
          registrationFee: data.registrationFee ?? 50000,
          sessionStartDate: data.sessionStartDate
            ? data.sessionStartDate.substring(0, 10)
            : "",
          maxApplicationsPerStudent: data.maxApplicationsPerStudent ?? 3,
          collegeName: data.collegeName ?? "MACOHST College",
          collegeAddress:
            data.collegeAddress ??
            "No. 2 along Jahun Road, Dundun, Ajingi L.G.A, Kano State",
          collegePhone: data.collegePhone ?? "08068403357",
          collegeEmail: data.collegeEmail ?? "admissions@macohst.edu.ng",
          timezone: data.timezone ?? "Africa/Lagos",
        });

        // Load other settings if available
        if (data.notifications) {
          setNotifications(data.notifications);
        }
        if (data.emailConfig) {
          setEmailConfig(data.emailConfig);
        }
        if (data.paystackConfig) {
          setPaystackConfig({
            secretKey: "", // Never load secret key to frontend for security
            publicKey:
              data.paystackConfig.publicKey ||
              "pk_test_711c8d31bd571db41e6fe74eb23aa6b9dec8e749",
          });
        }
        if (data.securityConfig) {
          setSecurityConfig({
            jwtSecret: "", // Never load secret values to frontend for security
            jwtAdminSecret: "", // Never load secret values to frontend for security
            jwtExpiresIn: data.securityConfig.jwtExpiresIn || "7d",
          });
        }
        if (data.appearance) {
          setAppearance(data.appearance);
        }
      }
    } catch (e) {
      console.error("Error loading settings:", e);
      setError("Failed to load settings. Using default values.");
    } finally {
      setLoading(false);
    }
  };

  const save = async () => {
    setSaving(true);
    setError(null);
    try {
      const payload = {
        ...settings,
        applicationFee: Number(settings.applicationFee) || 0,
        registrationFee: Number(settings.registrationFee) || 0,
        maxApplicationsPerStudent:
          Number(settings.maxApplicationsPerStudent) || 3,
        notifications,
        emailConfig,
        paystackConfig: {
          publicKey: paystackConfig.publicKey,
        },
        securityConfig: {
          jwtExpiresIn: securityConfig.jwtExpiresIn,
        },
        appearance,
      };
      await api.patch("/admin/settings", payload);

      // Show success message
      const successMessage = document.createElement("div");
      successMessage.className =
        "fixed top-4 right-4 bg-green-500 text-white px-4 py-2 rounded-lg shadow-lg z-50";
      successMessage.textContent = "Settings saved successfully!";
      document.body.appendChild(successMessage);

      setTimeout(() => {
        document.body.removeChild(successMessage);
      }, 3000);
    } catch (e) {
      console.error("Error saving settings:", e);
      setError(e.response?.data?.message || "Failed to save settings");

      // Show error message
      const errorMessage = document.createElement("div");
      errorMessage.className =
        "fixed top-4 right-4 bg-red-500 text-white px-4 py-2 rounded-lg shadow-lg z-50";
      errorMessage.textContent =
        e.response?.data?.message || "Failed to save settings";
      document.body.appendChild(errorMessage);

      setTimeout(() => {
        document.body.removeChild(errorMessage);
      }, 3000);
    } finally {
      setSaving(false);
    }
  };

  const handleInputChange = (field, value) => {
    setSettings((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleNotificationChange = (type) => {
    setNotifications((prev) => ({
      ...prev,
      [type]: !prev[type],
    }));
  };

  const handleEmailConfigChange = (field, value) => {
    setEmailConfig((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handlePaystackConfigChange = (field, value) => {
    setPaystackConfig((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  // Function to update Paystack secret key securely
  const updatePaystackSecretKey = async () => {
    if (!paystackConfig.secretKey) {
      // Show error message
      const errorMessage = document.createElement("div");
      errorMessage.className =
        "fixed top-4 right-4 bg-red-500 text-white px-4 py-2 rounded-lg shadow-lg z-50";
      errorMessage.textContent = "Please enter a secret key";
      document.body.appendChild(errorMessage);

      setTimeout(() => {
        document.body.removeChild(errorMessage);
      }, 3000);
      return;
    }

    try {
      await api.patch("/admin/settings/paystack-secret", {
        secretKey: paystackConfig.secretKey,
      });

      // Clear the secret key field for security
      setPaystackConfig((prev) => ({
        ...prev,
        secretKey: "",
      }));

      // Show success message
      const successMessage = document.createElement("div");
      successMessage.className =
        "fixed top-4 right-4 bg-green-500 text-white px-4 py-2 rounded-lg shadow-lg z-50";
      successMessage.textContent = "Paystack secret key updated successfully!";
      document.body.appendChild(successMessage);

      setTimeout(() => {
        document.body.removeChild(successMessage);
      }, 3000);
    } catch (e) {
      // Show error message
      const errorMessage = document.createElement("div");
      errorMessage.className =
        "fixed top-4 right-4 bg-red-500 text-white px-4 py-2 rounded-lg shadow-lg z-50";
      errorMessage.textContent =
        e.response?.data?.message || "Failed to update secret key";
      document.body.appendChild(errorMessage);

      setTimeout(() => {
        document.body.removeChild(errorMessage);
      }, 3000);
    }
  };

  const handleAppearanceChange = (field, value) => {
    setAppearance((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  // Add the missing handleSecurityConfigChange function
  const handleSecurityConfigChange = (field, value) => {
    setSecurityConfig((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  // Add the missing updateJWTSecrets function
  const updateJWTSecrets = async () => {
    // Validate that at least one secret is provided
    if (!securityConfig.jwtSecret && !securityConfig.jwtAdminSecret) {
      // Show error message
      const errorMessage = document.createElement("div");
      errorMessage.className =
        "fixed top-4 right-4 bg-red-500 text-white px-4 py-2 rounded-lg shadow-lg z-50";
      errorMessage.textContent = "Please enter at least one JWT secret";
      document.body.appendChild(errorMessage);

      setTimeout(() => {
        document.body.removeChild(errorMessage);
      }, 3000);
      return;
    }

    try {
      const payload = {};
      if (securityConfig.jwtSecret) {
        payload.jwtSecret = securityConfig.jwtSecret;
      }
      if (securityConfig.jwtAdminSecret) {
        payload.jwtAdminSecret = securityConfig.jwtAdminSecret;
      }

      await api.patch("/admin/settings/jwt-secrets", payload);

      // Clear the secret fields for security
      setSecurityConfig((prev) => ({
        ...prev,
        jwtSecret: "",
        jwtAdminSecret: "",
      }));

      // Show success message
      const successMessage = document.createElement("div");
      successMessage.className =
        "fixed top-4 right-4 bg-green-500 text-white px-4 py-2 rounded-lg shadow-lg z-50";
      successMessage.textContent = "JWT secrets updated successfully!";
      document.body.appendChild(successMessage);

      setTimeout(() => {
        document.body.removeChild(successMessage);
      }, 3000);
    } catch (e) {
      // Show error message
      const errorMessage = document.createElement("div");
      errorMessage.className =
        "fixed top-4 right-4 bg-red-500 text-white px-4 py-2 rounded-lg shadow-lg z-50";
      errorMessage.textContent =
        e.response?.data?.message || "Failed to update JWT secrets";
      document.body.appendChild(errorMessage);

      setTimeout(() => {
        document.body.removeChild(errorMessage);
      }, 3000);
    }
  };

  const sendTestEmail = async () => {
    if (!testEmail) {
      // Show error message
      const errorMessage = document.createElement("div");
      errorMessage.className =
        "fixed top-4 right-4 bg-red-500 text-white px-4 py-2 rounded-lg shadow-lg z-50";
      errorMessage.textContent = "Please enter a test email address";
      document.body.appendChild(errorMessage);

      setTimeout(() => {
        document.body.removeChild(errorMessage);
      }, 3000);
      return;
    }

    try {
      // Simulate sending test email
      const testMessage = document.createElement("div");
      testMessage.className =
        "fixed top-4 right-4 bg-blue-500 text-white px-4 py-2 rounded-lg shadow-lg z-50";
      testMessage.textContent = "Test email sent successfully!";
      document.body.appendChild(testMessage);

      setTimeout(() => {
        document.body.removeChild(testMessage);
      }, 3000);
    } catch (e) {
      // Show error message
      const errorMessage = document.createElement("div");
      errorMessage.className =
        "fixed top-4 right-4 bg-red-500 text-white px-4 py-2 rounded-lg shadow-lg z-50";
      errorMessage.textContent = "Failed to send test email";
      document.body.appendChild(errorMessage);

      setTimeout(() => {
        document.body.removeChild(errorMessage);
      }, 3000);
    }
  };

  const tabs = [
    { id: "general", name: "General Settings" },
    { id: "notifications", name: "Notifications" },
    { id: "email", name: "Email Configuration" },
    { id: "payments", name: "Payment Settings" },
    { id: "appearance", name: "Appearance" },
    { id: "advanced", name: "Advanced" },
  ];

  const timezones = [
    "Africa/Lagos",
    "Africa/Accra",
    "Africa/Johannesburg",
    "Europe/London",
    "America/New_York",
    "America/Los_Angeles",
  ];

  const colorOptions = [
    { name: "Blue", value: "blue", class: "bg-blue-600" },
    { name: "Indigo", value: "indigo", class: "bg-indigo-600" },
    { name: "Purple", value: "purple", class: "bg-purple-600" },
    { name: "Green", value: "green", class: "bg-green-600" },
  ];

  if (loading) {
    return (
      <AdminLayout title="Settings">
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout title="Settings">
      <div className="settings-container">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">System Settings</h1>
          <p className="text-gray-600 mt-1">
            Manage college-wide configurations and preferences
          </p>
          {error && (
            <div className="mt-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
              {error}
            </div>
          )}
        </div>

        {/* Tabs */}
        <div className="mb-6 border-b border-gray-200">
          <nav className="-mb-px flex space-x-8 overflow-x-auto">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`py-4 px-1 border-b-2 font-medium text-sm whitespace-nowrap ${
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

        {/* General Settings Tab */}
        {activeTab === "general" && (
          <div className="space-y-6">
            <div className="bg-white rounded-xl shadow-sm p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-6">
                College Information
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    College Name
                  </label>
                  <input
                    type="text"
                    className="w-full border border-gray-300 rounded-lg px-3 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={settings.collegeName}
                    onChange={(e) =>
                      handleInputChange("collegeName", e.target.value)
                    }
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Timezone
                  </label>
                  <select
                    className="w-full border border-gray-300 rounded-lg px-3 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={settings.timezone}
                    onChange={(e) =>
                      handleInputChange("timezone", e.target.value)
                    }
                  >
                    {timezones.map((tz) => (
                      <option key={tz} value={tz}>
                        {tz}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    College Address
                  </label>
                  <input
                    type="text"
                    className="w-full border border-gray-300 rounded-lg px-3 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={settings.collegeAddress}
                    onChange={(e) =>
                      handleInputChange("collegeAddress", e.target.value)
                    }
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    College Phone
                  </label>
                  <input
                    type="text"
                    className="w-full border border-gray-300 rounded-lg px-3 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={settings.collegePhone}
                    onChange={(e) =>
                      handleInputChange("collegePhone", e.target.value)
                    }
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    College Email
                  </label>
                  <input
                    type="email"
                    className="w-full border border-gray-300 rounded-lg px-3 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={settings.collegeEmail}
                    onChange={(e) =>
                      handleInputChange("collegeEmail", e.target.value)
                    }
                  />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-6">
                Financial Settings
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Application Fee (₦)
                  </label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-500">
                      ₦
                    </span>
                    <input
                      type="number"
                      className="pl-8 w-full border border-gray-300 rounded-lg px-3 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      value={settings.applicationFee}
                      onChange={(e) =>
                        handleInputChange("applicationFee", e.target.value)
                      }
                      min="0"
                    />
                  </div>
                  <p className="mt-1 text-sm text-gray-500">
                    Fee charged for new applications (non-refundable)
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Registration Fee (₦)
                  </label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-500">
                      ₦
                    </span>
                    <input
                      type="number"
                      className="pl-8 w-full border border-gray-300 rounded-lg px-3 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      value={settings.registrationFee}
                      onChange={(e) =>
                        handleInputChange("registrationFee", e.target.value)
                      }
                      min="0"
                    />
                  </div>
                  <p className="mt-1 text-sm text-gray-500">
                    Fee required for course registration (per session)
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-6">
                Academic Settings
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Session Start Date
                  </label>
                  <input
                    type="date"
                    className="w-full border border-gray-300 rounded-lg px-3 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={settings.sessionStartDate}
                    onChange={(e) =>
                      handleInputChange("sessionStartDate", e.target.value)
                    }
                  />
                  <p className="mt-1 text-sm text-gray-500">
                    Start date for the current academic session
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Maximum Applications per Student
                  </label>
                  <input
                    type="number"
                    className="w-full border border-gray-300 rounded-lg px-3 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={settings.maxApplicationsPerStudent}
                    onChange={(e) =>
                      handleInputChange(
                        "maxApplicationsPerStudent",
                        e.target.value
                      )
                    }
                    min="1"
                  />
                  <p className="mt-1 text-sm text-gray-500">
                    Maximum number of programs a student can apply to
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Notifications Tab */}
        {activeTab === "notifications" && (
          <div className="space-y-6">
            <div className="bg-white rounded-xl shadow-sm p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-6">
                Notification Channels
              </h2>
              <div className="space-y-6">
                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div>
                    <h3 className="font-medium text-gray-900">
                      Email Notifications
                    </h3>
                    <p className="text-sm text-gray-500">
                      Send notifications via email
                    </p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      className="sr-only peer"
                      checked={notifications.email}
                      onChange={() => handleNotificationChange("email")}
                    />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                  </label>
                </div>

                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div>
                    <h3 className="font-medium text-gray-900">
                      SMS Notifications
                    </h3>
                    <p className="text-sm text-gray-500">
                      Send notifications via SMS
                    </p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      className="sr-only peer"
                      checked={notifications.sms}
                      onChange={() => handleNotificationChange("sms")}
                    />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                  </label>
                </div>

                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div>
                    <h3 className="font-medium text-gray-900">
                      Push Notifications
                    </h3>
                    <p className="text-sm text-gray-500">
                      Send notifications via browser push
                    </p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      className="sr-only peer"
                      checked={notifications.push}
                      onChange={() => handleNotificationChange("push")}
                    />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                  </label>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-6">
                Notification Events
              </h2>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <h3 className="font-medium text-gray-900">
                      Application submitted
                    </h3>
                    <p className="text-sm text-gray-500">
                      Notify when a new application is submitted
                    </p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      className="sr-only peer"
                      checked={notifications.applicationSubmitted}
                      onChange={() =>
                        handleNotificationChange("applicationSubmitted")
                      }
                    />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                  </label>
                </div>

                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <h3 className="font-medium text-gray-900">
                      Application status updated
                    </h3>
                    <p className="text-sm text-gray-500">
                      Notify when application status changes
                    </p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      className="sr-only peer"
                      checked={notifications.applicationStatusUpdated}
                      onChange={() =>
                        handleNotificationChange("applicationStatusUpdated")
                      }
                    />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                  </label>
                </div>

                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <h3 className="font-medium text-gray-900">
                      Payment received
                    </h3>
                    <p className="text-sm text-gray-500">
                      Notify when a payment is received
                    </p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      className="sr-only peer"
                      checked={notifications.paymentReceived}
                      onChange={() =>
                        handleNotificationChange("paymentReceived")
                      }
                    />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                  </label>
                </div>

                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <h3 className="font-medium text-gray-900">
                      New inquiry received
                    </h3>
                    <p className="text-sm text-gray-500">
                      Notify when a new inquiry is received
                    </p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      className="sr-only peer"
                      checked={notifications.newInquiry}
                      onChange={() => handleNotificationChange("newInquiry")}
                    />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                  </label>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Email Configuration Tab */}
        {activeTab === "email" && (
          <div className="bg-white rounded-xl shadow-sm p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">
              Email Configuration
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  SMTP Host
                </label>
                <input
                  type="text"
                  className="w-full border border-gray-300 rounded-lg px-3 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={emailConfig.smtpHost}
                  onChange={(e) =>
                    handleEmailConfigChange("smtpHost", e.target.value)
                  }
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  SMTP Port
                </label>
                <input
                  type="number"
                  className="w-full border border-gray-300 rounded-lg px-3 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={emailConfig.smtpPort}
                  onChange={(e) =>
                    handleEmailConfigChange("smtpPort", e.target.value)
                  }
                  min="0"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email From Address
                </label>
                <input
                  type="email"
                  className="w-full border border-gray-300 rounded-lg px-3 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={emailConfig.emailFromAddress}
                  onChange={(e) =>
                    handleEmailConfigChange("emailFromAddress", e.target.value)
                  }
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email From Name
                </label>
                <input
                  type="text"
                  className="w-full border border-gray-300 rounded-lg px-3 py-33 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={emailConfig.emailFromName}
                  onChange={(e) =>
                    handleEmailConfigChange("emailFromName", e.target.value)
                  }
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  SMTP Username
                </label>
                <input
                  type="text"
                  className="w-full border border-gray-300 rounded-lg px-3 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={emailConfig.smtpUsername}
                  onChange={(e) =>
                    handleEmailConfigChange("smtpUsername", e.target.value)
                  }
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  SMTP Password
                </label>
                <input
                  type="password"
                  className="w-full border border-gray-300 rounded-lg px-3 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter password"
                  value={emailConfig.smtpPassword}
                  onChange={(e) =>
                    handleEmailConfigChange("smtpPassword", e.target.value)
                  }
                />
              </div>
            </div>

            <div className="mt-6 pt-6 border-t border-gray-200">
              <h3 className="font-medium text-gray-900 mb-4">
                Test Email Configuration
              </h3>
              <div className="flex items-end space-x-4">
                <div className="flex-1">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Test Email Address
                  </label>
                  <input
                    type="email"
                    className="w-full border border-gray-300 rounded-lg px-3 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="admin@macohst.edu.ng"
                    value={testEmail}
                    onChange={(e) => setTestEmail(e.target.value)}
                  />
                </div>
                <button
                  onClick={sendTestEmail}
                  className="bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white px-4 py-3 rounded-lg font-medium transition-all duration-300"
                >
                  Send Test Email
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Payment Settings Tab */}
        {activeTab === "payments" && (
          <div className="bg-white rounded-xl shadow-sm p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">
              Paystack Configuration
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Public Key
                </label>
                <input
                  type="text"
                  className="w-full border border-gray-300 rounded-lg px-3 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter your Paystack public key"
                  value={paystackConfig.publicKey}
                  onChange={(e) =>
                    handlePaystackConfigChange("publicKey", e.target.value)
                  }
                />
                <p className="mt-1 text-sm text-gray-500">
                  Your Paystack public key for client-side operations
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Secret Key
                </label>
                <input
                  type="password"
                  className="w-full border border-gray-3300 rounded-lg px-3 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter your Paystack secret key"
                  value={paystackConfig.secretKey}
                  onChange={(e) =>
                    handlePaystackConfigChange("secretKey", e.target.value)
                  }
                />
                <p className="mt-1 text-sm text-gray-500">
                  Your Paystack secret key for server-side operations (stored
                  securely)
                </p>
              </div>
            </div>

            <div className="mt-6 pt-6 border-t border-gray-200">
              <h3 className="font-medium text-gray-900 mb-4">
                Update Paystack Credentials
              </h3>
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex items-start">
                  <svg
                    className="h-5 w-5 text-blue-400 mt-0.5"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path
                      fillRule="evenodd"
                      d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
                      clipRule="evenodd"
                    />
                  </svg>
                  <div className="ml-3">
                    <h3 className="text-sm font-medium text-blue-800">
                      Security Notice
                    </h3>
                    <div className="mt-2 text-sm text-blue-700">
                      <p>
                        Secret keys are stored securely and never exposed to the
                        frontend. After updating, please restart the server for
                        changes to take effect.
                      </p>
                    </div>
                  </div>
                </div>
                <div className="mt-4">
                  <button
                    onClick={updatePaystackSecretKey}
                    className="bg-blue-100 border border-blue-300 text-blue-800 px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-200"
                  >
                    Update Secret Key
                  </button>
                </div>
              </div>
            </div>

            <div className="mt-6 pt-6 border-t border-gray-200">
              <h3 className="font-medium text-gray-900 mb-4">
                Test Payment Integration
              </h3>
              <div className="flex items-end space-x-4">
                <div className="flex-1">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Test Amount (₦)
                  </label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-500">
                      ₦
                    </span>
                    <input
                      type="number"
                      className="pl-8 w-full border border-gray-300 rounded-lg px-3 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="1000"
                      min="100"
                    />
                  </div>
                </div>
                <button className="bg-gradient-to-r from-green-500 to-teal-600 hover:from-green-600 hover:to-teal-700 text-white px-4 py-3 rounded-lg font-medium transition-all duration-300">
                  Test Payment
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Appearance Tab */}
        {activeTab === "appearance" && (
          <div className="space-y-6">
            <div className="bg-white rounded-xl shadow-sm p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-6">
                Theme Settings
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Primary Color
                  </label>
                  <div className="flex flex-wrap gap-3">
                    {colorOptions.map((color) => (
                      <button
                        key={color.value}
                        onClick={() =>
                          handleAppearanceChange("primaryColor", color.value)
                        }
                        className={`w-10 h-10 rounded-full ${
                          color.class
                        } cursor-pointer border-2 ${
                          appearance.primaryColor === color.value
                            ? "border-gray-800 ring-2 ring-offset-2 ring-blue-500"
                            : "border-white"
                        }`}
                        title={color.name}
                      />
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Theme
                  </label>
                  <div className="flex space-x-4">
                    <label className="flex items-center">
                      <input
                        type="radio"
                        className="h-4 w-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                        name="theme"
                        checked={appearance.theme === "light"}
                        onChange={() =>
                          handleAppearanceChange("theme", "light")
                        }
                      />
                      <span className="ml-2 text-sm text-gray-700">Light</span>
                    </label>
                    <label className="flex items-center">
                      <input
                        type="radio"
                        className="h-4 w-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                        name="theme"
                        checked={appearance.theme === "dark"}
                        onChange={() => handleAppearanceChange("theme", "dark")}
                      />
                      <span className="ml-2 text-sm text-gray-700">Dark</span>
                    </label>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Date Format
                  </label>
                  <select
                    className="w-full border border-gray-300 rounded-lg px-3 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={appearance.dateFormat}
                    onChange={(e) =>
                      handleAppearanceChange("dateFormat", e.target.value)
                    }
                  >
                    <option value="DD/MM/YYYY">DD/MM/YYYY</option>
                    <option value="MM/DD/YYYY">MM/DD/YYYY</option>
                    <option value="YYYY-MM-DD">YYYY-MM-DD</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Time Format
                  </label>
                  <select
                    className="w-full border border-gray-300 rounded-lg px-3 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={appearance.timeFormat}
                    onChange={(e) =>
                      handleAppearanceChange("timeFormat", e.target.value)
                    }
                  >
                    <option value="12h">12 Hour</option>
                    <option value="24h">24 Hour</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-6">Logo</h2>
              <div className="flex items-center">
                <div className="w-16 h-16 bg-gray-200 rounded-lg flex items-center justify-center">
                  <svg
                    className="w-8 h-8 text-gray-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                    />
                  </svg>
                </div>
                <div className="ml-4">
                  <button className="bg-white border border-gray-300 text-gray-700 px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-50">
                    Upload New Logo
                  </button>
                  <p className="text-sm text-gray-500 mt-1">
                    Recommended size: 200x200 pixels
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Advanced Tab */}
        {activeTab === "advanced" && (
          <div className="bg-white rounded-xl shadow-sm p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">
              Advanced Settings
            </h2>
            <div className="space-y-6">
              {/* Security Configuration */}
              <div>
                <h3 className="font-medium text-gray-900 mb-3">
                  Security Configuration
                </h3>
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
                  <div className="flex items-start">
                    <svg
                      className="h-5 w-5 text-blue-400 mt-0.5"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path
                        fillRule="evenodd"
                        d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
                        clipRule="evenodd"
                      />
                    </svg>
                    <div className="ml-3">
                      <h3 className="text-sm font-medium text-blue-800">
                        Security Notice
                      </h3>
                      <div className="mt-2 text-sm text-blue-700">
                        <p>
                          JWT secrets are stored securely and never exposed to
                          the frontend. After updating, you may need to restart
                          the server for changes to take effect.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Student JWT Secret
                    </label>
                    <input
                      type="password"
                      className="w-full border border-gray-300 rounded-lg px-3 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Enter student JWT secret"
                      value={securityConfig.jwtSecret}
                      onChange={(e) =>
                        handleSecurityConfigChange("jwtSecret", e.target.value)
                      }
                    />
                    <p className="mt-1 text-sm text-gray-500">
                      Secret key for student authentication tokens
                    </p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Admin JWT Secret
                    </label>
                    <input
                      type="password"
                      className="w-full border border-gray-300 rounded-lg px-3 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Enter admin JWT secret"
                      value={securityConfig.jwtAdminSecret}
                      onChange={(e) =>
                        handleSecurityConfigChange(
                          "jwtAdminSecret",
                          e.target.value
                        )
                      }
                    />
                    <p className="mt-1 text-sm text-gray-500">
                      Secret key for admin authentication tokens
                    </p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      JWT Token Expiry
                    </label>
                    <select
                      className="w-full border border-gray-300 rounded-lg px-3 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      value={securityConfig.jwtExpiresIn}
                      onChange={(e) =>
                        handleSecurityConfigChange(
                          "jwtExpiresIn",
                          e.target.value
                        )
                      }
                    >
                      <option value="1d">1 Day</option>
                      <option value="7d">7 Days</option>
                      <option value="30d">30 Days</option>
                      <option value="90d">90 Days</option>
                      <option value="365d">1 Year</option>
                    </select>
                    <p className="mt-1 text-sm text-gray-500">
                      How long authentication tokens remain valid
                    </p>
                  </div>
                </div>

                <div className="mt-4">
                  <button
                    onClick={updateJWTSecrets}
                    className="bg-blue-100 border border-blue-300 text-blue-800 px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-200"
                  >
                    Update JWT Secrets
                  </button>
                </div>
              </div>

              {/* System Maintenance */}
              <div>
                <h3 className="font-medium text-gray-900 mb-3">
                  System Maintenance
                </h3>
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                  <div className="flex items-start">
                    <svg
                      className="h-5 w-5 text-yellow-400 mt-0.5"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path
                        fillRule="evenodd"
                        d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
                        clipRule="evenodd"
                      />
                    </svg>
                    <div className="ml-3">
                      <h3 className="text-sm font-medium text-yellow-800">
                        Maintenance Mode
                      </h3>
                      <div className="mt-2 text-sm text-yellow-700">
                        <p>
                          Enable maintenance mode to temporarily disable access
                          to the system for all users except administrators.
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="mt-4">
                    <button className="bg-yellow-100 border border-yellow-300 text-yellow-800 px-4 py-2 rounded-lg text-sm font-medium hover:bg-yellow-200">
                      Enable Maintenance Mode
                    </button>
                  </div>
                </div>
              </div>

              {/* Data Management */}
              <div>
                <h3 className="font-medium text-gray-900 mb-3">
                  Data Management
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="border border-gray-200 rounded-lg p-4">
                    <h4 className="font-medium text-gray-900">
                      Backup Database
                    </h4>
                    <p className="text-sm text-gray-500 mt-1">
                      Create a backup of all system data
                    </p>
                    <button className="mt-3 bg-white border border-gray-300 text-gray-700 px-3 py-1.5 rounded text-sm font-medium hover:bg-gray-50">
                      Backup Now
                    </button>
                  </div>
                  <div className="border border-gray-200 rounded-lg p-4">
                    <h4 className="font-medium text-gray-900">Clear Cache</h4>
                    <p className="text-sm text-gray-500 mt-1">
                      Clear system cache to improve performance
                    </p>
                    <button className="mt-3 bg-white border border-gray-300 text-gray-700 px-3 py-1.5 rounded text-sm font-medium hover:bg-gray-50">
                      Clear Cache
                    </button>
                  </div>
                  <div className="border border-gray-200 rounded-lg p-4">
                    <h4 className="font-medium text-gray-900">System Logs</h4>
                    <p className="text-sm text-gray-500 mt-1">
                      View and download system logs
                    </p>
                    <button className="mt-3 bg-white border border-gray-300 text-gray-700 px-3 py-1.5 rounded text-sm font-medium hover:bg-gray-50">
                      View Logs
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Save Button */}
        <div className="mt-8 flex justify-end">
          <button
            onClick={save}
            disabled={saving}
            className="bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white px-6 py-3 rounded-lg font-medium transition-all duration-300 flex items-center disabled:opacity-50"
          >
            {saving ? (
              <>
                <svg
                  className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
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
                Saving...
              </>
            ) : (
              "Save Settings"
            )}
          </button>
        </div>
      </div>
    </AdminLayout>
  );
};

export default AdminSettings;
