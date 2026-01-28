import React from "react";

// Loading Skeleton Component
export const LoadingSkeleton = ({
  className = "",
  lines = 3,
  animate = true,
}) => {
  return (
    <div className={`space-y-3 ${className}`}>
      {Array.from({ length: lines }).map((_, index) => (
        <div
          key={index}
          className={`h-4 bg-gray-200 rounded ${
            animate ? "animate-pulse" : ""
          }`}
          style={{ width: `${Math.random() * 40 + 60}%` }}
        />
      ))}
    </div>
  );
};

// Card Skeleton
export const CardSkeleton = ({ animate = true }) => {
  return (
    <div
      className={`border border-gray-200 rounded-lg p-6 ${
        animate ? "animate-pulse" : ""
      }`}
    >
      <div className="h-6 bg-gray-200 rounded mb-4 w-3/4"></div>
      <div className="space-y-2">
        <div className="h-4 bg-gray-200 rounded w-full"></div>
        <div className="h-4 bg-gray-200 rounded w-5/6"></div>
        <div className="h-4 bg-gray-200 rounded w-4/6"></div>
      </div>
      <div className="mt-4 h-8 bg-gray-200 rounded w-1/3"></div>
    </div>
  );
};

// Table Skeleton
export const TableSkeleton = ({ rows = 5, columns = 4, animate = true }) => {
  return (
    <div className="overflow-x-auto">
      <table className="min-w-full">
        <thead>
          <tr className="border-b border-gray-200">
            {Array.from({ length: columns }).map((_, index) => (
              <th key={index} className="px-6 py-3 text-left">
                <div
                  className={`h-4 bg-gray-200 rounded w-24 ${
                    animate ? "animate-pulse" : ""
                  }`}
                ></div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: rows }).map((_, rowIndex) => (
            <tr key={rowIndex} className="border-b border-gray-100">
              {Array.from({ length: columns }).map((_, colIndex) => (
                <td key={colIndex} className="px-6 py-4">
                  <div
                    className={`h-4 bg-gray-200 rounded ${
                      animate ? "animate-pulse" : ""
                    }`}
                  ></div>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

// Button Loading State
export const LoadingButton = ({
  children,
  loading = false,
  disabled = false,
  className = "",
  ...props
}) => {
  return (
    <button
      {...props}
      disabled={loading || disabled}
      className={`relative inline-flex items-center justify-center ${className} ${
        loading || disabled ? "opacity-50 cursor-not-allowed" : ""
      }`}
    >
      {loading && (
        <div className="absolute left-1/2 transform -translate-x-1/2">
          <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
        </div>
      )}
      <span className={loading ? "invisible" : ""}>{children}</span>
    </button>
  );
};

// Form Field Skeleton
export const FormSkeleton = ({ fields = 6, animate = true }) => {
  return (
    <div className="space-y-6">
      {Array.from({ length: fields }).map((_, index) => (
        <div key={index}>
          <div
            className={`h-4 bg-gray-200 rounded mb-2 w-24 ${
              animate ? "animate-pulse" : ""
            }`}
          ></div>
          <div
            className={`h-10 bg-gray-200 rounded w-full ${
              animate ? "animate-pulse" : ""
            }`}
          ></div>
        </div>
      ))}
    </div>
  );
};

// Page Loading Overlay
export const PageLoader = ({ message = "Loading..." }) => {
  return (
    <div className="fixed inset-0 bg-white bg-opacity-75 flex items-center justify-center z-50">
      <div className="text-center">
        <div className="w-16 h-16 border-4 border-primary-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
        <p className="text-gray-600 font-medium">{message}</p>
      </div>
    </div>
  );
};

// Spinner Component
export const Spinner = ({ size = "sm", color = "primary" }) => {
  const sizes = {
    xs: "w-3 h-3",
    sm: "w-4 h-4",
    md: "w-6 h-6",
    lg: "w-8 h-8",
    xl: "w-12 h-12",
  };

  const colors = {
    primary: "border-primary-500",
    white: "border-white",
    gray: "border-gray-500",
  };

  return (
    <div
      className={`${sizes[size]} border-2 ${colors[color]} border-t-transparent rounded-full animate-spin`}
    ></div>
  );
};

export default {
  LoadingSkeleton,
  CardSkeleton,
  TableSkeleton,
  LoadingButton,
  FormSkeleton,
  PageLoader,
  Spinner,
};
