
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  Link,
  useLocation,
} from "react-router-dom";

import { AuthProvider } from "./context/AuthContext";

import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";

import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import EmployeeProfile from "./pages/EmployeeProfile";
import CompanyProfile from "./pages/CompanyProfile";
import AdminDashboard from "./pages/AdminDashboard";

import CreateJob from "./pages/CreateJob";
import MyJobs from "./pages/MyJobs";
import Jobs from "./pages/Jobs";
import JobDetails from "./pages/JobDetails";
import Applicants from "./pages/Applicants";
import MyApplications from "./pages/MyApplications";
import SavedJobs from "./pages/SavedJobs";
import AdminUsers from "./pages/admin/AdminUsers";
import AdminJobs from "./pages/admin/AdminJobs";
import AdminAnalytics from "./pages/admin/AdminAnalytics";

function AppContent() {
  const location = useLocation();

  // Hide common navbar and footer on admin pages
  const isAdminRoute = location.pathname.startsWith("/admin");

  return (
    <div className="min-h-screen bg-page">
      <div className="mx-auto min-h-screen max-w-[1600px] overflow-hidden bg-white shadow-xl shadow-green-900/5">

        {/* Common Navbar - hidden for admin */}
        {!isAdminRoute && <Navbar />}

        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register/:role" element={<Register />} />

          {/* Employee Routes */}
          <Route element={<ProtectedRoute allowedRoles={["employee"]} />}>
            <Route
              path="/employee/dashboard"
              element={<Dashboard />}
            />

            <Route
              path="/employee/profile"
              element={<EmployeeProfile />}
            />

            <Route
              path="/employee/applications"
              element={<MyApplications />}
            />

            <Route
              path="/employee/saved-jobs"
              element={<SavedJobs />}
            />
          </Route>

          {/* Employer Routes */}
          <Route element={<ProtectedRoute allowedRoles={["employer"]} />}>
            <Route
              path="/employer/dashboard"
              element={<Dashboard />}
            />

            <Route
              path="/employer/profile"
              element={<CompanyProfile />}
            />

            <Route
              path="/employer/jobs/new"
              element={<CreateJob />}
            />

            <Route
              path="/employer/jobs"
              element={<MyJobs />}
            />

            <Route
              path="/employer/jobs/:jobId/applicants"
              element={<Applicants />}
            />
          </Route>

          {/* Admin Routes */}
          <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
            <Route
              path="/admin/dashboard"
              element={<AdminDashboard />}
            />
            <Route path="/admin/users" element={<AdminUsers />} />
            <Route
  path="/admin/jobs"
  element={<AdminJobs />}
/>
            <Route
  path="/admin/analytics"
  element={<AdminAnalytics />}
/>
          </Route>

          {/* Public Job Routes */}
          <Route path="/jobs" element={<Jobs />} />

          <Route path="/jobs/:id" element={<JobDetails />} />

          {/* About */}
          <Route
            path="/about"
            element={
              <div className="min-h-[70vh] px-5 py-20 text-center">
                <h1 className="font-heading text-3xl font-bold text-brand">
                  About CareerConnect
                </h1>

                <p className="mt-3 text-slate-500">
                  Connecting talent with opportunity.
                </p>

                <Link
                  to="/"
                  className="mt-6 inline-block rounded-full bg-brand px-6 py-3 text-sm font-bold text-white"
                >
                  Back to Home
                </Link>
              </div>
            }
          />

          {/* Invalid Routes */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>

        {/* Common Footer - hidden for admin */}
        {!isAdminRoute && (
          <footer className="border-t border-green-100 bg-[#f4f9f1] px-5 py-8 text-center">
            <h3 className="font-heading text-lg font-extrabold text-brand">
              CareerConnect
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              Connecting talent with opportunity.
            </p>

            <p className="mt-3 text-xs text-slate-400">
              © 2026 CareerConnect. All rights reserved.
            </p>
          </footer>
        )}

      </div>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </BrowserRouter>
  );
}
