import React, { useState, useEffect } from "react";
import AdminLayout from "../../components/AdminLayout";
import { applicationsAPI } from "../../utils/api";
import { useNavigate } from "react-router-dom";

const Applications = () => {
  const [applications, setApplications] = useState([]);
  const [filteredApplications, setFilteredApplications] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [programs] = useState([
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
  ]);
  const [creatingStudent, setCreatingStudent] = useState({});
  const [isExporting, setIsExporting] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [generatingLetter, setGeneratingLetter] = useState({});
  const fileInputRef = React.useRef(null);

  const navigate = useNavigate();

  useEffect(() => {
    loadApplications();
  }, []);

  useEffect(() => {
    filterApplications();
  }, [applications, searchTerm, statusFilter]);

  const loadApplications = async () => {
    try {
      setIsLoading(true);
      const response = await applicationsAPI.getAll();
      setApplications(response.data);
    } catch (error) {
      console.error("Error loading applications:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const filterApplications = () => {
    let filtered = applications;

    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(
        (app) =>
          app.surname.toLowerCase().includes(term) ||
          app.otherNames.toLowerCase().includes(term) ||
          app.stateOfOrigin.toLowerCase().includes(term) ||
          app.programChoices.some((choice) =>
            choice.toLowerCase().includes(term)
          )
      );
    }

    if (statusFilter !== "all") {
      filtered = filtered.filter((app) => app.status === statusFilter);
    }

    setFilteredApplications(filtered);
  };

  const handleStatusChange = async (applicationId, newStatus) => {
    try {
      await applicationsAPI.updateStatus(applicationId, newStatus);
      setApplications((prev) =>
        prev.map((app) =>
          app._id === applicationId ? { ...app, status: newStatus } : app
        )
      );
    } catch (error) {
      console.error("Error updating application status:", error);
    }
  };

  const handleAssignProgram = async (applicationId, program) => {
    try {
      await applicationsAPI.updateStatus(applicationId, {
        status: "accepted",
        assignedProgram: program,
      });
      setApplications((prev) =>
        prev.map((app) =>
          app._id === applicationId
            ? { ...app, status: "accepted", assignedProgram: program }
            : app
        )
      );
    } catch (error) {
      console.error("Error assigning program:", error);
    }
  };

  const handleCreateStudent = async (applicationId) => {
    try {
      setCreatingStudent((prev) => ({ ...prev, [applicationId]: true }));

      // Import the studentsAPI
      const { studentsAPI } = await import("../../utils/api");

      await studentsAPI.createFromApplication(applicationId);

      // Update the application to show that student was created
      setApplications((prev) =>
        prev.map((app) =>
          app._id === applicationId ? { ...app, studentCreated: true } : app
        )
      );

      alert("Student account created successfully!");
    } catch (error) {
      console.error("Error creating student:", error);
      alert(
        "Failed to create student account: " +
          (error.response?.data?.message || error.message)
      );
    } finally {
      setCreatingStudent((prev) => ({ ...prev, [applicationId]: false }));
    }
    } finally {
      setCreatingStudent((prev) => ({ ...prev, [applicationId]: false }));
    }
  };

  const handleExport = async () => {
    try {
      setIsExporting(true);
      const response = await applicationsAPI.export();
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `macohst_applications_export_${new Date().toISOString().split('T')[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      console.error("Export error:", error);
      alert("Failed to export applications.");
    } finally {
      setIsExporting(false);
    }
  };

  const handleImportClick = () => {
    fileInputRef.current.click();
  };

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);

    try {
      setIsImporting(true);
      const response = await applicationsAPI.import(formData);
      alert(response.data.message + `\nCreated: ${response.data.details.created}\nUpdated: ${response.data.details.updated}\nErrors: ${response.data.details.errors}`);
      loadApplications(); // Reload data
    } catch (error) {
      console.error("Import error:", error);
      alert("Failed to import applications.");
    } finally {
      setIsImporting(false);
      e.target.value = null; // Reset input
    }
  };

  const handleGenerateLetter = async (applicationId, surname) => {
    try {
      setGeneratingLetter((prev) => ({ ...prev, [applicationId]: true }));
      const response = await applicationsAPI.generateLetter(applicationId);
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `Admission_Letter_${surname}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      console.error("Letter generation error:", error);
      alert("Failed to generate admission letter. ensure student is accepted and has a program assigned.");
    } finally {
      setGeneratingLetter((prev) => ({ ...prev, [applicationId]: false }));
    }
  };

  const StatusBadge = ({ status }) => {
    const statusColors = {
      pending: "bg-yellow-100 text-yellow-800",
      "under-review": "bg-blue-100 text-blue-800",
      accepted: "bg-green-100 text-green-800",
      rejected: "bg-red-100 text-red-800",
    };

    return (
      <span
        className={`px-2 py-1 text-xs font-semibold rounded-full ${statusColors[status]}`}
      >
        {status}
      </span>
    );
  };

  if (isLoading) {
    return (
      <AdminLayout title="Applications">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout title="Applications">
      {/* Filters */}
      <div className="mb-6 bg-white rounded-xl shadow-md p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="search"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Search Applications
            </label>
            <input
              type="text"
              id="search"
              placeholder="Search by name, program, or state..."
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div>
            <label
              htmlFor="status"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Filter by Status
            </label>
            <select
              id="status"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="all">All Statuses</option>
              <option value="pending">Pending</option>
              <option value="under-review">Under Review</option>
              <option value="accepted">Accepted</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="mb-6 flex gap-4">
        <button
          onClick={handleExport}
          disabled={isExporting}
          className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg flex items-center"
        >
          {isExporting ? 'Exporting...' : 'Export to CSV'}
        </button>
        <button
          onClick={handleImportClick}
          disabled={isImporting}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center"
        >
          {isImporting ? 'Importing...' : 'Import from CSV'}
        </button>
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          accept=".csv"
          className="hidden"
        />
      </div>

      {/* Applications Table */}
      <div className="bg-white rounded-xl shadow-md overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <div>
            <h2 className="text-xl font-semibold text-gray-800">
              All Applications
            </h2>
            <p className="mt-1 text-sm text-gray-600">
              {filteredApplications.length} application(s) found
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Applicant
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Program Choices
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredApplications.map((application) => (
                <tr key={application._id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="flex-shrink-0 h-10 w-10 bg-primary-100 rounded-full flex items-center justify-center">
                        <span className="text-primary-800 font-medium">
                          {application.surname.charAt(0)}
                          {application.otherNames.charAt(0)}
                        </span>
                      </div>
                      <div className="ml-4">
                        <div className="text-sm font-medium text-gray-900">
                          {application.surname} {application.otherNames}
                        </div>
                        <div className="text-sm text-gray-500">
                          {application.stateOfOrigin} State
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm text-gray-900">
                      {application.programChoices.slice(0, 2).join(", ")}
                    </div>
                    {application.programChoices.length > 2 && (
                      <div className="text-sm text-gray-500">
                        +{application.programChoices.length - 2} more
                      </div>
                    )}
                    {application.assignedProgram && (
                      <div className="text-sm text-green-600 font-medium mt-1">
                        Assigned: {application.assignedProgram}
                      </div>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {new Date(application.applicationDate).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <StatusBadge status={application.status} />
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex flex-col space-y-2">
                      <select
                        value={application.status}
                        onChange={(e) =>
                          handleStatusChange(application._id, e.target.value)
                        }
                        className="text-sm border-gray-300 rounded focus:ring-primary-500 focus:border-primary-500"
                      >
                        <option value="pending">Pending</option>
                        <option value="under-review">Under Review</option>
                        <option value="accepted">Accepted</option>
                        <option value="rejected">Rejected</option>
                      </select>

                      {application.status === "accepted" &&
                        !application.assignedProgram && (
                          <div className="mt-2">
                            <select
                              onChange={(e) =>
                                handleAssignProgram(
                                  application._id,
                                  e.target.value
                                )
                              }
                              className="text-sm border-gray-300 rounded focus:ring-primary-500 focus:border-primary-500 w-full"
                              defaultValue=""
                            >
                              <option value="" disabled>
                                Select program to assign
                              </option>
                              {programs.map((program) => (
                                <option key={program} value={program}>
                                  {program}
                                </option>
                              ))}
                            </select>
                          </div>
                        )}

                      {application.status === "accepted" &&
                        application.assignedProgram && (
                          <div className="mt-2">
                            {!application.studentCreated ? (
                              <button
                                onClick={() =>
                                  handleCreateStudent(application._id)
                                }
                                disabled={creatingStudent[application._id]}
                                className={`w-full text-sm px-3 py-1 rounded ${
                                  creatingStudent[application._id]
                                    ? "bg-gray-300 text-gray-600"
                                    : "bg-green-600 hover:bg-green-700 text-white"
                                }`}
                              >
                                {creatingStudent[application._id]
                                  ? "Creating..."
                                  : "Create Student"}
                              </button>
                            ) : (
                              <span className="text-xs text-green-600 font-medium">
                                Student Created
                              </span>
                            )}
                          </div>
                          </div>
                        )}
                        
                      {application.status === "accepted" && application.assignedProgram && (
                        <div className="mt-2">
                           <button
                            onClick={() => handleGenerateLetter(application._id, application.surname)}
                            disabled={generatingLetter[application._id]}
                            className={`w-full text-sm px-3 py-1 rounded ${
                              generatingLetter[application._id]
                                ? "bg-gray-300 text-gray-600"
                                : "bg-purple-600 hover:bg-purple-700 text-white"
                            }`}
                          >
                            {generatingLetter[application._id] ? "Generating..." : "Admission Letter"}
                          </button>
                        </div>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredApplications.length === 0 && (
          <div className="px-6 py-12 text-center">
            <p className="text-gray-500">
              No applications found matching your criteria
            </p>
          </div>
        )}
      </div>
    </AdminLayout>
  );
};

export default Applications;
