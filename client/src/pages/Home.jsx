import { Link } from "react-router-dom";
import Proprietor from "../components/Proprietor"; // Patron recognition section
import logoImage from "../assets/images/mahcost_logo.jpeg"; // Import local logo

const Home = () => {
  return (
    <div className="min-h-screen flex flex-col">
      {/* Hero Section - Redesigned based on plan */}
      <section className="relative bg-gradient-to-r from-primary-600 to-primary-800 text-white overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute inset-0 bg-grid-pattern"></div>
        </div>
        <div className="container mx-auto px-4 sm:px-6 relative z-10">
          <div className="flex flex-col lg:flex-row items-center pt-16 pb-20 sm:pt-20 sm:pb-32">
            <div className="lg:w-1/2 lg:pr-8 mb-10 lg:mb-0">
              <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold mb-4 sm:mb-6 leading-tight">
                Mahmud Amin College of Health Science and Technology
              </h1>
              <p className="text-lg sm:text-xl md:text-2xl mb-6 sm:mb-8 opacity-90 max-w-lg">
                Excellence in Healthcare Education and Training for the Next
                Generation of Professionals
              </p>
              <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-start">
                <Link
                  to="/admissions"
                  className="btn-primary text-base sm:text-lg px-6 py-3 sm:px-8 sm:py-3 shadow-lg hover:shadow-xl transition-shadow"
                >
                  Apply Now
                </Link>
                <Link
                  to="/programs"
                  className="btn-secondary text-base sm:text-lg px-6 py-3 sm:px-8 sm:py-3 shadow-lg hover:shadow-xl transition-shadow"
                >
                  Explore Programs
                </Link>
              </div>
            </div>
            <div className="lg:w-1/2">
              <div className="bg-white rounded-2xl shadow-2xl p-4 sm:p-6 transform rotate-1 transition-transform hover:rotate-0 hover:scale-105">
                <img
                  src={logoImage}
                  alt="MACOHST Campus"
                  className="rounded-xl w-full h-auto"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Patron Recognition Section - Prominent placement as requested */}
      <Proprietor />

      {/* Enhanced Features Section with Better Visual Hierarchy */}
      <section className="py-16 sm:py-20 bg-white">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="text-center mb-12 sm:mb-16">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900 mb-3 sm:mb-4">
              Why Choose MACOHST?
            </h2>
            <p className="text-base sm:text-xl text-gray-600 max-w-3xl mx-auto">
              We provide quality education and training for the next generation
              of healthcare professionals
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
            <div className="text-center p-5 sm:p-6 bg-gray-50 rounded-xl hover:shadow-lg transition-shadow">
              <div className="w-12 h-12 sm:w-16 sm:h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-3 sm:mb-4 transform transition-transform hover:scale-110">
                <span className="text-xl sm:text-2xl">🎓</span>
              </div>
              <h3 className="text-lg sm:text-xl font-semibold mb-2 sm:mb-3">
                Quality Education
              </h3>
              <p className="text-sm sm:text-base text-gray-600">
                Accredited programs with experienced faculty and modern teaching
                methods that prepare students for real-world challenges
              </p>
            </div>

            <div className="text-center p-5 sm:p-6 bg-gray-50 rounded-xl hover:shadow-lg transition-shadow">
              <div className="w-12 h-12 sm:w-16 sm:h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-3 sm:mb-4 transform transition-transform hover:scale-110">
                <span className="text-xl sm:text-2xl">🏥</span>
              </div>
              <h3 className="text-lg sm:text-xl font-semibold mb-2 sm:mb-3">
                Practical Training
              </h3>
              <p className="text-sm sm:text-base text-gray-600">
                Hands-on experience with state-of-the-art equipment and clinical
                placements in leading healthcare facilities
              </p>
            </div>

            <div className="text-center p-5 sm:p-6 bg-gray-50 rounded-xl hover:shadow-lg transition-shadow">
              <div className="w-12 h-12 sm:w-16 sm:h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-3 sm:mb-4 transform transition-transform hover:scale-110">
                <span className="text-xl sm:text-2xl">📈</span>
              </div>
              <h3 className="text-lg sm:text-xl font-semibold mb-2 sm:mb-3">
                Career Opportunities
              </h3>
              <p className="text-sm sm:text-base text-gray-600">
                Strong industry connections and job placement support for
                graduates through our dedicated career services
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Enhanced Programs Preview with Better Visuals */}
      <section className="py-16 sm:py-20 bg-gray-50">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="text-center mb-12 sm:mb-16">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900 mb-3 sm:mb-4">
              Our Programs
            </h2>
            <p className="text-base sm:text-xl text-gray-600">
              Comprehensive healthcare programs designed for your career success
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {[
              "Community Health Extension Worker (CHEW)",
              "Environmental Health Technology",
              "Health Information Management",
              "Medical Laboratory Technology",
              "Public Health Technology",
              "Dental Therapy",
            ].map((program, index) => (
              <div
                key={index}
                className="bg-white rounded-xl shadow-md p-5 sm:p-6 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1"
              >
                <div className="w-10 h-10 sm:w-12 sm:h-12 bg-primary-100 rounded-full flex items-center justify-center text-primary-600 mb-3 sm:mb-4">
                  {index + 1}
                </div>
                <h3 className="text-base sm:text-xl font-semibold mb-2 sm:mb-3 text-primary-800">
                  {program}
                </h3>
                <p className="text-sm text-gray-600 mb-3 sm:mb-4">
                  Comprehensive training program with both theoretical and
                  practical components to prepare you for a successful career
                </p>
                <Link
                  to="/programs"
                  className="text-primary-600 hover:text-primary-700 font-medium flex items-center text-sm"
                >
                  Learn more <span className="ml-1 sm:ml-2">→</span>
                </Link>
              </div>
            ))}
          </div>

          <div className="text-center mt-10 sm:mt-12">
            <Link
              to="/programs"
              className="btn-primary px-6 py-3 sm:px-8 sm:py-3 shadow-lg hover:shadow-xl transition-shadow text-sm sm:text-base"
            >
              View All Programs
            </Link>
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-16 sm:py-20 bg-white">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="text-center mb-12 sm:mb-16">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900 mb-3 sm:mb-4">
              What Our Alumni Say
            </h2>
            <p className="text-base sm:text-xl text-gray-600 max-w-3xl mx-auto">
              Hear from successful graduates who are making an impact in the
              healthcare field
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
            <div className="bg-gray-50 rounded-xl p-5 sm:p-8 shadow-md hover:shadow-lg transition-shadow">
              <div className="flex items-center mb-3 sm:mb-4">
                <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-primary-100 flex items-center justify-center mr-3 sm:mr-4">
                  <span className="text-base sm:text-xl">👩‍⚕️</span>
                </div>
                <div>
                  <h4 className="font-semibold text-sm sm:text-base">
                    Amina Bello
                  </h4>
                  <p className="text-xs sm:text-sm text-gray-600">
                    Public Health Officer
                  </p>
                </div>
              </div>
              <p className="text-gray-700 italic text-sm sm:text-base">
                "MACOHST provided me with the skills and knowledge to make a
                real difference in my community. The practical training was
                invaluable."
              </p>
            </div>

            <div className="bg-gray-50 rounded-xl p-5 sm:p-8 shadow-md hover:shadow-lg transition-shadow">
              <div className="flex items-center mb-3 sm:mb-4">
                <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-primary-100 flex items-center justify-center mr-3 sm:mr-4">
                  <span className="text-base sm:text-xl">👨‍⚕️</span>
                </div>
                <div>
                  <h4 className="font-semibold text-sm sm:text-base">
                    Abubakar Usman
                  </h4>
                  <p className="text-xs sm:text-sm text-gray-600">
                    Medical Lab Scientist
                  </p>
                </div>
              </div>
              <p className="text-gray-700 italic text-sm sm:text-base">
                "The state-of-the-art facilities and dedicated instructors
                prepared me well for my career in medical laboratory
                technology."
              </p>
            </div>

            <div className="bg-gray-50 rounded-xl p-5 sm:p-8 shadow-md hover:shadow-lg transition-shadow">
              <div className="flex items-center mb-3 sm:mb-4">
                <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-primary-100 flex items-center justify-center mr-3 sm:mr-4">
                  <span className="text-base sm:text-xl">👩‍🎓</span>
                </div>
                <div>
                  <h4 className="font-semibold text-sm sm:text-base">
                    Zainab Musa
                  </h4>
                  <p className="text-xs sm:text-sm text-gray-600">
                    Health Information Manager
                  </p>
                </div>
              </div>
              <p className="text-gray-700 italic text-sm sm:text-base">
                "The comprehensive curriculum and hands-on experience gave me a
                solid foundation for my career in health information
                management."
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* News/Updates Section */}
      <section className="py-16 sm:py-20 bg-gray-50">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="text-center mb-12 sm:mb-16">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900 mb-3 sm:mb-4">
              News & Updates
            </h2>
            <p className="text-base sm:text-xl text-gray-600 max-w-3xl mx-auto">
              Stay informed about the latest developments and achievements at
              MACOHST
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            <div className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-xl transition-shadow">
              <img
                src="https://picsum.photos/400/250?random=1"
                alt="Campus Event"
                className="w-full h-40 sm:h-48 object-cover"
              />
              <div className="p-5 sm:p-6">
                <div className="text-xs sm:text-sm text-gray-500 mb-2">
                  April 5, 2025
                </div>
                <h3 className="text-base sm:text-xl font-semibold mb-2 sm:mb-3">
                  Annual Health Symposium
                </h3>
                <p className="text-sm text-gray-600 mb-3 sm:mb-4">
                  MACOHST hosts its annual health symposium featuring industry
                  leaders and experts.
                </p>
                <Link
                  to="/news"
                  className="text-primary-600 hover:text-primary-700 font-medium text-sm"
                >
                  Read more →
                </Link>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-xl transition-shadow">
              <img
                src="https://picsum.photos/400/250?random=2"
                alt="Research Achievement"
                className="w-full h-40 sm:h-48 object-cover"
              />
              <div className="p-5 sm:p-6">
                <div className="text-xs sm:text-sm text-gray-500 mb-2">
                  March 28, 2025
                </div>
                <h3 className="text-base sm:text-xl font-semibold mb-2 sm:mb-3">
                  Research Breakthrough
                </h3>
                <p className="text-sm text-gray-600 mb-3 sm:mb-4">
                  Our faculty publishes groundbreaking research on community
                  health interventions.
                </p>
                <Link
                  to="/news"
                  className="text-primary-600 hover:text-primary-700 font-medium text-sm"
                >
                  Read more →
                </Link>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-xl transition-shadow">
              <img
                src="https://picsum.photos/400/250?random=3"
                alt="Student Achievement"
                className="w-full h-40 sm:h-48 object-cover"
              />
              <div className="p-5 sm:p-6">
                <div className="text-xs sm:text-sm text-gray-500 mb-2">
                  March 20, 2025
                </div>
                <h3 className="text-base sm:text-xl font-semibold mb-2 sm:mb-3">
                  Student Achievement Award
                </h3>
                <p className="text-sm text-gray-600 mb-3 sm:mb-4">
                  MACOHST student wins national award for excellence in public
                  health research.
                </p>
                <Link
                  to="/news"
                  className="text-primary-600 hover:text-primary-700 font-medium text-sm"
                >
                  Read more →
                </Link>
              </div>
            </div>
          </div>

          <div className="text-center mt-10 sm:mt-12">
            <Link
              to="/news"
              className="btn-primary px-6 py-3 sm:px-8 sm:py-3 shadow-lg hover:shadow-xl transition-shadow text-sm sm:text-base"
            >
              View All News
            </Link>
          </div>
        </div>
      </section>

      {/* CTA Section with Enhanced Visuals */}
      <section className="py-16 sm:py-20 bg-primary-700 text-white">
        <div className="container mx-auto px-4 sm:px-6 text-center">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-4 sm:mb-6">
            Ready to Start Your Healthcare Career?
          </h2>
          <p className="text-base sm:text-xl mb-6 sm:mb-8 opacity-90 max-w-3xl mx-auto">
            Join hundreds of successful healthcare professionals who started
            their journey at MACOHST
          </p>
          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center">
            <Link
              to="/admissions"
              className="bg-white text-primary-700 px-6 py-3 sm:px-8 sm:py-3 rounded-lg font-semibold hover:bg-gray-100 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl text-sm sm:text-base"
            >
              Apply for Admission
            </Link>
            <Link
              to="/contact"
              className="border-2 border-white px-6 py-3 sm:px-8 sm:py-3 rounded-lg font-semibold hover:bg-white hover:text-primary-700 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl text-sm sm:text-base"
            >
              Contact Us
            </Link>
          </div>
        </div>
      </section>

      {/* Footer is rendered globally in App.jsx */}
    </div>
  );
};

export default Home;
