import { useState, useCallback, memo } from "react";
import { applicationsAPI } from "../utils/api";
import { useNavigate } from "react-router-dom";

// Memoized input component to prevent unnecessary re-renders
const FormInput = memo(
  ({
    label,
    id,
    name,
    value,
    onChange,
    error,
    type = "text",
    placeholder,
    required = true,
  }) => {
    return (
      <div>
        <label htmlFor={id} className="block text-sm font-medium text-gray-700">
          {label}
        </label>
        <input
          type={type}
          id={id}
          name={name}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          className={`mt-1 block w-full border rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-primary-500 ${
            error ? "border-red-500" : "border-gray-300"
          }`}
        />
        {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
      </div>
    );
  }
);

// Memoized select component
const FormSelect = memo(
  ({ label, id, name, value, onChange, error, children, required = true }) => {
    return (
      <div>
        <label htmlFor={id} className="block text-sm font-medium text-gray-700">
          {label}
        </label>
        <select
          id={id}
          name={name}
          value={value}
          onChange={onChange}
          className={`mt-1 block w-full border rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-primary-500 ${
            error ? "border-red-500" : "border-gray-300"
          }`}
        >
          {children}
        </select>
        {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
      </div>
    );
  }
);

// Memoized examination result row
const ExaminationResultRow = memo(
  ({ row, onChange, onRemove, errors, onAdd, isLast }) => {
    return (
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
        <div className="md:col-span-7">
          <label className="block text-sm font-medium text-gray-700">
            Subject
          </label>
          <input
            type="text"
            value={row.subject}
            onChange={(e) => onChange(row.id, "subject", e.target.value)}
            className={`mt-1 block w-full border rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-primary-500 ${
              errors[`subject_${row.id}`] ? "border-red-500" : "border-gray-300"
            }`}
            placeholder="e.g., English Language"
            autoComplete="off"
          />
          {errors[`subject_${row.id}`] && (
            <p className="mt-1 text-sm text-red-600">
              {errors[`subject_${row.id}`]}
            </p>
          )}
        </div>
        <div className="md:col-span-3">
          <label className="block text-sm font-medium text-gray-700">
            Grade
          </label>
          <select
            value={row.grade}
            onChange={(e) => onChange(row.id, "grade", e.target.value)}
            className={`mt-1 block w-full border rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-primary-500 ${
              errors[`grade_${row.id}`] ? "border-red-500" : "border-gray-300"
            }`}
          >
            <option value="">Select grade</option>
            {["A1", "B2", "B3", "C4", "C5", "C6", "D7", "E8", "F9"].map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </select>
          {errors[`grade_${row.id}`] && (
            <p className="mt-1 text-sm text-red-600">
              {errors[`grade_${row.id}`]}
            </p>
          )}
        </div>
        <div className="md:col-span-2 flex gap-2">
          <button
            type="button"
            onClick={onAdd}
            className="w-full bg-primary-600 text-white py-2 px-3 rounded-md hover:bg-primary-700 transition-colors"
          >
            Add
          </button>
          {!isLast && (
            <button
              type="button"
              onClick={() => onRemove(row.id)}
              className="w-full bg-red-600 text-white py-2 px-3 rounded-md hover:bg-red-700 transition-colors"
            >
              Remove
            </button>
          )}
        </div>
      </div>
    );
  }
);

const AdmissionForm = () => {
  const [formData, setFormData] = useState({
    surname: "",
    otherNames: "",
    email: "",
    phone: "",
    program: "",
    stateOfOrigin: "",
  });

  const [examinationResults, setExaminationResults] = useState([
    { id: Date.now(), subject: "", grade: "" },
  ]);

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const addResultRow = useCallback(() => {
    setExaminationResults((prev) => [
      ...prev,
      { id: Date.now(), subject: "", grade: "" },
    ]);
  }, []);

  const removeResultRow = useCallback((id) => {
    setExaminationResults((prev) => {
      if (prev.length <= 1) return prev; // Keep at least one row
      return prev.filter((r) => r.id !== id);
    });
  }, []);

  const handleResultChange = useCallback(
    (id, field, value) => {
      setExaminationResults((prev) =>
        prev.map((row) => (row.id === id ? { ...row, [field]: value } : row))
      );

      // Clear error when user starts typing
      if (errors[`${field}_${id}`]) {
        setErrors((prev) => {
          const newErrors = { ...prev };
          delete newErrors[`${field}_${id}`];
          return newErrors;
        });
      }
    },
    [errors]
  );

  const handleChange = useCallback(
    (e) => {
      const { name, value } = e.target;
      setFormData((prev) => ({
        ...prev,
        [name]: value,
      }));

      // Clear error when user starts typing
      if (errors[name]) {
        setErrors((prev) => {
          const newErrors = { ...prev };
          delete newErrors[name];
          return newErrors;
        });
      }
    },
    [errors]
  );

  // Enhanced validation function with better error messages
  const validateForm = () => {
    const newErrors = {};

    // Personal Information Validation
    if (!formData.surname.trim()) {
      newErrors.surname = "Surname is required";
    } else if (formData.surname.trim().length < 2) {
      newErrors.surname = "Surname must be at least 2 characters";
    }

    if (!formData.otherNames.trim()) {
      newErrors.otherNames = "Other names are required";
    } else if (formData.otherNames.trim().length < 2) {
      newErrors.otherNames = "Other names must be at least 2 characters";
    }

    if (!formData.email.trim()) {
      newErrors.email = "Email is required";
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = "Email address is invalid";
    }

    if (!formData.phone.trim()) {
      newErrors.phone = "Phone number is required";
    } else if (!/^\+?[\d\s\-\(\)]{10,20}$/.test(formData.phone)) {
      newErrors.phone = "Phone number is invalid";
    }

    // Date of Birth Validation
    if (!formData.dateOfBirth) {
      newErrors.dateOfBirth = "Date of birth is required";
    } else {
      const dob = new Date(formData.dateOfBirth);
      const today = new Date();
      const age = today.getFullYear() - dob.getFullYear();
      if (age < 16) {
        newErrors.dateOfBirth = "You must be at least 16 years old";
      } else if (age > 80) {
        newErrors.dateOfBirth = "Please enter a valid date of birth";
      }
    }

    // Marital Status Validation
    if (!formData.maritalStatus) {
      newErrors.maritalStatus = "Marital status is required";
    }

    // State of Origin Validation
    if (!formData.stateOfOrigin.trim()) {
      newErrors.stateOfOrigin = "State of origin is required";
    }

    // Program Choices Validation
    if (formData.programChoices.length === 0) {
      newErrors.programChoices = "Please select at least one program";
    }

    // Examination Results Validation
    if (formData.examinationResults.length === 0) {
      newErrors.examinationResults =
        "At least one examination result is required";
    } else {
      formData.examinationResults.forEach((result, index) => {
        if (!result.examType?.trim()) {
          newErrors[`examinationResults-${index}-examType`] =
            "Exam type is required";
        }
        if (!result.examYear?.trim()) {
          newErrors[`examinationResults-${index}-examYear`] =
            "Exam year is required";
        } else if (!/^\d{4}$/.test(result.examYear)) {
          newErrors[`examinationResults-${index}-examYear`] =
            "Exam year must be 4 digits";
        }
        if (!result.subject?.trim()) {
          newErrors[`examinationResults-${index}-subject`] =
            "Subject is required";
        }
        if (!result.grade?.trim()) {
          newErrors[`examinationResults-${index}-grade`] = "Grade is required";
        }
      });
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = useCallback(
    async (e) => {
      e.preventDefault();

      if (!validateForm()) {
        return;
      }

      setIsSubmitting(true);
      setSubmitError("");
      setSubmitSuccess(false);

      try {
        const payload = {
          ...formData,
          examinationResults: examinationResults
            .filter((r) => r.subject.trim() && r.grade.trim())
            .map((r) => ({ subject: r.subject.trim(), grade: r.grade.trim() })),
        };

        // Submit to backend
        await applicationsAPI.create(payload);

        setSubmitSuccess(true);
        // Reset form
        setFormData({
          surname: "",
          otherNames: "",
          email: "",
          phone: "",
          program: "",
          stateOfOrigin: "",
        });
        setExaminationResults([{ id: Date.now(), subject: "", grade: "" }]);
      } catch (error) {
        setSubmitError(
          error.response?.data?.message ||
            "Failed to submit application. Please try again."
        );
      } finally {
        setIsSubmitting(false);
      }
    },
    [formData, examinationResults, validateForm]
  );

  return (
    <div className="admission-form-container">
      <h2 className="text-2xl font-semibold mb-4">Admission Application</h2>

      {submitSuccess && (
        <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg mb-6">
          <p>
            Application submitted successfully! We'll review your application
            and contact you soon.
          </p>
        </div>
      )}

      {submitError && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
          <p>{submitError}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormInput
            label="Surname"
            id="surname"
            name="surname"
            value={formData.surname}
            onChange={handleChange}
            error={errors.surname}
          />
          <FormInput
            label="Other Names"
            id="otherNames"
            name="otherNames"
            value={formData.otherNames}
            onChange={handleChange}
            error={errors.otherNames}
          />
        </div>
        <FormInput
          label="Email"
          id="email"
          name="email"
          type="email"
          value={formData.email}
          onChange={handleChange}
          error={errors.email}
        />
        <FormInput
          label="Phone"
          id="phone"
          name="phone"
          type="tel"
          value={formData.phone}
          onChange={handleChange}
          error={errors.phone}
          placeholder="e.g., +2348012345678"
        />
        <div>
          <label className="block text-sm font-medium text-gray-700">
            Program Choices
          </label>
          <div className="grid grid-cols-1 gap-3 mt-1">
            <FormSelect
              label=""
              id="program"
              name="program"
              value={formData.program}
              onChange={handleChange}
              error={errors.program}
            >
              <option value="">Select a program</option>
              <option value="nursing">Nursing</option>
              <option value="medicine">Medicine</option>
              <option value="pharmacy">Pharmacy</option>
              <option value="public-health">Public Health</option>
              <option value="biomedical-sciences">Biomedical Sciences</option>
            </FormSelect>
          </div>
        </div>
        <FormInput
          label="State of Origin"
          id="stateOfOrigin"
          name="stateOfOrigin"
          value={formData.stateOfOrigin}
          onChange={handleChange}
          error={errors.stateOfOrigin}
        />
        {/* Examination Results */}
        <div>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">
            Examination Results
          </h3>
          <p className="text-sm text-gray-600 mb-3">
            Enter subjects and grades (e.g., English - A1). Add more rows as
            needed.
          </p>

          {errors.examinationResults && (
            <p className="text-sm text-red-600 mb-2">
              {errors.examinationResults}
            </p>
          )}

          <div className="space-y-3">
            {examinationResults.map((row, index) => (
              <ExaminationResultRow
                key={row.id}
                row={row}
                onChange={handleResultChange}
                onRemove={removeResultRow}
                onAdd={addResultRow}
                errors={errors}
                isLast={index === examinationResults.length - 1}
              />
            ))}
          </div>
        </div>
        <div>
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-primary-600 text-white py-2 px-4 rounded-md hover:bg-primary-700 transition-colors disabled:opacity-50"
          >
            {isSubmitting ? "Submitting..." : "Submit Application"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default memo(AdmissionForm);
