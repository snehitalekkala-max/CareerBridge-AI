import { useState } from "react";
import { Link } from "react-router-dom";

import {
  Building2,
  ArrowLeft,
  ShieldCheck,
  Users,
  Briefcase,
  Eye,
  EyeOff,
  CheckCircle,
  Accessibility
} from "lucide-react";

import api from "../../services/api";


const initialForm = {
  company_name: "",
  contact_name: "",
  email: "",
  phone: "",
  location: "",
  industry: "",
  website: "",
  company_size: "",
  description: "",
  accessibility_facilities: "",
  password: "",
  confirm_password: ""
};


const inputClass =
  "w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-800 focus:border-blue-500 focus:ring-2 focus:ring-blue-100";


function FormField({
  label,
  name,
  value,
  onChange,
  type = "text",
  required = false,
  placeholder = "",
  maxLength
}) {

  return (

    <div>

      <label
        htmlFor={name}
        className="mb-2 block text-sm font-semibold text-slate-700"
      >
        {label} {required && "*"}
      </label>

      <input
        id={name}
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        required={required}
        placeholder={placeholder}
        maxLength={maxLength}
        className={inputClass}
      />

    </div>

  );

}


function EmployerRegister() {

  const [form, setForm] = useState(initialForm);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);


  const handleChange = (e) => {

    setForm((previous) => ({
      ...previous,
      [e.target.name]: e.target.value
    }));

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

    setLoading(true);

    try {

      await api.post("/employer/register", form);

      setSuccess(true);
      setForm(initialForm);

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
        className="flex min-h-screen items-center justify-center bg-slate-100 p-6"
      >

        <div className="w-full max-w-lg rounded-3xl bg-white p-10 text-center shadow-xl">

          <CheckCircle
            size={65}
            className="mx-auto text-green-600"
          />

          <h1 className="mt-5 text-3xl font-bold text-slate-900">
            Registration Successful!
          </h1>

          <p className="mt-4 leading-relaxed text-slate-600">
            Your employer account has been created successfully.
            Our administrator will review your company details
            before approving your account.
          </p>

          <div className="mt-6 rounded-xl bg-amber-50 p-4 font-semibold text-amber-800">
            Verification Status: Pending
          </div>

          <Link
            to="/login/employer"
            className="mt-6 block rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700"
          >
            Go to Employer Login
          </Link>

          <Link
            to="/"
            className="mt-4 inline-block text-sm font-medium text-slate-600"
          >
            Return to Homepage
          </Link>

        </div>

      </main>

    );

  }


  return (

    <main
      id="main-content"
      className="min-h-screen bg-slate-100"
    >

      <div className="grid min-h-screen lg:grid-cols-3">

        {/* Branding Section */}

        <section className="bg-gradient-to-br from-blue-800 to-indigo-700 p-8 text-white lg:p-12">

          <Link
            to="/"
            className="inline-flex items-center gap-2 text-blue-100"
          >
            <ArrowLeft size={18} />
            Back to Home
          </Link>

          <div className="mt-12 flex items-center gap-3">

            <div className="rounded-xl bg-white/20 p-3">
              <Building2 size={32} />
            </div>

            <h2 className="text-2xl font-bold">
              CareerBridge AI
            </h2>

          </div>

          <h1 className="mt-12 text-4xl font-extrabold leading-tight">
            Build a More Inclusive Workplace
          </h1>

          <p className="mt-5 leading-relaxed text-blue-100">
            Connect with talented candidates, create accessible
            employment opportunities and build a diverse workforce.
          </p>

          <div className="mt-10 space-y-7">

            {[
              {
                icon: Users,
                title: "Discover Talented Candidates",
                text: "Connect with skilled and qualified job seekers."
              },
              {
                icon: Briefcase,
                title: "Inclusive Recruitment",
                text: "Create and manage accessible job opportunities."
              },
              {
                icon: Accessibility,
                title: "Accessible Workplaces",
                text: "Promote equal employment opportunities."
              },
              {
                icon: ShieldCheck,
                title: "Verified Employer Network",
                text: "Build trust through administrator verification."
              }
            ].map((item) => {

              const Icon = item.icon;

              return (

                <div key={item.title} className="flex gap-4">

                  <div className="h-fit rounded-xl bg-white/15 p-3">
                    <Icon size={23} />
                  </div>

                  <div>

                    <h3 className="font-semibold">
                      {item.title}
                    </h3>

                    <p className="mt-1 text-sm text-blue-100">
                      {item.text}
                    </p>

                  </div>

                </div>

              );

            })}

          </div>

        </section>


        {/* Registration Form */}

        <section className="p-5 sm:p-10 lg:col-span-2">

          <div className="mx-auto max-w-4xl rounded-3xl bg-white p-6 shadow-sm sm:p-9">

            <h2 className="text-3xl font-extrabold text-slate-900">
              Employer Registration
            </h2>

            <p className="mt-2 text-slate-500">
              Create your company account on CareerBridge AI.
            </p>

            <p className="mt-2 text-sm text-slate-500">
              Fields marked with * are required.
            </p>

            {error && (

              <div
                role="alert"
                className="mt-5 rounded-xl bg-red-100 p-4 text-red-800"
              >
                {error}
              </div>

            )}

            <form
              onSubmit={handleSubmit}
              className="mt-8 space-y-8"
            >

              {/* Company Details */}

              <div>

                <h3 className="mb-5 border-b border-slate-200 pb-3 text-lg font-bold text-slate-900">
                  Company Information
                </h3>

                <div className="grid gap-5 md:grid-cols-2">

                  <FormField
                    label="Company Name"
                    name="company_name"
                    value={form.company_name}
                    onChange={handleChange}
                    placeholder="Enter company name"
                    maxLength={150}
                    required
                  />

                  <FormField
                    label="Industry"
                    name="industry"
                    value={form.industry}
                    onChange={handleChange}
                    placeholder="Information Technology"
                    maxLength={100}
                    required
                  />

                  <FormField
                    label="Company Location"
                    name="location"
                    value={form.location}
                    onChange={handleChange}
                    placeholder="Hyderabad, India"
                    maxLength={150}
                    required
                  />

                  <div>

                    <label
                      htmlFor="company_size"
                      className="mb-2 block text-sm font-semibold text-slate-700"
                    >
                      Company Size
                    </label>

                    <select
                      id="company_size"
                      name="company_size"
                      value={form.company_size}
                      onChange={handleChange}
                      className={inputClass}
                    >

                      <option value="">Select company size</option>
                      <option value="1-10">1–10 employees</option>
                      <option value="11-50">11–50 employees</option>
                      <option value="51-200">51–200 employees</option>
                      <option value="201-500">201–500 employees</option>
                      <option value="501-1000">501–1000 employees</option>
                      <option value="1000+">1000+ employees</option>

                    </select>

                  </div>

                  <div className="md:col-span-2">

                    <FormField
                      label="Company Website"
                      name="website"
                      type="url"
                      value={form.website}
                      onChange={handleChange}
                      placeholder="https://example.com"
                      maxLength={255}
                    />

                  </div>

                </div>

                <div className="mt-5">

                  <label
                    htmlFor="description"
                    className="mb-2 block text-sm font-semibold text-slate-700"
                  >
                    Company Description
                  </label>

                  <textarea
                    id="description"
                    name="description"
                    value={form.description}
                    onChange={handleChange}
                    rows={4}
                    maxLength={5000}
                    placeholder="Tell us about your organization..."
                    className={inputClass}
                  />

                </div>

              </div>


              {/* Contact Details */}

              <div>

                <h3 className="mb-5 border-b border-slate-200 pb-3 text-lg font-bold text-slate-900">
                  Contact Information
                </h3>

                <div className="grid gap-5 md:grid-cols-2">

                  <FormField
                    label="Contact Person Name"
                    name="contact_name"
                    value={form.contact_name}
                    onChange={handleChange}
                    placeholder="Enter full name"
                    maxLength={100}
                    required
                  />

                  <FormField
                    label="Phone Number"
                    name="phone"
                    type="tel"
                    value={form.phone}
                    onChange={handleChange}
                    placeholder="Enter phone number"
                    maxLength={20}
                    required
                  />

                  <div className="md:col-span-2">

                    <FormField
                      label="Official Email Address"
                      name="email"
                      type="email"
                      value={form.email}
                      onChange={handleChange}
                      placeholder="hr@company.com"
                      maxLength={150}
                      required
                    />

                  </div>

                </div>

              </div>


              {/* Accessibility Information */}

              <div>

                <h3 className="mb-5 border-b border-slate-200 pb-3 text-lg font-bold text-slate-900">
                  Workplace Accessibility
                </h3>

                <label
                  htmlFor="accessibility_facilities"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Available Accessibility Facilities
                </label>

                <textarea
                  id="accessibility_facilities"
                  name="accessibility_facilities"
                  value={form.accessibility_facilities}
                  onChange={handleChange}
                  rows={4}
                  maxLength={5000}
                  placeholder="Wheelchair access, accessible restrooms, assistive technology, flexible working hours, remote work..."
                  className={inputClass}
                />

                <p className="mt-2 text-xs text-slate-500">
                  Describe the accessibility facilities and accommodations
                  currently available at your workplace.
                </p>

              </div>


              {/* Account Security */}

              <div>

                <h3 className="mb-5 border-b border-slate-200 pb-3 text-lg font-bold text-slate-900">
                  Account Security
                </h3>

                <div className="grid gap-5 md:grid-cols-2">

                  <div>

                    <label
                      htmlFor="password"
                      className="mb-2 block text-sm font-semibold text-slate-700"
                    >
                      Password *
                    </label>

                    <div className="relative">

                      <input
                        id="password"
                        name="password"
                        type={showPassword ? "text" : "password"}
                        value={form.password}
                        onChange={handleChange}
                        autoComplete="new-password"
                        minLength={8}
                        maxLength={128}
                        required
                        className={`${inputClass} pr-12`}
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

                  <div>

                    <label
                      htmlFor="confirm_password"
                      className="mb-2 block text-sm font-semibold text-slate-700"
                    >
                      Confirm Password *
                    </label>

                    <div className="relative">

                      <input
                        id="confirm_password"
                        name="confirm_password"
                        type={showConfirm ? "text" : "password"}
                        value={form.confirm_password}
                        onChange={handleChange}
                        autoComplete="new-password"
                        minLength={8}
                        maxLength={128}
                        required
                        className={`${inputClass} pr-12`}
                      />

                      <button
                        type="button"
                        aria-label={showConfirm ? "Hide confirmation password" : "Show confirmation password"}
                        onClick={() => setShowConfirm(!showConfirm)}
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500"
                      >
                        {showConfirm ? <EyeOff size={19} /> : <Eye size={19} />}
                      </button>

                    </div>

                  </div>

                </div>

                <p className="mt-3 text-sm text-slate-500">
                  Use a strong password with at least 8 characters.
                </p>

              </div>


              <div className="flex items-start gap-3 rounded-xl bg-blue-50 p-4 text-sm text-blue-800">

                <ShieldCheck size={24} className="shrink-0" />

                <p>
                  Your account will require administrator approval
                  before you can access the employer dashboard
                  and publish job opportunities.
                </p>

              </div>


              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-blue-600 px-6 py-4 font-bold text-white hover:bg-blue-700 disabled:opacity-50"
              >

                {loading ? "Creating Account..." : "Register as Employer"}

              </button>

              <p className="text-center text-sm text-slate-600">

                Already have an employer account?{" "}

                <Link
                  to="/login/employer"
                  className="font-semibold text-blue-700"
                >
                  Login here
                </Link>

              </p>

            </form>

          </div>

        </section>

      </div>

    </main>

  );

}

export default EmployerRegister;