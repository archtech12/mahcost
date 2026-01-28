import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import StudentLayout from "../../components/StudentLayout";
import axios from "axios";

const StudentDocuments = () => {
  const [documents, setDocuments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [uploadModal, setUploadModal] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [documentType, setDocumentType] = useState("");
  const navigate = useNavigate();

  const documentTypes = [
    { value: "transcript", label: "Academic Transcript" },
    { value: "certificate", label: "Certificate/Diploma" },
    { value: "passport", label: "Passport Photograph" },
    { value: "birth_certificate", label: "Birth Certificate" },
    { value: "identification", label: "National ID/Passport" },
    { value: "recommendation", label: "Letter of Recommendation" },
    { value: "personal_statement", label: "Personal Statement" },
    { value: "other", label: "Other Document" },
  ];

  useEffect(() => {
    fetchDocuments();
  }, []);

  const fetchDocuments = async () => {
    try {
      const token = localStorage.getItem("studentToken");
      if (!token) {
        navigate("/student/login");
        return;
      }

      const response = await axios.get(
        `${import.meta.env.VITE_API_URL}/student/documents`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setDocuments(response.data.data.documents || []);
    } catch (err) {
      if (err.response?.status === 401) {
        localStorage.removeItem("studentToken");
        localStorage.removeItem("student");
        navigate("/student/login");
      } else {
        setError(
          "Failed to fetch documents: " +
            (err.response?.data?.message || err.message)
        );
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Check file size (5MB limit)
      if (file.size > 5 * 1024 * 1024) {
        setError("File size must be less than 5MB");
        return;
      }

      // Check file type
      const allowedTypes = [
        "application/pdf",
        "image/jpeg",
        "image/jpg",
        "image/png",
        "application/msword",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      ];

      if (!allowedTypes.includes(file.type)) {
        setError("Only PDF, Word documents, and images are allowed");
        return;
      }

      setSelectedFile(file);
      setError("");
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!selectedFile || !documentType) {
      setError("Please select a file and document type");
      return;
    }

    setIsUploading(true);
    setError("");

    try {
      const token = localStorage.getItem("studentToken");
      const formData = new FormData();
      formData.append("document", selectedFile);
      formData.append("type", documentType);

      // Log the request for debugging
      console.log("Uploading document:", {
        fileName: selectedFile.name,
        fileType: selectedFile.type,
        documentType: documentType,
      });

      const response = await axios.post(
        `${import.meta.env.VITE_API_URL}/student/documents/upload`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
        }
      );

      setDocuments([response.data.data.document, ...documents]);
      setSuccess("Document uploaded successfully!");
      setUploadModal(false);
      setSelectedFile(null);
      setDocumentType("");
    } catch (err) {
      console.error("Document upload error:", err);
      const errorMessage =
        err.response?.data?.message ||
        err.message ||
        "Failed to upload document";
      setError("Upload failed: " + errorMessage);
    } finally {
      setIsUploading(false);
    }
  };

  const deleteDocument = async (documentId) => {
    if (!confirm("Are you sure you want to delete this document?")) return;

    try {
      const token = localStorage.getItem("studentToken");
      await axios.delete(
        `${import.meta.env.VITE_API_URL}/student/documents/${documentId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setDocuments(documents.filter((doc) => doc._id !== documentId));
      setSuccess("Document deleted successfully!");
    } catch (err) {
      setError(
        "Failed to delete document: " +
          (err.response?.data?.message || err.message)
      );
    }
  };

  const getDocumentIcon = (type) => {
    switch (type) {
      case "transcript":
        return "📊";
      case "certificate":
        return "🎓";
      case "passport":
        return "📷";
      case "birth_certificate":
        return "📋";
      case "identification":
        return "🆔";
      case "recommendation":
        return "💌";
      case "personal_statement":
        return "📝";
      default:
        return "📄";
    }
  };

  const getFileSize = (bytes) => {
    const sizes = ["Bytes", "KB", "MB", "GB"];
    if (bytes === 0) return "0 Byte";
    const i = parseInt(Math.floor(Math.log(bytes) / Math.log(1024)));
    return Math.round((bytes / Math.pow(1024, i)) * 100) / 100 + " " + sizes[i];
  };

  if (isLoading) {
    return (
      <StudentLayout title="Documents">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      </StudentLayout>
    );
  }

  return (
    <StudentLayout title="Documents">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">My Documents</h1>
            <p className="text-gray-600 mt-1">
              Upload and manage your academic and personal documents
            </p>
          </div>
          <button
            onClick={() => setUploadModal(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition-colors"
          >
            Upload Document
          </button>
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

        {/* Upload Guidelines */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <h3 className="font-medium text-blue-900 mb-2">Upload Guidelines</h3>
          <ul className="text-sm text-blue-700 space-y-1">
            <li>• Maximum file size: 5MB</li>
            <li>
              • Supported formats: PDF, Word documents (.doc, .docx), Images
              (.jpg, .png)
            </li>
            <li>• Ensure documents are clear and readable</li>
            <li>• Use descriptive names for your files</li>
          </ul>
        </div>

        {/* Documents List */}
        {documents.length === 0 ? (
          <div className="bg-white rounded-xl shadow-sm p-12 text-center">
            <div className="text-6xl mb-4">📄</div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              No Documents Uploaded
            </h3>
            <p className="text-gray-600 mb-6">
              Start by uploading your required documents for your applications
            </p>
            <button
              onClick={() => setUploadModal(true)}
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium transition-colors"
            >
              Upload First Document
            </button>
          </div>
        ) : (
          <div className="grid gap-4">
            {documents.map((document) => (
              <div
                key={document._id}
                className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 hover:shadow-md transition-shadow"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div className="text-2xl">
                      {getDocumentIcon(document.type)}
                    </div>
                    <div>
                      <h3 className="font-medium text-gray-900">
                        {document.originalName}
                      </h3>
                      <div className="flex items-center space-x-4 text-sm text-gray-600 mt-1">
                        <span>
                          {documentTypes.find((t) => t.value === document.type)
                            ?.label || document.type}
                        </span>
                        <span>{getFileSize(document.size)}</span>
                        <span>
                          Uploaded:{" "}
                          {new Date(document.uploadedAt).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => {
                        const apiBase = import.meta.env.VITE_API_URL;
                        let origin = '';
                        try {
                          origin = new URL(apiBase).origin;
                        } catch (e) {
                          origin = apiBase; // Fallback if VITE_API_URL is a bare origin
                        }
                        window.open(`${origin}${document.url}`, "_blank");
                      }}
                      className="text-blue-600 hover:text-blue-500 p-2 rounded-lg hover:bg-blue-50"
                      title="View Document"
                    >
                      <svg
                        className="w-4 h-4"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                        />
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                        />
                      </svg>
                    </button>
                    <button
                      onClick={() => deleteDocument(document._id)}
                      className="text-red-600 hover:text-red-500 p-2 rounded-lg hover:bg-red-50"
                      title="Delete Document"
                    >
                      <svg
                        className="w-4 h-4"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                        />
                      </svg>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Upload Modal */}
        {uploadModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-xl p-6 w-full max-w-md mx-4">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Upload Document
              </h3>

              <form onSubmit={handleUpload} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Document Type
                  </label>
                  <select
                    value={documentType}
                    onChange={(e) => setDocumentType(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  >
                    <option value="">Select document type</option>
                    {documentTypes.map((type) => (
                      <option key={type.value} value={type.value}>
                        {type.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Select File
                  </label>
                  <input
                    type="file"
                    onChange={handleFileSelect}
                    accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                  {selectedFile && (
                    <p className="text-sm text-gray-600 mt-1">
                      Selected: {selectedFile.name} (
                      {getFileSize(selectedFile.size)})
                    </p>
                  )}
                </div>

                <div className="flex justify-end space-x-3 mt-6">
                  <button
                    type="button"
                    onClick={() => {
                      setUploadModal(false);
                      setSelectedFile(null);
                      setDocumentType("");
                      setError("");
                    }}
                    className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isUploading}
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg disabled:opacity-50"
                  >
                    {isUploading ? "Uploading..." : "Upload"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </StudentLayout>
  );
};

export default StudentDocuments;
