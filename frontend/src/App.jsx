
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
import EmployerProfile from "./pages/employer/EmployerProfile";
import PostJob from "./pages/employer/PostJob";
import EmployerManageJobs from "./pages/employer/EmployerManageJobs";
import EmployerApplicants from "./pages/employer/EmployerApplicants";
import AISkillMatching from "./pages/employer/AISkillMatching";
import RecruitmentAnalytics from "./pages/employer/RecruitmentAnalytics";
import EmployerSettings from "./pages/employer/EmployerSettings";

// Job Seeker Portal

import UserRegister from "./pages/user/UserRegister";
import UserLogin from "./pages/user/UserLogin";
import UserDashboard from "./pages/user/UserDashboard";
import UserLayout from "./components/user/UserLayout";
import UserProfile from "./pages/user/UserProfile";
import UserResume from "./pages/user/UserResume";
import UserJobs from "./pages/user/UserJobs";
import UserRecommendations from "./pages/user/UserRecommendations";
import UserResumeAnalysis from "./pages/user/UserResumeAnalysis";
import UserApplications from "./pages/user/UserApplications";
import UserSettings from "./pages/user/UserSettings";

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

          <Route
            path="/register/user"
            element={<UserRegister />}
          />

          <Route
            path="/login/user"
            element={<UserLogin />}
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
              element={<EmployerProfile />}
            />

            <Route
              path="post-job"
              element={<PostJob />}
            />

            <Route
              path="jobs"
              element={<EmployerManageJobs />}
            />

            <Route
              path="applicants"
              element={<EmployerApplicants />}
            />

            <Route
              path="skill-matching"
              element={<AISkillMatching />}
            />

            <Route
              path="analytics"
              element={<RecruitmentAnalytics />}
            />

            <Route
              path="settings"
              element={<EmployerSettings />}
            />

          </Route>

          {/* Job Seeker Portal */}

          <Route
            path="/user"
            element={<UserLayout />}
          >

            <Route
              index
              element={<UserDashboard />}
            />

            <Route
              path="dashboard"
              element={<UserDashboard />}
            />

            <Route
              path="profile"
              element={<UserProfile />}
            />

            <Route
              path="resume"
              element={<UserResume />}
            />

            <Route
              path="jobs"
              element={<UserJobs />}
            />

            <Route
              path="recommendations"
              element={<UserRecommendations />}
            />

            <Route
              path="resume-analysis"
              element={<UserResumeAnalysis />}
            />

            <Route
              path="applications"
              element={<UserApplications />}
            />

            <Route
              path="settings"
              element={<UserSettings />}
            />

          </Route>

        </Routes>

        <Accessibility />

      </div>

    </BrowserRouter>

  );

}

export default App;