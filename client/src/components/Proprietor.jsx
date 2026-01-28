import proprietorImage from "../assets/images/proprietor.jpg"; // Import local proprietor image

const Proprietor = () => {
  return (
    <section className="py-16 bg-gradient-to-r from-amber-50 to-orange-50">
      <div className="container mx-auto px-4 sm:px-6">
        <div className="text-center mb-12">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900 mb-3">
            Under the Esteemed Patronage of Our Founding Patron
          </h2>
          <p className="text-base sm:text-xl text-gray-600 max-w-3xl mx-auto">
            Guided by the visionary leadership of Alhaji Yahuza Muhammad
          </p>
        </div>

        <div className="max-w-4xl mx-auto bg-white rounded-2xl shadow-xl overflow-hidden">
          <div className="md:flex">
            <div className="md:w-2/5 bg-gradient-to-br from-blue-600 to-blue-800 flex items-center justify-center p-8">
              <div className="text-center text-white">
                <div className="w-24 h-24 bg-white bg-opacity-20 rounded-full flex items-center justify-center mx-auto mb-4 overflow-hidden">
                  <img
                    src={proprietorImage}
                    alt="Alhaji Yahuza Muhammad"
                    className="w-full h-full object-cover"
                  />
                </div>
                <h3 className="text-xl font-bold mb-2">Founding Patron</h3>
                <p className="text-blue-100 text-sm">Visionary Leader</p>
              </div>
            </div>

            <div className="md:w-3/5 p-6 sm:p-8">
              <div className="h-full flex flex-col justify-center">
                <h3 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">
                  Alhaji Yahuza Muhammad
                </h3>

                <div className="mb-4">
                  <p className="text-primary-600 font-semibold text-lg mb-1">
                    Retired Comptroller of Customs
                  </p>
                  <p className="text-amber-600 font-medium">
                    Matawallen Gaya Emirate
                  </p>
                </div>

                <p className="text-gray-700 mb-6 leading-relaxed">
                  With a distinguished career spanning decades in the Nigeria
                  Customs Service and continued service as a respected title
                  holder in the Gaya Emirate, Alhaji Yahuza Muhammad brings a
                  wealth of leadership experience and unwavering commitment to
                  educational excellence and community development.
                </p>

                <div className="bg-amber-50 border-l-4 border-amber-500 p-4 mb-6">
                  <p className="text-amber-800 italic text-sm sm:text-base">
                    "Education is the foundation of a healthy society, and
                    healthcare education is the cornerstone of national
                    development. Our mission is to cultivate the next generation
                    of healthcare professionals who will serve with excellence
                    and compassion."
                  </p>
                </div>

                <div className="flex flex-wrap gap-3 text-xs sm:text-sm">
                  <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full">
                    Public Service
                  </span>
                  <span className="bg-green-100 text-green-800 px-3 py-1 rounded-full">
                    Education Advocacy
                  </span>
                  <span className="bg-amber-100 text-amber-800 px-3 py-1 rounded-full">
                    Community Development
                  </span>
                  <span className="bg-purple-100 text-purple-800 px-3 py-1 rounded-full">
                    Traditional Leadership
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Additional Impact Section */}
        <div className="max-w-4xl mx-auto mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center p-6 bg-white rounded-lg shadow-md">
            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg
                className="w-6 h-6 text-blue-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 14l9-5-9-5-9 5 9 5z"
                />
              </svg>
            </div>
            <h4 className="font-semibold text-gray-900 mb-2">
              Educational Vision
            </h4>
            <p className="text-gray-600 text-sm">
              Championing quality healthcare education
            </p>
          </div>

          <div className="text-center p-6 bg-white rounded-lg shadow-md">
            <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg
                className="w-6 h-6 text-green-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
                />
              </svg>
            </div>
            <h4 className="font-semibold text-gray-900 mb-2">
              Community Impact
            </h4>
            <p className="text-gray-600 text-sm">
              Dedicated to societal development
            </p>
          </div>

          <div className="text-center p-6 bg-white rounded-lg shadow-md">
            <div className="w-12 h-12 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg
                className="w-6 h-6 text-amber-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
                />
              </svg>
            </div>
            <h4 className="font-semibold text-gray-900 mb-2">
              Quality Assurance
            </h4>
            <p className="text-gray-600 text-sm">
              Ensuring excellence in training
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Proprietor;
