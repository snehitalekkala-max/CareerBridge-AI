import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../../services/api";

import {
  ShieldCheck,
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowLeft,
  ArrowRight
} from "lucide-react";

function AdminLogin() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

const handleLogin = async (e) => {
  e.preventDefault();

  setError("");
  setLoading(true);

  try {
    const response = await api.post("/admin/login", {
      email: email.trim(),
      password: password,
    });

    sessionStorage.removeItem("adminDemo");

    sessionStorage.setItem(
      "adminToken",
      response.data.access_token
    );

    sessionStorage.setItem(
      "adminData",
      JSON.stringify(response.data.admin)
    );

    navigate("/admin/dashboard", { replace: true });

  } catch (err) {

    setError(
      err.response?.data?.message ||
      "Unable to connect to the server. Please try again."
    );

  } finally {

    setLoading(false);

  }
};

  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="grid min-h-screen bg-slate-100 lg:grid-cols-2"
    >

      {/* Left Section */}

      <section className="hidden flex-col justify-center bg-linear-to-br from-slate-950 via-blue-950 to-blue-700 p-16 text-white lg:flex">

        <div className="mb-8 flex h-20 w-20 items-center justify-center rounded-2xl bg-white/15">
          <ShieldCheck size={45} />
        </div>

        <h1 className="text-5xl leading-tight font-extrabold">
          CareerBridge AI
        </h1>

        <h2 className="mt-4 text-3xl font-semibold text-blue-200">
          Administration Portal
        </h2>

        <p className="mt-6 max-w-lg text-lg leading-relaxed text-slate-300">
          Manage inclusive employment opportunities,
          monitor platform activities and create
          a secure environment for job seekers
          and employers.
        </p>

        <div className="mt-10 space-y-4 text-blue-100">
          <p>✓ Centralized Platform Management</p>
          <p>✓ User and Employer Management</p>
          <p>✓ Recruitment Analytics</p>
          <p>✓ Inclusive Employment Monitoring</p>
        </div>

      </section>

      {/* Login Section */}

      <section className="flex items-center justify-center p-6 sm:p-12">

        <div className="w-full max-w-md">

          <Link
            to="/"
            className="mb-8 inline-flex items-center gap-2 font-medium text-blue-700"
          >
            <ArrowLeft size={18} />
            Back to Homepage
          </Link>

          <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-xl">

            <div className="mb-8 text-center">

              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-100 text-blue-700">
                <ShieldCheck size={34} />
              </div>

              <h2 className="mt-5 text-3xl font-bold text-slate-900">
                Admin Login
              </h2>

              <p className="mt-2 text-slate-500">
                Sign in to your admin portal
              </p>

            </div>

            <form
              onSubmit={handleLogin}
              className="space-y-6"
            >

              <div>

                <label
                  htmlFor="admin-email"
                  className="mb-2 block font-medium text-slate-700"
                >
                  Email Address
                </label>

                <div className="flex items-center gap-3 rounded-xl border border-slate-300 px-4 focus-within:border-blue-600">

                  <Mail
                    size={20}
                    className="text-slate-400"
                  />

                  <input
                    id="admin-email"
                    type="email"
                    placeholder="Enter admin email"
                    autoComplete="username"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setError("");
                    }}
                    className="w-full bg-transparent py-3 outline-none"
                    required
                  />

                </div>

              </div>

              <div>

                <label
                  htmlFor="admin-password"
                  className="mb-2 block font-medium text-slate-700"
                >
                  Password
                </label>

                <div className="flex items-center gap-3 rounded-xl border border-slate-300 px-4 focus-within:border-blue-600">

                  <LockKeyhole
                    size={20}
                    className="text-slate-400"
                  />

                  <input
                    id="admin-password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter password"
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      setError("");
                    }}
                    className="w-full bg-transparent py-3 outline-none"
                    required
                  />

                  <button
                    type="button"
                    aria-label={
                      showPassword
                        ? "Hide password"
                        : "Show password"
                    }
                    onClick={() =>
                      setShowPassword(!showPassword)
                    }
                    className="text-slate-500"
                  >
                    {showPassword ? (
                      <EyeOff size={20} />
                    ) : (
                      <Eye size={20} />
                    )}
                  </button>

                </div>

              </div>

              {error && (
                <p
                  role="alert"
                  className="rounded-lg bg-red-50 p-3 text-sm text-red-700"
                >
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-3 rounded-xl bg-blue-600 py-4 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
>
                {loading ? "Signing In..." : "Sign In"}

                {!loading && <ArrowRight size={20} />}
              </button>

            </form>

            <p className="mt-6 text-center text-sm text-slate-500">
              Administrator access only
            </p>


          </div>

        </div>

      </section>

    </main>
  );
}

export default AdminLogin;