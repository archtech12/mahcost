import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Layout from "../components/Layout";
import axios from "axios";

const Programs = () => {
  const [activeTab, setActiveTab] = useState("all");
  const [programs, setPrograms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        const response = await axios.get(
          `${import.meta.env.VITE_API_URL}/programs`
        );

        // Normalize to expected shape
        const mapped = response.data.map((program) => ({
          id: program._id,
          title: program.name,
          category: (program.department || "other")
            .toLowerCase()
            .includes("env")
            ? "environmental"
            : "all",
          duration: program.duration,
          requirements: Array.isArray(program.requirements)
            ? program.requirements
            : [],
          description: program.description,
          image: "🎓",
        }));
        setPrograms(mapped);
      } catch (e) {
        setError(e.response?.data?.message || "Failed to load programs");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const categories = [
    { id: "all", name: "All Programs" },
    { id: "community", name: "Community Health" },
    { id: "environmental", name: "Environmental Health" },
    { id: "management", name: "Health Management" },
    { id: "laboratory", name: "Laboratory Sciences" },
    { id: "public", name: "Public Health" },
    { id: "dental", name: "Dental Sciences" },
  ];

  const filteredPrograms =
    activeTab === "all"
      ? programs
      : programs.filter((program) => program.category === activeTab);

  return (
    <Layout>
      <div className="container mx-auto px-4 py-8">
        {/* Hero Section */}
        <div className="bg-gradient-to-r from-primary-600 to-primary-800 rounded-2xl p-8 text-white mb-12 text-center">
          <h1 className="text-4xl font-bold mb-4">Academic Programs</h1>
          <p className="text-xl opacity-90 max-w-2xl mx-auto">
            Discover our comprehensive range of health science programs designed
            to launch your career in healthcare
          </p>
        </div>

        {/* Program Categories */}
        <div className="mb-8">
          <div className="flex flex-wrap gap-2 justify-center">
            {categories.map((category) => (
              <button
                key={category.id}
                onClick={() => setActiveTab(category.id)}
                className={`px-6 py-3 rounded-full font-medium transition-colors ${
                  activeTab === category.id
                    ? "bg-primary-600 text-white"
                    : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                }`}
              >
                {category.name}
              </button>
            ))}
          </div>
        </div>

        {/* Programs Grid */}
        {loading && (
          <div className="text-center text-gray-600 mb-8">
            Loading programs...
          </div>
        )}
        {error && <div className="text-center text-red-600 mb-8">{error}</div>}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
          {filteredPrograms.map((program) => (
            <div
              key={program.id}
              className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-lg transition-shadow"
            >
              <div className="p-6">
                <div className="w-16 h-16 bg-primary-100 rounded-lg flex items-center justify-center mb-4 text-2xl">
                  {program.image}
                </div>
                <h3 className="text-xl font-bold mb-3 text-gray-900">
                  {program.title}
                </h3>
                <p className="text-gray-600 mb-4">{program.description}</p>

                <div className="space-y-2 mb-4">
                  <div className="flex items-center text-sm text-gray-500">
                    <span className="font-medium">Duration:</span>
                    <span className="ml-2">{program.duration}</span>
                  </div>
                  <div className="text-sm text-gray-500">
                    <span className="font-medium">Requirements:</span>
                    <ul className="list-disc list-inside ml-4 mt-1">
                      {Array.isArray(program.requirements) &&
                        program.requirements.map((req, index) => (
                          <li key={index}>{req}</li>
                        ))}
                    </ul>
                  </div>
                </div>

                <Link
                  to="/admissions"
                  className="w-full bg-primary-600 hover:bg-primary-700 text-white py-2 px-4 rounded-lg text-center block transition-colors"
                >
                  Apply Now
                </Link>
              </div>
            </div>
          ))}
        </div>

        {/* Additional Information */}
        <div className="bg-white rounded-xl shadow-md p-8">
          <h2 className="text-2xl font-bold mb-6 text-center">
            Why Choose Our Programs?
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                icon: "🎓",
                title: "Accredited",
                description:
                  "All programs fully accredited by relevant regulatory bodies",
              },
              {
                icon: "👨‍🏫",
                title: "Expert Faculty",
                description:
                  "Learn from experienced healthcare professionals and educators",
              },
              {
                icon: "🔬",
                title: "Modern Facilities",
                description:
                  "State-of-the-art laboratories and learning resources",
              },
              {
                icon: "💼",
                title: "Career Support",
                description:
                  "Dedicated placement and career development services",
              },
            ].map((feature, index) => (
              <div key={index} className="text-center">
                <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                  <span className="text-xl">{feature.icon}</span>
                </div>
                <h3 className="font-semibold mb-2">{feature.title}</h3>
                <p className="text-sm text-gray-600">{feature.description}</p>
              </div>
            ))}
          </div>

          <div className="mt-8 text-center">
            <Link
              to="/contact"
              className="inline-flex items-center px-6 py-3 bg-primary-600 hover:bg-primary-700 text-white rounded-lg transition-colors"
            >
              Contact Admissions
              <svg
                className="w-4 h-4 ml-2"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M14 5l7 7m0 0l-7 7m7-7H3"
                />
              </svg>
            </Link>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Programs;
