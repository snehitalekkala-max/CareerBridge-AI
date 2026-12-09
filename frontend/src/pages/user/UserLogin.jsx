
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  BriefcaseBusiness,
  ArrowLeft,
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  AlertCircle,
  UserRound,
  CheckCircle2
} from "lucide-react";

import api from "../../services/api";

export default function UserLogin() {

  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {

    e.preventDefault();

    setError("");
    setLoading(true);

    try {

      const response = await api.post("/user/login", {
        email: email.trim(),
        password
      });

      sessionStorage.setItem(
        "userToken",
        response.data.access_token
      );

      sessionStorage.setItem(
        "userData",
        JSON.stringify(response.data.user)
      );

      navigate("/user/dashboard", { replace: true });

    } catch (err) {

      setError(
        err.response?.data?.message ||
        "Unable to login. Please try again."
      );

    } finally {

      setLoading(false);

    }

  };

  return (

    <main
      id="main-content"
      className="min-h-screen bg-slate-100 lg:grid lg:grid-cols-2"
    >

      {/* Left Section */}

      <section className="bg-gradient-to-br from-blue-950 via-blue-800 to-indigo-700 text-white p-8 lg:p-16 flex flex-col justify-center">

        <Link
          to="/"
          className="flex items-center gap-2 text-blue-100 mb-12"
        >
          <ArrowLeft size={20} />
          Back to Homepage
        </Link>

        <div className="flex items-center gap-3 mb-8">

          <BriefcaseBusiness size={36} />

          <span className="text-2xl font-bold">
            CareerBridge AI
          </span>

        </div>

        <h1 className="text-4xl lg:text-5xl font-bold leading-tight">
          Build Your Future
          <br />
          Without Barriers.
        </h1>

        <p className="text-blue-100 mt-6 max-w-lg leading-relaxed">
          Access inclusive job opportunities, discover
          skill-based recommendations and take the next
          step towards your professional goals.
        </p>

        <div className="space-y-5 mt-10">

          {[
            "Discover inclusive employment opportunities",
            "Explore AI-powered job recommendations",
            "Connect with verified employers",
            "Manage your career and applications"
          ].map(item => (

            <div key={item} className="flex items-center gap-3">

              <CheckCircle2
                size={22}
                className="text-blue-200 shrink-0"
              />

              <span>{item}</span>

            </div>

          ))}

        </div>

        <p className="text-blue-200 mt-14 text-sm">
          Bridging Talent and Opportunity
        </p>

      </section>

      {/* Login Form */}

      <section className="flex items-center justify-center p-6 md:p-12">

        <div className="bg-white rounded-3xl shadow-xl p-8 md:p-10 max-w-lg w-full">

          <div className="w-16 h-16 bg-blue-100 text-blue-700 rounded-2xl flex items-center justify-center mb-6">
            <UserRound size={32} />
          </div>

          <span className="text-blue-600 font-semibold text-sm">
            JOB SEEKER PORTAL
          </span>

          <h2 className="text-3xl font-bold text-slate-900 mt-2">
            Welcome Back!
          </h2>

          <p className="text-slate-500 mt-2 mb-8">
            Sign in to continue your career journey.
          </p>

          {error && (

            <div
              role="alert"
              className="bg-red-50 text-red-700 border border-red-200 rounded-xl p-4 mb-6 flex gap-2"
            >
              <AlertCircle size={20} className="shrink-0" />
              {error}
            </div>

          )}

          <form onSubmit={handleSubmit} className="space-y-6">

            <div>

              <label
                htmlFor="login-email"
                className="block font-medium text-sm mb-2"
              >
                Email Address
              </label>

              <div className="relative">

                <Mail
                  size={20}
                  className="absolute left-4 top-3.5 text-slate-400"
                />

                <input
                  id="login-email"
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setError("");
                  }}
                  placeholder="Enter your email"
                  autoComplete="email"
                  maxLength={150}
                  required
                  className="w-full border border-slate-300 rounded-xl pl-12 pr-4 py-3 focus:ring-2 focus:ring-blue-500 outline-none"
                />

              </div>

            </div>

            <div>

              <label
                htmlFor="login-password"
                className="block font-medium text-sm mb-2"
              >
                Password
              </label>

              <div className="relative">

                <LockKeyhole
                  size={20}
                  className="absolute left-4 top-3.5 text-slate-400"
                />

                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setError("");
                  }}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  maxLength={128}
                  required
                  className="w-full border border-slate-300 rounded-xl pl-12 pr-12 py-3 focus:ring-2 focus:ring-blue-500 outline-none"
                />

                <button
                  type="button"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-3.5 text-slate-500"
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>

              </div>

            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white rounded-xl py-3.5 font-semibold transition"
            >
              {loading ? "Signing In..." : "Sign In"}
            </button>

          </form>

          <p className="text-center text-slate-600 mt-7">
            Don't have an account?{" "}
            <Link
              to="/register/user"
              className="text-blue-600 font-semibold hover:underline"
            >
              Register Now
            </Link>
          </p>

          <div className="border-t border-slate-200 mt-7 pt-5 text-center">

            <p className="text-sm text-slate-500 mb-3">
              Looking for another portal?
            </p>

            <div className="flex justify-center gap-5">

              <Link
                to="/login/employer"
                className="text-blue-600 text-sm font-medium"
              >
                Employer Login
              </Link>

              <Link
                to="/login/admin"
                className="text-blue-600 text-sm font-medium"
              >
                Admin Login
              </Link>

            </div>

          </div>

        </div>

      </section>

    </main>

  );

}
