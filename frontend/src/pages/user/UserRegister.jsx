
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  UserRound,
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowLeft,
  BriefcaseBusiness,
  CheckCircle2,
  AlertCircle,
  GraduationCap,
  Accessibility
} from "lucide-react";

import api from "../../services/api";

export default function UserRegister() {

  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    location: "",
    education: "",
    experience: "",
    skills: "",
    password: "",
    confirm_password: ""
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const inputStyle =
    "w-full border border-slate-300 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500 bg-white";

  const handleChange = (e) => {

    setForm({
      ...form,
      [e.target.name]: e.target.value
    });

    setError("");

  };

  const handleSubmit = async (e) => {

    e.preventDefault();
    setError("");

    if (form.password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (form.password !== form.confirm_password) {
      setError("Passwords do not match.");
      return;
    }

    try {

      setLoading(true);

      await api.post("/user/register", form);

      setSuccess(true);

      setForm(previous => ({
        ...previous,
        password: "",
        confirm_password: ""
      }));

    } catch (err) {

      setError(
        err.response?.data?.message ||
        "Registration failed. Please try again."
      );

    } finally {

      setLoading(false);

    }

  };

  if (success) {

    return (
      <main
        id="main-content"
        className="min-h-screen bg-slate-100 flex items-center justify-center p-6"
      >

        <div className="bg-white rounded-3xl shadow-xl max-w-lg w-full p-10 text-center">

          <CheckCircle2
            size={75}
            className="text-green-600 mx-auto mb-5"
          />

          <h1 className="text-3xl font-bold text-slate-900">
            Registration Successful!
          </h1>

          <p className="text-slate-600 mt-4">
            Welcome to CareerBridge AI. Your job seeker
            account has been created successfully.
          </p>

          <button
            onClick={() => navigate("/login/user")}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white rounded-xl py-3 mt-8 font-semibold"
          >
            Continue to Login
          </button>

          <Link
            to="/"
            className="inline-block text-blue-600 mt-5"
          >
            Back to Homepage
          </Link>

        </div>

      </main>
    );

  }

  return (

    <main
      id="main-content"
      className="min-h-screen bg-slate-100 lg:grid lg:grid-cols-5"
    >

      {/* Left Section */}

      <section className="lg:col-span-2 bg-gradient-to-br from-blue-950 via-blue-800 to-indigo-700 text-white p-8 lg:p-14 flex flex-col justify-center">

        <Link
          to="/"
          className="flex items-center gap-2 text-blue-100 mb-10"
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
          Your Talent.
          <br />
          Your Opportunity.
        </h1>

        <p className="text-blue-100 mt-5 leading-relaxed">
          Discover inclusive employment opportunities
          that recognize your abilities, skills and potential.
        </p>

        <div className="space-y-7 mt-10">

          <div className="flex gap-4">
            <BriefcaseBusiness className="shrink-0" />
            <div>
              <h2 className="font-semibold">
                Inclusive Job Opportunities
              </h2>
              <p className="text-blue-100 text-sm mt-1">
                Connect with verified employers.
              </p>
            </div>
          </div>

          <div className="flex gap-4">
            <GraduationCap className="shrink-0" />
            <div>
              <h2 className="font-semibold">
                AI-Powered Skill Matching
              </h2>
              <p className="text-blue-100 text-sm mt-1">
                Discover jobs based on your skills.
              </p>
            </div>
          </div>

          <div className="flex gap-4">
            <Accessibility className="shrink-0" />
            <div>
              <h2 className="font-semibold">
                Accessible Career Platform
              </h2>
              <p className="text-blue-100 text-sm mt-1">
                Designed to support equal opportunities.
              </p>
            </div>
          </div>

        </div>

        <p className="mt-12 text-blue-200 text-sm">
          Bridging Talent and Opportunity
        </p>

      </section>

      {/* Registration Form */}

      <section className="lg:col-span-3 p-6 md:p-12 flex justify-center items-center">

        <div className="bg-white rounded-3xl shadow-lg p-6 md:p-10 w-full max-w-3xl">

          <div className="bg-blue-100 text-blue-700 w-14 h-14 rounded-2xl flex items-center justify-center mb-5">
            <UserRound size={28} />
          </div>

          <h2 className="text-3xl font-bold text-slate-900">
            Create Your Account
          </h2>

          <p className="text-slate-500 mt-2 mb-7">
            Register as a job seeker and begin your career journey.
          </p>

          {error && (
            <div
              role="alert"
              className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-4 flex gap-2 mb-5"
            >
              <AlertCircle size={20} className="shrink-0" />
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">

            <h3 className="font-semibold text-lg text-slate-800">
              Personal Information
            </h3>

            <div className="grid md:grid-cols-2 gap-5">

              <div>
                <label htmlFor="name" className="block text-sm font-medium mb-2">
                  Full Name *
                </label>
                <input
                  id="name"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Enter full name"
                  autoComplete="name"
                  maxLength={100}
                  required
                  className={inputStyle}
                />
              </div>

              <div>
                <label htmlFor="email" className="block text-sm font-medium mb-2">
                  Email Address *
                </label>
                <input
                  id="email"
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="Enter email address"
                  autoComplete="email"
                  maxLength={150}
                  required
                  className={inputStyle}
                />
              </div>

              <div>
                <label htmlFor="phone" className="block text-sm font-medium mb-2">
                  Phone Number
                </label>
                <input
                  id="phone"
                  type="tel"
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                  placeholder="Enter phone number"
                  autoComplete="tel"
                  maxLength={20}
                  className={inputStyle}
                />
              </div>

              <div>
                <label htmlFor="location" className="block text-sm font-medium mb-2">
                  Location
                </label>
                <input
                  id="location"
                  name="location"
                  value={form.location}
                  onChange={handleChange}
                  placeholder="Enter city"
                  maxLength={150}
                  className={inputStyle}
                />
              </div>

            </div>

            <hr className="border-slate-200" />

            <h3 className="font-semibold text-lg text-slate-800">
              Education and Skills
            </h3>

            <div className="grid md:grid-cols-2 gap-5">

              <div>
                <label htmlFor="education" className="block text-sm font-medium mb-2">
                  Education
                </label>
                <input
                  id="education"
                  name="education"
                  value={form.education}
                  onChange={handleChange}
                  placeholder="Example: B.Tech CSE"
                  maxLength={200}
                  className={inputStyle}
                />
              </div>

              <div>
                <label htmlFor="experience" className="block text-sm font-medium mb-2">
                  Experience
                </label>
                <select
                  id="experience"
                  name="experience"
                  value={form.experience}
                  onChange={handleChange}
                  className={inputStyle}
                >
                  <option value="">Select experience</option>
                  <option value="Fresher">Fresher</option>
                  <option value="0-1 Years">0-1 Years</option>
                  <option value="1-3 Years">1-3 Years</option>
                  <option value="3-5 Years">3-5 Years</option>
                  <option value="5+ Years">5+ Years</option>
                </select>
              </div>

            </div>

            <div>
              <label htmlFor="skills" className="block text-sm font-medium mb-2">
                Technical and Professional Skills
              </label>
              <textarea
                id="skills"
                name="skills"
                value={form.skills}
                onChange={handleChange}
                placeholder="Python, Java, SQL, Communication..."
                rows={3}
                maxLength={5000}
                className={inputStyle}
              />
              <p className="text-xs text-slate-500 mt-1">
                Separate your skills using commas.
              </p>
            </div>

            <hr className="border-slate-200" />

            <h3 className="font-semibold text-lg text-slate-800">
              Account Security
            </h3>

            <div className="grid md:grid-cols-2 gap-5">

              <div>
                <label htmlFor="password" className="block text-sm font-medium mb-2">
                  Password *
                </label>

                <div className="relative">

                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    name="password"
                    value={form.password}
                    onChange={handleChange}
                    placeholder="Minimum 8 characters"
                    autoComplete="new-password"
                    minLength={8}
                    maxLength={128}
                    required
                    className={`${inputStyle} pr-12`}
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

              <div>
                <label htmlFor="confirm_password" className="block text-sm font-medium mb-2">
                  Confirm Password *
                </label>

                <div className="relative">

                  <input
                    id="confirm_password"
                    type={showConfirm ? "text" : "password"}
                    name="confirm_password"
                    value={form.confirm_password}
                    onChange={handleChange}
                    placeholder="Re-enter password"
                    autoComplete="new-password"
                    maxLength={128}
                    required
                    className={`${inputStyle} pr-12`}
                  />

                  <button
                    type="button"
                    aria-label={showConfirm ? "Hide confirmation password" : "Show confirmation password"}
                    onClick={() => setShowConfirm(!showConfirm)}
                    className="absolute right-4 top-3.5 text-slate-500"
                  >
                    {showConfirm ? <EyeOff size={20} /> : <Eye size={20} />}
                  </button>

                </div>
              </div>

            </div>

            <div className="bg-blue-50 rounded-xl p-4 text-sm text-blue-800 flex gap-3">
              <Accessibility size={22} className="shrink-0" />
              Disability disclosure is not required to create
              an account. Accessibility preferences can be
              provided voluntarily later.
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white rounded-xl py-3.5 font-semibold transition"
            >
              {loading ? "Creating Account..." : "Create Job Seeker Account"}
            </button>

          </form>

          <p className="text-center text-slate-600 mt-6">
            Already have an account?{" "}
            <Link
              to="/login/user"
              className="text-blue-600 font-semibold hover:underline"
            >
              Login here
            </Link>
          </p>

        </div>

      </section>

    </main>

  );

}
