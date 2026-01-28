import { Link } from "react-router-dom";
import logoImage from "../assets/images/mahcost_logo.jpeg"; // Import local logo

const Footer = () => {
  return (
    <footer className="bg-gray-900 text-white">
      {/* Main Footer Content */}
      <div className="container mx-auto px-4 py-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 mb-8">
          {/* About Column */}
          <div>
            <h3 className="text-xl font-bold mb-4 text-primary-400">
              About MACOHST
            </h3>
            <p className="text-gray-300 mb-4 leading-relaxed">
              Excellence in healthcare education and training for the next
              generation of professionals. Committed to providing quality
              education and practical skills development.
            </p>
            <img src={logoImage} alt="MACOHST Logo" className="h-12 w-auto" />
          </div>

          {/* Quick Links Column */}
          <div>
            <h3 className="text-xl font-bold mb-4 text-primary-400">
              Quick Links
            </h3>
            <ul className="space-y-2">
              <li>
                <Link
                  to="/about"
                  className="text-gray-300 hover:text-primary-400 transition-colors"
                >
                  About Us
                </Link>
              </li>
              <li>
                <Link
                  to="/programs"
                  className="text-gray-300 hover:text-primary-400 transition-colors"
                >
                  Programs
                </Link>
              </li>
              <li>
                <Link
                  to="/admissions"
                  className="text-gray-300 hover:text-primary-400 transition-colors"
                >
                  Admissions
                </Link>
              </li>
              <li>
                <Link
                  to="/contact"
                  className="text-gray-300 hover:text-primary-400 transition-colors"
                >
                  Contact Us
                </Link>
              </li>
              <li>
                <Link
                  to="/application-status"
                  className="text-gray-300 hover:text-primary-400 transition-colors"
                >
                  Check Application Status
                </Link>
              </li>
              <li>
                <Link
                  to="/student/login"
                  className="text-gray-300 hover:text-primary-400 transition-colors"
                >
                  Student Portal
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact & Socials Column */}
          <div>
            <h3 className="text-xl font-bold mb-4 text-primary-400">
              Contact Us
            </h3>
            <p className="text-gray-300 mb-2">
              <i className="fas fa-map-marker-alt mr-2"></i>No. 2 along Jahun
              Road, Dundun, Ajingi L.G.A, Kano State
            </p>
            <p className="text-gray-300 mb-2">
              <i className="fas fa-envelope mr-2"></i>
              <a
                href="mailto:admissions@macohst.edu.ng"
                className="hover:text-primary-400"
              >
                admissions@macohst.edu.ng
              </a>
            </p>
            <p className="text-gray-300 mb-4">
              <i className="fas fa-phone mr-2"></i>08068403357, 0705 748 7450
            </p>
            <div className="flex space-x-4">
              <a
                href="#"
                className="text-gray-300 hover:text-primary-400 transition-colors"
              >
                <i className="fab fa-facebook-f"></i>
              </a>
              <a
                href="#"
                className="text-gray-300 hover:text-primary-400 transition-colors"
              >
                <i className="fab fa-twitter"></i>
              </a>
              <a
                href="#"
                className="text-gray-300 hover:text-primary-400 transition-colors"
              >
                <i className="fab fa-linkedin-in"></i>
              </a>
            </div>
          </div>
        </div>

        {/* Copyright */}
        <div className="border-t border-gray-700 pt-8 text-center text-gray-400">
          <p>
            &copy; {new Date().getFullYear()} Mahmud Amin College of Health
            Science and Technology. All rights reserved.
          </p>
          <p className="text-sm mt-1">Proudly established by Hon. Matawalle</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
