
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  Settings,
  Building2,
  ShieldCheck,
  LockKeyhole,
  Eye,
  EyeOff,
  LogOut,
  Accessibility,
  CheckCircle,
  AlertCircle,
  LoaderCircle
} from "lucide-react";

import axios from "axios";

const API_URL = "http://127.0.0.1:5000/api";

export default function EmployerSettings() {

  const navigate = useNavigate();

  const [employer, setEmployer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [passwords, setPasswords] = useState({
    current_password: "",
    new_password: "",
    confirm_password: ""
  });

  const [visibility, setVisibility] = useState({
    current_password: false,
    new_password: false,
    confirm_password: false
  });

  function logout() {
    sessionStorage.removeItem("employerToken");
    sessionStorage.removeItem("employerData");

    navigate("/login/employer", { replace: true });
  }

  useEffect(() => {

    async function loadProfile() {

      try {

        const token = sessionStorage.getItem("employerToken");

        if (!token) {
          navigate("/login/employer", { replace: true });
          return;
        }

        const response = await axios.get(
          `${API_URL}/employer/profile`,
          {
            headers: {
              Authorization: `Bearer ${token}`
            },
            timeout: 10000
          }
        );

        setEmployer(
          response.data.employer || response.data
        );

      } catch (err) {

        if ([401, 403, 422].includes(err.response?.status)) {
          sessionStorage.removeItem("employerToken");
          sessionStorage.removeItem("employerData");
          navigate("/login/employer", { replace: true });
          return;
        }

        setError(
          err.response?.data?.message ||
          "Unable to load account information."
        );

      } finally {
        setLoading(false);
      }
    }

    loadProfile();

  }, [navigate]);

  function handleChange(e) {

    setPasswords({
      ...passwords,
      [e.target.name]: e.target.value
    });

  }

  function toggleVisibility(field) {

    setVisibility(previous => ({
      ...previous,
      [field]: !previous[field]
    }));

  }

  async function handlePasswordChange(e) {

    e.preventDefault();

    setError("");
    setSuccess("");

    if (passwords.new_password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (
      passwords.new_password !==
      passwords.confirm_password
    ) {
      setError("New passwords do not match.");
      return;
    }

    setSaving(true);

    try {

      const token = sessionStorage.getItem("employerToken");

      const response = await axios.patch(
        `${API_URL}/employer/change-password`,
        passwords,
        {
          headers: {
            Authorization: `Bearer ${token}`
          },
          timeout: 10000
        }
      );

      setSuccess(response.data.message);

      setPasswords({
        current_password: "",
        new_password: "",
        confirm_password: ""
      });

      sessionStorage.removeItem("employerToken");
      sessionStorage.removeItem("employerData");

    } catch (err) {

      setError(
        err.response?.data?.message ||
        "Unable to change password. Please try again."
      );

    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-64 items-center justify-center">
        <LoaderCircle className="animate-spin text-blue-600" size={36} />
        <span className="sr-only">Loading settings</span>
      </div>
    );
  }

  return (

    <div className="space-y-6">

      {/* Page Heading */}

      <div>
        <h1 className="text-3xl font-bold text-slate-900">
          Employer Settings
        </h1>

        <p className="mt-2 text-slate-500">
          Manage your account, password and security preferences.
        </p>
      </div>

      {/* Banner */}

      <div className="rounded-2xl bg-gradient-to-r from-blue-700 to-indigo-600 p-8 text-white">

        <Settings size={36} />

        <h2 className="mt-4 text-2xl font-bold">
          Account Settings
        </h2>

        <p className="mt-2 text-blue-100">
          Keep your employer account secure and manage
          your CareerBridge AI experience.
        </p>

      </div>

      {/* Messages */}

      {error && (
        <div role="alert" className="flex gap-3 rounded-xl bg-red-100 p-4 text-red-700">
          <AlertCircle size={20} />
          {error}
        </div>
      )}

      {success && (
        <div role="status" className="rounded-xl bg-green-100 p-5 text-green-800">

          <div className="flex items-center gap-2">
            <CheckCircle size={20} />
            {success}
          </div>

          <button
            onClick={logout}
            className="mt-4 rounded-lg bg-green-700 px-5 py-2 text-white"
          >
            Log in again
          </button>

        </div>
      )}

      {/* Account Information */}

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

        <div className="mb-6 flex items-center gap-3">

          <div className="rounded-xl bg-blue-100 p-3 text-blue-600">
            <Building2 size={24} />
          </div>

          <div>
            <h2 className="text-xl font-bold">
              Account Information
            </h2>

            <p className="text-sm text-slate-500">
              Your registered employer account details.
            </p>
          </div>

        </div>

        <div className="grid gap-4 md:grid-cols-2">

          {[
            ["Company Name", employer?.company_name],
            ["Contact Person", employer?.contact_name],
            ["Registered Email", employer?.email],
            ["Account Role", "Employer"],
            ["Industry", employer?.industry],
            ["Location", employer?.location]
          ].map(([label, value]) => (

            <div key={label} className="rounded-xl bg-slate-50 p-4">

              <p className="text-sm text-slate-500">
                {label}
              </p>

              <p className="mt-1 font-semibold text-slate-900">
                {value || "Not specified"}
              </p>

            </div>

          ))}

        </div>

        {employer?.verification_status === "approved" && (
          <div className="mt-5 flex items-center gap-2 text-green-700">
            <ShieldCheck size={20} />
            Verified Employer Account
          </div>
        )}

      </section>

      {/* Change Password */}

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

        <div className="mb-6 flex items-center gap-3">

          <div className="rounded-xl bg-purple-100 p-3 text-purple-600">
            <LockKeyhole size={24} />
          </div>

          <div>
            <h2 className="text-xl font-bold">
              Change Password
            </h2>

            <p className="text-sm text-slate-500">
              Update your account password securely.
            </p>
          </div>

        </div>

        <form
          onSubmit={handlePasswordChange}
          className="max-w-xl space-y-5"
        >

          {[
            ["current_password", "Current Password"],
            ["new_password", "New Password"],
            ["confirm_password", "Confirm New Password"]
          ].map(([field, label]) => (

            <div key={field}>

              <label
                htmlFor={field}
                className="mb-2 block text-sm font-semibold text-slate-700"
              >
                {label}
              </label>

              <div className="relative">

                <input
                  id={field}
                  name={field}
                  type={visibility[field] ? "text" : "password"}
                  value={passwords[field]}
                  onChange={handleChange}
                  autoComplete={
                    field === "current_password"
                      ? "current-password"
                      : "new-password"
                  }
                  required
                  maxLength={128}
                  disabled={saving || Boolean(success)}
                  placeholder={`Enter ${label.toLowerCase()}`}
                  className="w-full rounded-xl border border-slate-300 p-3 pr-12 focus:border-blue-500"
                />

                <button
                  type="button"
                  aria-label={
                    visibility[field]
                      ? `Hide ${label}`
                      : `Show ${label}`
                  }
                  onClick={() => toggleVisibility(field)}
                  className="absolute right-4 top-3.5 text-slate-500"
                >
                  {visibility[field]
                    ? <EyeOff size={20} />
                    : <Eye size={20} />}
                </button>

              </div>

            </div>

          ))}

          <div className="rounded-xl bg-blue-50 p-4 text-sm text-blue-800">

            <p className="font-semibold">
              Password Requirements
            </p>

            <p className="mt-2">
              Use at least 8 characters and choose a password
              different from your current password.
            </p>

            <p className="mt-1">
              A long, unique password is recommended.
            </p>

          </div>

          <button
            type="submit"
            disabled={saving || Boolean(success)}
            className="flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
          >

            {saving
              ? <LoaderCircle size={18} className="animate-spin" />
              : <LockKeyhole size={18} />}

            {saving ? "Updating..." : "Update Password"}

          </button>

        </form>

      </section>

      {/* Accessibility */}

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

        <div className="flex items-center gap-3">

          <div className="rounded-xl bg-green-100 p-3 text-green-600">
            <Accessibility size={24} />
          </div>

          <div>
            <h2 className="text-xl font-bold">
              Accessibility Preferences
            </h2>

            <p className="text-sm text-slate-500">
              Customize your browsing experience.
            </p>
          </div>

        </div>

        <div className="mt-5 grid gap-4 md:grid-cols-2">

          {[
            ["Text Size", "Adjust text size for comfortable reading."],
            ["High Contrast", "Improve text and background visibility."],
            ["Text to Speech", "Listen to supported page content."],
            ["Keyboard Navigation", "Navigate using keyboard controls."]
          ].map(([title, description]) => (

            <div key={title} className="rounded-xl bg-slate-50 p-4">

              <h3 className="font-semibold">{title}</h3>

              <p className="mt-1 text-sm text-slate-500">
                {description}
              </p>

            </div>

          ))}

        </div>

        <p className="mt-5 text-sm text-blue-700">
          Use the floating accessibility button at the
          bottom-right corner to access available controls.
          Use Tab and Shift+Tab for keyboard navigation.
        </p>

      </section>

      {/* Account Security */}

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

        <div className="flex items-center gap-3">

          <div className="rounded-xl bg-red-100 p-3 text-red-600">
            <ShieldCheck size={24} />
          </div>

          <div>
            <h2 className="text-xl font-bold">
              Account Security
            </h2>

            <p className="text-sm text-slate-500">
              Manage your current login session.
            </p>
          </div>

        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 p-5">

          <div>

            <h3 className="font-semibold">
              Logout from Account
            </h3>

            <p className="mt-1 text-sm text-slate-500">
              Sign out of your current employer session.
            </p>

          </div>

          <button
            onClick={() => {
              if (window.confirm("Are you sure you want to logout?")) {
                logout();
              }
            }}
            className="flex items-center gap-2 rounded-xl bg-red-600 px-5 py-3 text-white hover:bg-red-700"
          >
            <LogOut size={18} />
            Logout
          </button>

        </div>

      </section>

    </div>
  );
}
