import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import logoImage from "../assets/images/mahcost_logo.jpeg"; // Import local logo

const Navigation = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const location = useLocation();

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const closeMenu = () => {
    setIsMenuOpen(false);
  };

  const isActive = (path) => {
    return location.pathname === path
      ? "text-primary-600 font-medium"
      : "text-gray-700 hover:text-primary-600";
  };

  return (
    <nav className="bg-white shadow-lg sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          {/* Logo and Brand */}
          <div className="flex items-center">
            <Link
              to="/"
              className="flex-shrink-0 flex items-center"
              onClick={closeMenu}
            >
              <img
                src={logoImage}
                alt="MACOHST Logo"
                className="h-10 w-auto mr-2 sm:mr-3 sm:h-12"
              />
              <div className="hidden sm:block">
                <span className="text-lg sm:text-xl font-bold text-primary-700">
                  MACOHST
                </span>
                <p className="text-xs text-gray-600 leading-tight">
                  Health Science & Technology
                </p>
              </div>
            </Link>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex md:items-center md:space-x-6">
            <Link
              to="/"
              className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${isActive(
                "/"
              )}`}
            >
              Home
            </Link>
            <Link
              to="/about"
              className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${isActive(
                "/about"
              )}`}
            >
              About
            </Link>
            <Link
              to="/programs"
              className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${isActive(
                "/programs"
              )}`}
            >
              Programs
            </Link>
            <Link
              to="/admissions"
              className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${isActive(
                "/admissions"
              )}`}
            >
              Admissions
            </Link>
            <Link
              to="/contact"
              className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${isActive(
                "/contact"
              )}`}
            >
              Contact
            </Link>
          </div>

          {/* Desktop Actions */}
          <div className="hidden md:flex md:items-center md:space-x-4">
            <Link
              to="/application-status"
              className="text-gray-600 hover:text-primary-600 px-3 py-2 text-sm font-medium transition-colors"
            >
              Check Status
            </Link>
            <Link
              to="/student/login"
              className="bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors shadow-md"
            >
              Student Portal
            </Link>
          </div>

          {/* Mobile menu button */}
          <div className="flex items-center md:hidden">
            <button
              onClick={toggleMenu}
              className="inline-flex items-center justify-center p-2 rounded-md text-gray-700 hover:text-primary-600 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-primary-500"
              aria-expanded="false"
            >
              <span className="sr-only">Open main menu</span>
              {isMenuOpen ? (
                <svg
                  className="block h-6 w-6"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              ) : (
                <svg
                  className="block h-6 w-6"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M4 6h16M4 12h16M4 18h16"
                  />
                </svg>
              )}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {isMenuOpen && (
          <div className="md:hidden border-t border-gray-200">
            <div className="pt-2 pb-3 space-y-1 bg-white">
              <Link
                to="/"
                className={`block pl-3 pr-4 py-2 text-base font-medium transition-colors ${isActive(
                  "/"
                )}`}
                onClick={closeMenu}
              >
                Home
              </Link>
              <Link
                to="/about"
                className={`block pl-3 pr-4 py-2 text-base font-medium transition-colors ${isActive(
                  "/about"
                )}`}
                onClick={closeMenu}
              >
                About
              </Link>
              <Link
                to="/programs"
                className={`block pl-3 pr-4 py-2 text-base font-medium transition-colors ${isActive(
                  "/programs"
                )}`}
                onClick={closeMenu}
              >
                Programs
              </Link>
              <Link
                to="/admissions"
                className={`block pl-3 pr-4 py-2 text-base font-medium transition-colors ${isActive(
                  "/admissions"
                )}`}
                onClick={closeMenu}
              >
                Admissions
              </Link>
              <Link
                to="/contact"
                className={`block pl-3 pr-4 py-2 text-base font-medium transition-colors ${isActive(
                  "/contact"
                )}`}
                onClick={closeMenu}
              >
                Contact
              </Link>
              <div className="border-t border-gray-200 my-2"></div>
              <Link
                to="/application-status"
                className={`block pl-3 pr-4 py-2 text-base font-medium transition-colors ${isActive(
                  "/application-status"
                )}`}
                onClick={closeMenu}
              >
                Check Application Status
              </Link>
              <Link
                to="/student/login"
                className="block pl-3 pr-4 py-2 text-base font-medium bg-primary-600 text-white mx-3 my-2 rounded-lg text-center"
                onClick={closeMenu}
              >
                Student Portal
              </Link>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navigation;
