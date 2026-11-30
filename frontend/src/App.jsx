import {
  BrowserRouter,
  Routes,
  Route
} from "react-router-dom";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import Accessibility from "./components/Accessibility";

import Home from "./pages/Home";
import Login from "./pages/Login";

// Admin Portal

import AdminLogin from "./pages/admin/AdminLogin";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminLayout from "./components/admin/AdminLayout";
import ManageUsers from "./pages/admin/ManageUsers";
import ManageEmployers from "./pages/admin/ManageEmployers";
import ManageJobs from "./pages/admin/ManageJobs";
import Applications from "./pages/admin/Applications";
import Reports from "./pages/admin/Reports";
import Settings from "./pages/admin/Settings";

// Employer Portal

import EmployerRegister from "./pages/employer/EmployerRegister";
import EmployerLogin from "./pages/employer/EmployerLogin";
import EmployerDashboard from "./pages/employer/EmployerDashboard";
import EmployerLayout from "./components/employer/EmployerLayout";


function ComingSoon({ title }) {

  return (

    <section className="rounded-2xl bg-white p-8 shadow-sm">

      <h1 className="text-3xl font-bold text-slate-900">
        {title}
      </h1>

      <p className="mt-4 text-slate-600">
        This module will be implemented in the next phase.
      </p>

    </section>

  );

}


function App() {

  return (

    <BrowserRouter>

      <div className="min-h-screen bg-slate-50">

        <a
          href="#main-content"
          className="sr-only z-50 rounded-lg bg-white p-4 text-black focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
        >
          Skip to main content
        </a>

        <Routes>

          {/* Homepage */}

          <Route
            path="/"
            element={
              <>
                <Navbar />
                <Home />
                <Footer />
              </>
            }
          />


          {/* Login and Registration */}

          <Route
            path="/login/:role"
            element={<Login />}
          />

          <Route
            path="/login/admin"
            element={<AdminLogin />}
          />

          <Route
            path="/login/employer"
            element={<EmployerLogin />}
          />

          <Route
            path="/register/employer"
            element={<EmployerRegister />}
          />


          {/* Admin Portal */}

          <Route
            path="/admin"
            element={<AdminLayout />}
          >

            <Route
              index
              element={<AdminDashboard />}
            />

            <Route
              path="dashboard"
              element={<AdminDashboard />}
            />

            <Route
              path="users"
              element={<ManageUsers />}
            />

            <Route
              path="employers"
              element={<ManageEmployers />}
            />

            <Route
              path="jobs"
              element={<ManageJobs />}
            />

            <Route
              path="applications"
              element={<Applications />}
            />

            <Route
              path="reports"
              element={<Reports />}
            />

            <Route
              path="settings"
              element={<Settings />}
            />

          </Route>


          {/* Employer Portal */}

          <Route
            path="/employer"
            element={<EmployerLayout />}
          >

            <Route
              index
              element={<EmployerDashboard />}
            />

            <Route
              path="dashboard"
              element={<EmployerDashboard />}
            />

            <Route
              path="profile"
              element={
                <ComingSoon title="Company Profile" />
              }
            />

            <Route
              path="post-job"
              element={
                <ComingSoon title="Create Job Posting" />
              }
            />

            <Route
              path="jobs"
              element={
                <ComingSoon title="Manage Jobs" />
              }
            />

            <Route
              path="applicants"
              element={
                <ComingSoon title="Manage Applicants" />
              }
            />

            <Route
              path="skill-matching"
              element={
                <ComingSoon title="AI Skill Matching" />
              }
            />

            <Route
              path="analytics"
              element={
                <ComingSoon title="Recruitment Analytics" />
              }
            />

            <Route
              path="settings"
              element={
                <ComingSoon title="Employer Settings" />
              }
            />

          </Route>

        </Routes>

        <Accessibility />

      </div>

    </BrowserRouter>

  );

}

export default App;