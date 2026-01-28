import { useState, useCallback, useEffect } from "react";
import { applicationsAPI, paymentsAPI } from "../utils/api";
import Layout from "../components/Layout";

const Admissions = () => {
  const [formData, setFormData] = useState({
    // Personal Information
    surname: "",
    otherNames: "",
    dateOfBirth: "",
    maritalStatus: "",
    stateOfOrigin: "",
    lgaOfOrigin: "",
    permanentAddress: "",
    nextOfKin: "",
    nextOfKinPhone: "",
    nextOfKinAddress: "",
    email: "",
    phone: "",

    // Examination Results
    examinationResults: [
      { id: 1, subject: "", grade: "", year: "", centerNo: "", examNo: "" },
    ],
    additionalResults: [
      { id: 2, subject: "", grade: "", year: "", centerNo: "", examNo: "" },
    ],

    // Program Choices
    programChoices: [],

    // Employment Information
    employed: false,
    employer: "",
    employerAddress: "",

    // Documents
    documents: {
      birthCertificate: false,
      primarySchoolCertificate: false,
      statementOfResults: false,
      testimonial: false,
    },
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitMessage, setSubmitMessage] = useState("");
  const [application, setApplication] = useState(null);
  const [showPayment, setShowPayment] = useState(false);
  const [fees, setFees] = useState({
    applicationFee: 0,
    registrationFee: 0,
    applicationFeeActive: true,
  });
  const [lockedEmail, setLockedEmail] = useState("");

  useEffect(() => {
    // Load fees from server settings
    (async () => {
      try {
        const res = await fetch(
          `${import.meta.env.VITE_API_URL}/payments/fees`
        );
        const json = await res.json();
        if (json?.status === "success" && json.data) {
          setFees({
            applicationFee: json.data.applicationFee || 0,
            registrationFee: json.data.registrationFee || 0,
            applicationFeeActive: json.data.applicationFeeActive !== false,
          });
        }
      } catch (e) {
        // Non-blocking
        console.warn("Failed to load fees", e);
      }
    })();
    // If student is logged in, lock email (and optionally phone) to their account
    try {
      const studentStr = localStorage.getItem("student");
      if (studentStr) {
        const student = JSON.parse(studentStr);
        setLockedEmail(student.email || "");
        setFormData((prev) => ({
          ...prev,
          email: student.email || prev.email,
          phone: student.phone || prev.phone,
        }));
      }
    } catch {}
  }, []);

  const programs = [
    "Community Health Extension Worker (CHEW)",
    "Environmental Health Technology",
    "Health Information Management Technology",
    "Medical Laboratory Technology",
    "Public Health Technology",
    "Dental Therapy",
    "Dental Surgery Technology",
    "Anesthetic Technology",
    "X-ray Technician",
    "Nutrition and Dietetic",
  ];

  // Handle input changes with proper state management
  const handleInputChange = useCallback((e) => {
    const { name, value, type, checked } = e.target;

    if (name.startsWith("documents.")) {
      const docField = name.split(".")[1];
      setFormData((prev) => ({
        ...prev,
        documents: {
          ...prev.documents,
          [docField]: checked,
        },
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        [name]: type === "checkbox" ? checked : value,
      }));
    }
  }, []);

  // Handle program selection
  const handleProgramChange = useCallback((program) => {
    setFormData((prev) => {
      const choices = [...prev.programChoices];
      if (choices.includes(program)) {
        return {
          ...prev,
          programChoices: choices.filter((p) => p !== program),
        };
      } else if (choices.length < 3) {
        return { ...prev, programChoices: [...choices, program] };
      }
      return prev;
    });
  }, []);

  // Add examination result row
  const addResultRow = useCallback((type) => {
    const newId = Date.now(); // Use timestamp for unique ID
    setFormData((prev) => ({
      ...prev,
      [type]: [
        ...prev[type],
        {
          id: newId,
          subject: "",
          grade: "",
          year: "",
          centerNo: "",
          examNo: "",
        },
      ],
    }));
  }, []);

  // Remove examination result row
  const removeResultRow = useCallback((type, id) => {
    setFormData((prev) => ({
      ...prev,
      [type]: prev[type].filter((result) => result.id !== id),
    }));
  }, []);

  // Handle examination result changes
  const handleResultChange = useCallback((type, resultId, field, value) => {
    setFormData((prev) => ({
      ...prev,
      [type]: prev[type].map((result) =>
        result.id === resultId ? { ...result, [field]: value } : result
      ),
    }));
  }, []);

  // Handle form submission
  const handleSubmit = useCallback(
    async (e) => {
      e.preventDefault();
      setIsSubmitting(true);
      setSubmitMessage("");

      try {
        const response = await applicationsAPI.create(formData);
        setApplication(response.data);
        setShowPayment(true);
        setSubmitMessage(
          "Application submitted successfully! Please proceed with payment."
        );

        // Initialize payment session immediately using the simpler method
        try {
          const init = await paymentsAPI.initialize(
            response.data._id,
            response.data.email
          );
          const authUrl =
            init?.data?.authorizationUrl ||
            init?.data?.data?.authorization_url ||
            init?.data?.authorization_url;
          if (authUrl) {
            window.location.href = authUrl;
          }
        } catch (e) {
          console.warn("Payment init failed:", e.response?.data || e.message);
          // If payment initialization fails, show a message but don't block the application
          setSubmitMessage(
            "Application submitted successfully! Please contact admissions office for payment details."
          );
        }
      } catch (error) {
        console.error("Application submission error:", error);
        setSubmitMessage(
          error.response?.data?.message ||
            "Failed to submit application. Please try again."
        );
      } finally {
        setIsSubmitting(false);
      }
    },
    [formData]
  );

  // Simple form without steps
  if (showPayment && application) {
    return (
      <Layout>
        <div className="container mx-auto px-4 py-8 max-w-2xl">
          <div className="bg-white rounded-xl shadow-md p-8">
            <div className="text-center mb-8">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg
                  className="w-8 h-8 text-green-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">
                Application Submitted Successfully
              </h2>
              <p className="text-gray-600">
                Your application has been received.
              </p>
            </div>

            <div className="bg-gray-50 p-6 rounded-lg mb-6">
              <h3 className="text-lg font-semibold mb-4">
                Application Summary
              </h3>
              <div className="grid grid-cols-2 gap-4 text-left">
                <div>
                  <p className="text-sm text-gray-600">Application ID</p>
                  <p className="font-medium">{application._id}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Name</p>
                  <p className="font-medium">
                    {application.surname} {application.otherNames}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Program Choices</p>
                  <p className="font-medium">
                    {application.programChoices.join(", ")}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Email</p>
                  <p className="font-medium">{application.email}</p>
                </div>
              </div>

              <div className="mt-4 p-4 rounded border  ">
                {fees.applicationFeeActive ? (
                  <div className="bg-blue-50 border-blue-200 p-2 rounded">
                    <p className="text-blue-800 font-medium">
                      Application Fee: ₦{fees.applicationFee.toLocaleString()}{" "}
                      (covers up to 3 program choices)
                    </p>
                    <p className="text-blue-700 text-sm mt-1">
                      This fee allows you to apply to multiple programs. After
                      review, you will be assigned to one program.
                    </p>
                  </div>
                ) : (
                  <div className="bg-yellow-50 border-yellow-200 p-2 rounded">
                    <p className="text-yellow-800 font-medium">
                      Application fee payments are currently not active.
                    </p>
                    <p className="text-yellow-700 text-sm mt-1">
                      Please check back later or contact admissions.
                    </p>
                  </div>
                )}
              </div>
            </div>

            <div className="text-center">
              <button
                onClick={async () => {
                  try {
                    // Use the simpler payment initialization method
                    const init = await paymentsAPI.initialize(
                      application._id,
                      application.email
                    );

                    const authUrl =
                      init?.data?.authorizationUrl ||
                      init?.data?.data?.authorization_url ||
                      init?.data?.authorization_url;
                    if (authUrl) {
                      window.location.href = authUrl;
                    } else if (init.data?.reference) {
                      window.location.href = `https://checkout.paystack.com/${init.data.reference}`;
                    }
                  } catch (e) {
                    alert(
                      e.response?.data?.message ||
                        "Failed to initialize payment. Please contact admissions office."
                    );
                  }
                }}
                className="bg-green-600 hover:bg-green-700 text-white px-8 py-4 rounded-lg font-medium text-lg transition-colors"
                disabled={!fees.applicationFeeActive}
              >
                {fees.applicationFeeActive
                  ? `Pay Application Fee - ₦${fees.applicationFee.toLocaleString()}`
                  : "Application Fee Unavailable"}
              </button>

              <p className="text-sm text-gray-500 mt-4">
                By proceeding with payment, you agree to our terms and
                conditions. You'll be redirected to Paystack for secure payment
                processing.
              </p>

              <p className="text-sm text-gray-500 mt-2">
                If payment fails, please contact admissions office with your
                Application ID.
              </p>
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <h1 className="text-3xl font-bold text-center mb-2">
          Admissions Application
        </h1>
        <p className="text-center text-gray-600 mb-8">
          Complete your application to Mahmud Amin College of Health Science and
          Technology
        </p>

        {submitMessage && (
          <div
            className={`p-4 rounded-lg mb-6 ${
              submitMessage.includes("successfully")
                ? "bg-green-100 text-green-700"
                : "bg-red-100 text-red-700"
            }`}
          >
            {submitMessage}
          </div>
        )}

        <div className="bg-white rounded-xl shadow-md p-6">
          <form onSubmit={handleSubmit}>
            {/* Personal Information Section */}
            <div className="mb-8">
              <h2 className="text-xl font-semibold text-gray-800 mb-4 border-b pb-2">
                Personal Information
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Surname *
                  </label>
                  <input
                    type="text"
                    name="surname"
                    value={formData.surname}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Other Names *
                  </label>
                  <input
                    type="text"
                    name="otherNames"
                    value={formData.otherNames}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Date of Birth *
                  </label>
                  <input
                    type="date"
                    name="dateOfBirth"
                    value={formData.dateOfBirth}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Marital Status *
                  </label>
                  <select
                    name="maritalStatus"
                    value={formData.maritalStatus}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  >
                    <option value="">Select Status</option>
                    <option value="Single">Single</option>
                    <option value="Married">Married</option>
                    <option value="Divorced">Divorced</option>
                    <option value="Widowed">Widowed</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    State of Origin *
                  </label>
                  <input
                    type="text"
                    name="stateOfOrigin"
                    value={formData.stateOfOrigin}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    LGA of Origin *
                  </label>
                  <input
                    type="text"
                    name="lgaOfOrigin"
                    value={formData.lgaOfOrigin}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                    disabled={!!lockedEmail}
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Phone Number *
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
              </div>

              <div className="mt-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Permanent Home Address *
                </label>
                <textarea
                  name="permanentAddress"
                  value={formData.permanentAddress}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                  rows="3"
                  required
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Next of Kin *
                  </label>
                  <input
                    type="text"
                    name="nextOfKin"
                    value={formData.nextOfKin}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Next of Kin Phone *
                  </label>
                  <input
                    type="tel"
                    name="nextOfKinPhone"
                    value={formData.nextOfKinPhone}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
              </div>

              <div className="mt-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Next of Kin Address *
                </label>
                <textarea
                  name="nextOfKinAddress"
                  value={formData.nextOfKinAddress}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                  rows="3"
                  required
                />
              </div>
            </div>

            {/* Examination Results Section */}
            <div className="mb-8">
              <h2 className="text-xl font-semibold text-gray-800 mb-4 border-b pb-2">
                Examination Results
              </h2>

              <div className="mb-6">
                <h3 className="text-lg font-medium text-gray-700 mb-3">
                  Primary Examination Results
                </h3>

                <div className="space-y-3">
                  {formData.examinationResults.map((result, index) => (
                    <div
                      key={result.id}
                      className="grid grid-cols-1 md:grid-cols-6 gap-2 items-end"
                    >
                      <div>
                        <label className="block text-xs text-gray-500 mb-1">
                          Subject
                        </label>
                        <input
                          type="text"
                          value={result.subject}
                          onChange={(e) =>
                            handleResultChange(
                              "examinationResults",
                              result.id,
                              "subject",
                              e.target.value
                            )
                          }
                          className="w-full px-2 py-1 border border-gray-300 rounded text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                          placeholder="Subject"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-gray-500 mb-1">
                          Grade
                        </label>
                        <input
                          type="text"
                          value={result.grade}
                          onChange={(e) =>
                            handleResultChange(
                              "examinationResults",
                              result.id,
                              "grade",
                              e.target.value
                            )
                          }
                          className="w-full px-2 py-1 border border-gray-300 rounded text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                          placeholder="Grade"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-gray-500 mb-1">
                          Year
                        </label>
                        <input
                          type="text"
                          value={result.year}
                          onChange={(e) =>
                            handleResultChange(
                              "examinationResults",
                              result.id,
                              "year",
                              e.target.value
                            )
                          }
                          className="w-full px-2 py-1 border border-gray-300 rounded text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                          placeholder="Year"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-gray-500 mb-1">
                          Center No.
                        </label>
                        <input
                          type="text"
                          value={result.centerNo}
                          onChange={(e) =>
                            handleResultChange(
                              "examinationResults",
                              result.id,
                              "centerNo",
                              e.target.value
                            )
                          }
                          className="w-full px-2 py-1 border border-gray-300 rounded text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                          placeholder="Center No."
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-gray-500 mb-1">
                          Exam No.
                        </label>
                        <input
                          type="text"
                          value={result.examNo}
                          onChange={(e) =>
                            handleResultChange(
                              "examinationResults",
                              result.id,
                              "examNo",
                              e.target.value
                            )
                          }
                          className="w-full px-2 py-1 border border-gray-300 rounded text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                          placeholder="Exam No."
                        />
                      </div>
                      <div className="flex gap-1">
                        <button
                          type="button"
                          onClick={() => addResultRow("examinationResults")}
                          className="bg-gray-200 hover:bg-gray-300 text-gray-800 px-2 py-1 rounded text-sm"
                        >
                          +
                        </button>
                        {formData.examinationResults.length > 1 && (
                          <button
                            type="button"
                            onClick={() =>
                              removeResultRow("examinationResults", result.id)
                            }
                            className="bg-red-500 hover:bg-red-600 text-white px-2 py-1 rounded text-sm"
                          >
                            -
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="text-lg font-medium text-gray-700 mb-3">
                  Additional Results (if any)
                </h3>

                <div className="space-y-3">
                  {formData.additionalResults.map((result, index) => (
                    <div
                      key={result.id}
                      className="grid grid-cols-1 md:grid-cols-6 gap-2 items-end"
                    >
                      <div>
                        <label className="block text-xs text-gray-500 mb-1">
                          Subject
                        </label>
                        <input
                          type="text"
                          value={result.subject}
                          onChange={(e) =>
                            handleResultChange(
                              "additionalResults",
                              result.id,
                              "subject",
                              e.target.value
                            )
                          }
                          className="w-full px-2 py-1 border border-gray-300 rounded text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                          placeholder="Subject"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-gray-500 mb-1">
                          Grade
                        </label>
                        <input
                          type="text"
                          value={result.grade}
                          onChange={(e) =>
                            handleResultChange(
                              "additionalResults",
                              result.id,
                              "grade",
                              e.target.value
                            )
                          }
                          className="w-full px-2 py-1 border border-gray-300 rounded text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                          placeholder="Grade"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-gray-500 mb-1">
                          Year
                        </label>
                        <input
                          type="text"
                          value={result.year}
                          onChange={(e) =>
                            handleResultChange(
                              "additionalResults",
                              result.id,
                              "year",
                              e.target.value
                            )
                          }
                          className="w-full px-2 py-1 border border-gray-300 rounded text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                          placeholder="Year"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-gray-500 mb-1">
                          Center No.
                        </label>
                        <input
                          type="text"
                          value={result.centerNo}
                          onChange={(e) =>
                            handleResultChange(
                              "additionalResults",
                              result.id,
                              "centerNo",
                              e.target.value
                            )
                          }
                          className="w-full px-2 py-1 border border-gray-300 rounded text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                          placeholder="Center No."
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-gray-500 mb-1">
                          Exam No.
                        </label>
                        <input
                          type="text"
                          value={result.examNo}
                          onChange={(e) =>
                            handleResultChange(
                              "additionalResults",
                              result.id,
                              "examNo",
                              e.target.value
                            )
                          }
                          className="w-full px-2 py-1 border border-gray-300 rounded text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                          placeholder="Exam No."
                        />
                      </div>
                      <div className="flex gap-1">
                        <button
                          type="button"
                          onClick={() => addResultRow("additionalResults")}
                          className="bg-gray-200 hover:bg-gray-300 text-gray-800 px-2 py-1 rounded text-sm"
                        >
                          +
                        </button>
                        {formData.additionalResults.length > 1 && (
                          <button
                            type="button"
                            onClick={() =>
                              removeResultRow("additionalResults", result.id)
                            }
                            className="bg-red-500 hover:bg-red-600 text-white px-2 py-1 rounded text-sm"
                          >
                            -
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Program Selection Section */}
            <div className="mb-8">
              <h2 className="text-xl font-semibold text-gray-800 mb-4 border-b pb-2">
                Program Selection
              </h2>

              <div className="mb-6">
                <h3 className="text-lg font-medium text-gray-700 mb-3">
                  Programme Choice (Select up to 3)
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {programs.map((program) => (
                    <div key={program} className="flex items-center">
                      <input
                        type="checkbox"
                        id={program}
                        checked={formData.programChoices.includes(program)}
                        onChange={() => handleProgramChange(program)}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                        disabled={
                          formData.programChoices.length >= 3 &&
                          !formData.programChoices.includes(program)
                        }
                      />
                      <label
                        htmlFor={program}
                        className="ml-2 text-sm text-gray-700"
                      >
                        {program}
                      </label>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Employment Information Section */}
            <div className="mb-8">
              <h2 className="text-xl font-semibold text-gray-800 mb-4 border-b pb-2">
                Employment Information
              </h2>

              <div className="flex items-center mb-4">
                <input
                  type="checkbox"
                  id="employed"
                  name="employed"
                  checked={formData.employed}
                  onChange={handleInputChange}
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                />
                <label
                  htmlFor="employed"
                  className="ml-2 text-sm text-gray-700"
                >
                  Are you currently employed?
                </label>
              </div>

              {formData.employed && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Employer Name
                    </label>
                    <input
                      type="text"
                      name="employer"
                      value={formData.employer}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Employer Address
                    </label>
                    <input
                      type="text"
                      name="employerAddress"
                      value={formData.employerAddress}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Documents Section */}
            <div className="mb-8">
              <h2 className="text-xl font-semibold text-gray-800 mb-4 border-b pb-2">
                Documents Attached
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {Object.entries(formData.documents).map(([doc, checked]) => (
                  <div key={doc} className="flex items-center">
                    <input
                      type="checkbox"
                      id={doc}
                      name={`documents.${doc}`}
                      checked={checked}
                      onChange={handleInputChange}
                      className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                    />
                    <label
                      htmlFor={doc}
                      className="ml-2 text-sm text-gray-700 capitalize"
                    >
                      {doc
                        .replace(/([A-Z])/g, " $1")
                        .replace(/^./, (str) => str.toUpperCase())}
                    </label>
                  </div>
                ))}
              </div>
            </div>

            {/* Declaration */}
            <div className="mb-6 p-4 bg-yellow-50 border border-yellow-200 rounded">
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="declaration"
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                  required
                />
                <label
                  htmlFor="declaration"
                  className="ml-2 text-sm text-gray-700"
                >
                  I declare that the information provided is true and correct to
                  the best of my knowledge
                </label>
              </div>

              <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded">
                <p className="text-blue-800 font-medium">
                  Application Fee: ₦{fees.applicationFee.toLocaleString()}{" "}
                  (covers up to 3 program choices)
                </p>
                <p className="text-blue-700 text-sm mt-1">
                  This fee allows you to apply to multiple programs. After
                  review, you will be assigned to one program.
                </p>
              </div>
            </div>

            {/* Submit Button */}
            <div className="text-center">
              <button
                type="submit"
                disabled={isSubmitting}
                className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-lg font-medium text-lg transition-colors disabled:opacity-50"
              >
                {isSubmitting ? "Submitting..." : "Submit Application"}
              </button>
            </div>
          </form>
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

export default Admissions;
