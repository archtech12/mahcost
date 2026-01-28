const Proprietor = () => {
  return (
    <section className="py-20 bg-gradient-to-r from-primary-50 to-blue-50">
      <div className="container mx-auto px-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
              Our Visionary Leader
            </h2>
            <div className="w-24 h-1 bg-primary-600 mx-auto mb-6"></div>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Meet the distinguished leader whose vision and dedication made
              MACOHST a reality
            </p>
          </div>

          <div className="bg-white rounded-3xl shadow-2xl overflow-hidden">
            <div className="lg:flex">
              <div className="lg:w-1/2">
                <div className="relative h-96 lg:h-full">
                  <img
                    src="https://via.placeholder.com/600x400?text=Hon.+Matawalle+Photo"
                    alt="Hon. Matawalle - Proprietor and Founder"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent"></div>
                </div>
              </div>
              <div className="lg:w-1/2 p-8 lg:p-12">
                <div className="h-full flex flex-col justify-center">
                  <div className="mb-6">
                    <h3 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-2">
                      Yahuza Custom Matawallen Gaya Emirate
                    </h3>
                    <p className="text-xl text-primary-600 font-semibold mb-4">
                      Proprietor & Visionary Founder
                    </p>
                    <div className="w-16 h-1 bg-primary-600 mb-6"></div>
                  </div>

                  <div className="space-y-4 text-gray-700 leading-relaxed">
                    <p className="text-lg">
                      A distinguished leader in healthcare education, Yahuza
                      Custom Matawallen Gaya Emirate's vision has transformed
                      the landscape of medical training in Northern Nigeria. His
                      commitment to excellence and innovation has made MACOHST a
                      beacon of hope for aspiring healthcare professionals.
                    </p>
                    <p className="text-lg">
                      Under his leadership, MACOHST has become synonymous with
                      quality education, state-of-the-art facilities, and
                      comprehensive training programs that prepare students for
                      successful careers in the healthcare sector. His support
                      and contributions to education have been invaluable and
                      cannot be overemphasized.
                    </p>
                  </div>

                  <div className="mt-8 grid grid-cols-2 gap-6">
                    <div className="text-center p-4 bg-primary-50 rounded-xl">
                      <div className="text-2xl font-bold text-primary-600">
                        10+
                      </div>
                      <div className="text-sm text-gray-600">
                        Years of Leadership
                      </div>
                    </div>
                    <div className="text-center p-4 bg-primary-50 rounded-xl">
                      <div className="text-2xl font-bold text-primary-600">
                        1000+
                      </div>
                      <div className="text-sm text-gray-600">
                        Lives Impacted
                      </div>
                    </div>
                  </div>

                  <div className="mt-8">
                    <blockquote className="italic text-gray-600 border-l-4 border-primary-600 pl-4">
                      "Education is the foundation of progress, and healthcare
                      education is the cornerstone of a healthy society."
                    </blockquote>
                    <cite className="text-sm text-gray-500 mt-2 block">
                      - Yahuza Custom Matawallen Gaya Emirate
                    </cite>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Proprietor;
