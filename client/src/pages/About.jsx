import Layout from "../components/Layout";

const About = () => {
  return (
    <Layout>
      <div className="container mx-auto px-4 py-8">
        {/* Hero Section */}
        <div className="bg-gradient-to-r from-primary-600 to-primary-800 rounded-2xl p-8 text-white mb-12">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-4xl font-bold mb-4">About MACOHST</h1>
            <p className="text-xl opacity-90">
              Mahmud Amin College of Health Science and Technology - Excellence
              in healthcare education and innovation
            </p>
          </div>
        </div>

        {/* Mission and Vision */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
          <div className="bg-white rounded-xl shadow-md p-6">
            <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center mb-4">
              <span className="text-2xl">🎯</span>
            </div>
            <h2 className="text-2xl font-bold mb-4">Our Mission</h2>
            <p className="text-gray-600">
              To provide quality education and training in health sciences that
              produces competent, compassionate, and ethical healthcare
              professionals who can meet the healthcare needs of our society
              through innovative teaching, research, and community service.
            </p>
          </div>

          <div className="bg-white rounded-xl shadow-md p-6">
            <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center mb-4">
              <span className="text-2xl">👁️</span>
            </div>
            <h2 className="text-2xl font-bold mb-4">Our Vision</h2>
            <p className="text-gray-600">
              To be a leading institution in health science education,
              recognized for excellence in producing healthcare professionals
              who are catalysts for positive change in the healthcare delivery
              system in Nigeria and beyond.
            </p>
          </div>
        </div>

        {/* History Section */}
        <div className="bg-white rounded-xl shadow-md p-8 mb-12">
          <h2 className="text-3xl font-bold mb-6 text-center">Our History</h2>
          <div className="prose max-w-none text-gray-600">
            <p>
              Established with a vision to transform healthcare education in
              Northern Nigeria, Mahmud Amin College of Health Science and
              Technology has been at the forefront of producing qualified
              healthcare professionals since its inception.
            </p>
            <p>
              Located in Dun-Dun, Ajingi Local Government of Kano State, our
              institution has grown from humble beginnings to become a center of
              excellence in health science education. We pride ourselves on our
              state-of-the-art facilities, experienced faculty, and commitment
              to practical, hands-on learning.
            </p>
            <p>
              Our graduates are making significant contributions to the
              healthcare sector across Nigeria, serving in various capacities
              from community health to specialized medical fields.
            </p>
          </div>
        </div>

        {/* Values Section */}
        <div className="mb-12">
          <h2 className="text-3xl font-bold mb-8 text-center">
            Our Core Values
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                icon: "⭐",
                title: "Excellence",
                description:
                  "We strive for the highest standards in education, research, and service delivery.",
              },
              {
                icon: "🤝",
                title: "Integrity",
                description:
                  "We maintain honesty, transparency, and ethical conduct in all our activities.",
              },
              {
                icon: "❤️",
                title: "Compassion",
                description:
                  "We cultivate empathy and care for patients and the community we serve.",
              },
              {
                icon: "🌍",
                title: "Innovation",
                description:
                  "We embrace new ideas and technologies to advance healthcare education.",
              },
              {
                icon: "👥",
                title: "Teamwork",
                description:
                  "We collaborate across disciplines to achieve common goals.",
              },
              {
                icon: "🏛️",
                title: "Professionalism",
                description:
                  "We uphold the highest standards of professional conduct and ethics.",
              },
            ].map((value, index) => (
              <div
                key={index}
                className="bg-white rounded-xl shadow-md p-6 text-center"
              >
                <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl">{value.icon}</span>
                </div>
                <h3 className="text-xl font-semibold mb-2">{value.title}</h3>
                <p className="text-gray-600">{value.description}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Leadership Team */}
        <div className="bg-white rounded-xl shadow-md p-8">
          <h2 className="text-3xl font-bold mb-8 text-center">
            Our Leadership
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              {
                name: "Dr. Mahmud Amin",
                position: "Founder & Chairman",
                bio: "Visionary leader with over 20 years of experience in healthcare education.",
              },
              {
                name: "Prof. Aisha Bello",
                position: "Principal",
                bio: "Distinguished academic with expertise in public health and administration.",
              },
              {
                name: "Dr. Chinedu Okoro",
                position: "Academic Director",
                bio: "Specialist in curriculum development and quality assurance.",
              },
            ].map((leader, index) => (
              <div key={index} className="text-center">
                <div className="w-32 h-32 bg-gray-200 rounded-full mx-auto mb-4 flex items-center justify-center">
                  <span className="text-4xl">👤</span>
                </div>
                <h3 className="text-xl font-semibold mb-2">{leader.name}</h3>
                <p className="text-primary-600 font-medium mb-2">
                  {leader.position}
                </p>
                <p className="text-gray-600">{leader.bio}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default About;
