import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import PublicLayout from "./components/PublicLayout";
import Footer from "./components/Footer";
import Navigation from "./components/Navigation";
import Home from "./pages/Home";
import About from "./pages/About";
import Programs from "./pages/Programs";
import Admissions from "./pages/Admissions";
import Contact from "./pages/Contact";
import ApplicationStatus from "./pages/ApplicationStatus";
import AdminLogin from "./pages/Admin/AdminLogin";
import AdminDashboard from "./pages/Admin/AdminDashboard";
import Applications from "./pages/Admin/Applications";
import Courses from "./pages/Admin/Courses";
import Students from "./pages/Admin/Students";
import Users from "./pages/Admin/Users";
import Inquiries from "./pages/Admin/Inquiries";
import AdminAnalytics from "./pages/Admin/AdminAnalytics";
import AdminSettings from "./pages/Admin/AdminSettings";
import AdmissionForm from "./components/AdmissionForm";
import StudentLogin from "./pages/Student/StudentLogin";
import StudentRegister from "./pages/Student/StudentRegister";
import StudentDashboard from "./pages/Student/StudentDashboard";
import StudentApplications from "./pages/Student/StudentApplications";
import StudentProfile from "./pages/Student/StudentProfile";
import StudentDocuments from "./pages/Student/StudentDocuments";
import StudentPayments from "./pages/Student/StudentPayments";
import StudentCourses from "./pages/Student/StudentCourses";
import PaymentVerify from "./pages/PaymentVerify";
// Added import for VerifyEmail component
import VerifyEmail from "./pages/Student/VerifyEmail";
// Added imports for missing admin components
import ProgramsManagement from "./pages/Admin/ProgramsManagement";
import SubjectsManagement from "./pages/Admin/SubjectsManagement";
import Fees from "./pages/Admin/Fees";

// Create a custom layout without footer for admissions page
const AdmissionsLayout = ({ children }) => {
  return (
    <div className="min-h-screen flex flex-col">
      <Navigation />
      <main className="flex-grow">{children}</main>
    </div>
  );
};

function App() {
  return (
    <Router>
      <div className="min-h-screen flex flex-col">
        <Routes>
          {/* Public Routes with PublicLayout */}
          <Route
            path="/"
            element={
              <PublicLayout>
                <Home />
              </PublicLayout>
            }
          />
          <Route
            path="/about"
            element={
              <PublicLayout>
                <About />
              </PublicLayout>
            }
          />
          <Route
            path="/programs"
            element={
              <PublicLayout>
                <Programs />
              </PublicLayout>
            }
          />
          <Route
            path="/admissions"
            element={
              <AdmissionsLayout>
                <Admissions />
              </AdmissionsLayout>
            }
          />
          <Route
            path="/admissions/apply"
            element={
              <AdmissionsLayout>
                <Admissions />
              </AdmissionsLayout>
            }
          />
          <Route
            path="/contact"
            element={
              <PublicLayout>
                <Contact />
              </PublicLayout>
            }
          />
          <Route
            path="/application-status"
            element={
              <PublicLayout>
                <ApplicationStatus />
              </PublicLayout>
            }
          />

          {/* Admin Routes (no footer) */}
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
          <Route path="/admin/applications" element={<Applications />} />
          <Route path="/admin/courses" element={<Courses />} />
          <Route path="/admin/students" element={<Students />} />
          <Route path="/admin/users" element={<Users />} />
          <Route path="/admin/inquiries" element={<Inquiries />} />
          <Route path="/admin/analytics" element={<AdminAnalytics />} />
          <Route path="/admin/settings" element={<AdminSettings />} />
          {/* Added missing admin routes */}
          <Route path="/admin/programs" element={<ProgramsManagement />} />
          <Route path="/admin/subjects" element={<SubjectsManagement />} />
          <Route path="/admin/fees" element={<Fees />} />

          {/* Student Portal Routes (no footer) */}
          <Route path="/student/login" element={<StudentLogin />} />
          <Route path="/student/register" element={<StudentRegister />} />
          <Route path="/student/dashboard" element={<StudentDashboard />} />
          <Route
            path="/student/applications"
            element={<StudentApplications />}
          />
          <Route path="/student/profile" element={<StudentProfile />} />
          <Route path="/student/documents" element={<StudentDocuments />} />
          <Route path="/student/payments" element={<StudentPayments />} />
          <Route path="/student/courses" element={<StudentCourses />} />
          {/* Added email verification route */}
          <Route path="/student/verify-email" element={<VerifyEmail />} />
          <Route path="/payment-verify" element={<PaymentVerify />} />

          {/* Redirects */}
          <Route
            path="/admin"
            element={<Navigate to="/admin/dashboard" replace />}
          />

          {/* 404 Page */}
          <Route
            path="*"
            element={
              <PublicLayout>
                <div className="container mx-auto px-4 py-16 text-center">
                  <h1 className="text-4xl font-bold text-gray-900 mb-4">
                    Page Not Found
                  </h1>
                  <p className="text-gray-600 mb-8">
                    The page you're looking for doesn't exist.
                  </p>
                  <a href="/" className="btn-primary">
                    Go Home
                  </a>
                </div>
              </PublicLayout>
            }
          />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
