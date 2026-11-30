import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  Building2,
  ArrowLeft,
  Eye,
  EyeOff,
  ShieldCheck,
  Clock,
  Briefcase
} from "lucide-react";

import api from "../../services/api";


function EmployerLogin() {

  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [verification, setVerification] = useState("");
  const [rejectionReason, setRejectionReason] = useState("");


  const handleLogin = async (e) => {

    e.preventDefault();

    setLoading(true);
    setError("");
    setVerification("");
    setRejectionReason("");

    try {

      const response = await api.post(
        "/employer/login",
        {
          email: email.trim(),
          password
        }
      );

      sessionStorage.setItem(
        "employerToken",
        response.data.access_token
      );

      sessionStorage.setItem(
        "employerData",
        JSON.stringify(response.data.employer)
      );

      navigate("/employer/dashboard", {
        replace: true
      });

    } catch (err) {

      const data = err.response?.data;

      setError(
        data?.message ||
        "Unable to login. Please try again."
      );

      setVerification(
        data?.verification_status || ""
      );

      setRejectionReason(
        data?.rejection_reason || ""
      );

    } finally {

      setLoading(false);

    }

  };


  return (

    <main
      id="main-content"
      className="grid min-h-screen bg-slate-100 lg:grid-cols-2"
    >

      {/* Branding Section */}

      <section className="flex flex-col justify-center bg-gradient-to-br from-blue-800 to-indigo-700 p-10 text-white lg:p-16">

        <Link
          to="/"
          className="mb-12 inline-flex items-center gap-2 text-blue-100"
        >
          <ArrowLeft size={18} />
          Back to Home
        </Link>

        <div className="flex items-center gap-3">

          <div className="rounded-xl bg-white/20 p-4">
            <Building2 size={36} />
          </div>

          <h2 className="text-3xl font-bold">
            CareerBridge AI
          </h2>

        </div>

        <h1 className="mt-10 text-4xl font-extrabold leading-tight">
          Empower Talent.
          <br />
          Embrace Inclusion.
        </h1>

        <p className="mt-6 max-w-lg leading-relaxed text-blue-100">
          Manage your recruitment activities and connect with
          talented job seekers through our inclusive employment platform.
        </p>

        <div className="mt-10 space-y-5">

          <div className="flex items-center gap-3">
            <ShieldCheck />
            Secure employer authentication
          </div>

          <div className="flex items-center gap-3">
            <Briefcase />
            Accessible job posting and recruitment
          </div>

        </div>

      </section>


      {/* Login Section */}

      <section className="flex items-center justify-center p-6 sm:p-12">

        <div className="w-full max-w-md rounded-3xl bg-white p-8 shadow-xl">

          <div className="mx-auto w-fit rounded-2xl bg-blue-100 p-4 text-blue-700">
            <Building2 size={35} />
          </div>

          <h2 className="mt-5 text-center text-3xl font-extrabold text-slate-900">
            Employer Login
          </h2>

          <p className="mt-2 text-center text-slate-500">
            Sign in to your employer account.
          </p>


          {error && (

            <div
              role="alert"
              className={`mt-6 rounded-xl p-4 text-sm ${
                verification === "pending"
                  ? "bg-amber-50 text-amber-800"
                  : "bg-red-100 text-red-800"
              }`}
            >

              {verification === "pending" && (

                <div className="mb-2 flex items-center gap-2 font-bold">
                  <Clock size={19} />
                  Verification Pending
                </div>

              )}

              <p>{error}</p>

              {rejectionReason && (

                <p className="mt-2">
                  Reason: {rejectionReason}
                </p>

              )}

            </div>

          )}


          <form
            onSubmit={handleLogin}
            className="mt-8 space-y-5"
          >

            <div>

              <label
                htmlFor="employer-email"
                className="mb-2 block text-sm font-semibold text-slate-700"
              >
                Email Address
              </label>

              <input
                id="employer-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="hr@company.com"
                autoComplete="username"
                required
                className="w-full rounded-xl border border-slate-300 px-4 py-3"
              />

            </div>


            <div>

              <label
                htmlFor="employer-password"
                className="mb-2 block text-sm font-semibold text-slate-700"
              >
                Password
              </label>

              <div className="relative">

                <input
                  id="employer-password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  autoComplete="current-password"
                  required
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 pr-12"
                />

                <button
                  type="button"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500"
                >

                  {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}

                </button>

              </div>

            </div>


            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-blue-600 py-3 font-bold text-white hover:bg-blue-700 disabled:opacity-50"
            >

              {loading ? "Signing in..." : "Login as Employer"}

            </button>

          </form>


          <p className="mt-6 text-center text-sm text-slate-600">

            Don't have an employer account?{" "}

            <Link
              to="/register/employer"
              className="font-semibold text-blue-700"
            >
              Register here
            </Link>

          </p>

          <div className="mt-6 rounded-xl bg-slate-50 p-4 text-center text-xs text-slate-500">

            Only verified and active employers can access
            the employer dashboard.

          </div>

        </div>

      </section>

    </main>

  );

}

export default EmployerLogin;