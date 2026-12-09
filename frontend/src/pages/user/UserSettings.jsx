
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  Settings,
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ShieldCheck,
  Accessibility,
  LogOut,
  CheckCircle2,
  AlertCircle,
  LoaderCircle,
  MapPin,
  Phone,
  Save,
  ArrowRight,
  CalendarDays
} from "lucide-react";

import api from "../../services/api";


export default function UserSettings() {

  const navigate = useNavigate();

  const [user, setUser] = useState(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [profileError, setProfileError] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [passwordChanged, setPasswordChanged] =
    useState(false);

  const [passwords, setPasswords] = useState({
    current_password: "",
    new_password: "",
    confirm_password: ""
  });

  const [visible, setVisible] = useState({
    current_password: false,
    new_password: false,
    confirm_password: false
  });


  // Clear job seeker session

  const clearSession = () => {

    sessionStorage.removeItem("userToken");
    sessionStorage.removeItem("userData");

  };


  // Load account information

  useEffect(() => {

    const controller = new AbortController();

    const loadProfile = async () => {

      try {

        const response = await api.get(
          "/user/profile",
          {
            signal: controller.signal
          }
        );

        if (!controller.signal.aborted) {

          setUser(response.data.user);

        }

      } catch (err) {

        if (controller.signal.aborted) return;

        if (
          [401, 403, 422].includes(
            err.response?.status
          )
        ) {

          clearSession();

          navigate("/login/user", {
            replace: true
          });

          return;

        }

        setProfileError(
          err.response?.data?.message ||
          "Unable to load account information."
        );

      } finally {

        if (!controller.signal.aborted) {
          setLoading(false);
        }

      }

    };

    loadProfile();

    return () => controller.abort();

  }, [navigate]);


  // Handle password input

  const handleChange = event => {

    const { name, value } = event.target;

    setPasswords(previous => ({
      ...previous,
      [name]: value
    }));

    setError("");

  };


  // Toggle password visibility

  const toggleVisibility = field => {

    setVisible(previous => ({
      ...previous,
      [field]: !previous[field]
    }));

  };


  // Change password

  const handlePasswordChange = async event => {

    event.preventDefault();

    if (saving || passwordChanged) return;

    setError("");
    setSuccess("");

    const {
      current_password,
      new_password,
      confirm_password
    } = passwords;

    if (
      !current_password ||
      !new_password ||
      !confirm_password
    ) {

      setError("All password fields are required.");

      return;

    }

    if (
      new_password.length < 8 ||
      new_password.length > 128
    ) {

      setError(
        "Password must contain 8 to 128 characters."
      );

      return;

    }

    if (new_password !== confirm_password) {

      setError("New passwords do not match.");

      return;

    }

    if (current_password === new_password) {

      setError(
        "New password must be different from your current password."
      );

      return;

    }

    setSaving(true);

    try {

      const response = await api.patch(
        "/user/change-password",
        passwords
      );

      setSuccess(
        response.data.message ||
        "Password changed successfully."
      );

      setPasswords({
        current_password: "",
        new_password: "",
        confirm_password: ""
      });

      setVisible({
        current_password: false,
        new_password: false,
        confirm_password: false
      });

      setPasswordChanged(true);

      clearSession();

    } catch (err) {

      if (
        [401, 403, 422].includes(
          err.response?.status
        )
      ) {

        clearSession();

        navigate("/login/user", {
          replace: true
        });

        return;

      }

      setError(
        err.response?.data?.message ||
        "Unable to change password. Please try again."
      );

    } finally {

      setSaving(false);

    }

  };


  // Logout

  const handleLogout = () => {

    if (
      !passwordChanged &&
      !window.confirm(
        "Are you sure you want to log out?"
      )
    ) {

      return;

    }

    clearSession();

    navigate("/login/user", {
      replace: true
    });

  };


  const passwordFields = [

    {
      name: "current_password",
      label: "Current Password",
      placeholder: "Enter your current password",
      autoComplete: "current-password"
    },

    {
      name: "new_password",
      label: "New Password",
      placeholder: "Enter your new password",
      autoComplete: "new-password"
    },

    {
      name: "confirm_password",
      label: "Confirm New Password",
      placeholder: "Confirm your new password",
      autoComplete: "new-password"
    }

  ];


  const passwordChecks = [

    {
      label: "At least 8 characters",
      valid: passwords.new_password.length >= 8
    },

    {
      label: "No more than 128 characters",
      valid:
        passwords.new_password.length > 0 &&
        passwords.new_password.length <= 128
    },

    {
      label: "Different from current password",
      valid:
        passwords.current_password.length > 0 &&
        passwords.new_password.length > 0 &&
        passwords.new_password !==
          passwords.current_password
    },

    {
      label: "New passwords match",
      valid:
        passwords.new_password.length > 0 &&
        passwords.new_password ===
          passwords.confirm_password
    }

  ];


  const accountFields = [

    {
      label: "Full Name",
      value: user?.name,
      icon: User
    },

    {
      label: "Email Address",
      value: user?.email,
      icon: Mail
    },

    {
      label: "Phone Number",
      value: user?.phone,
      icon: Phone
    },

    {
      label: "Location",
      value: user?.location,
      icon: MapPin
    },

    {
      label: "Account Role",
      value: "Job Seeker",
      icon: ShieldCheck
    },

    {
      label: "Member Since",
      value: user?.created_at
        ? new Date(
            user.created_at
          ).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "long",
            year: "numeric"
          })
        : "Not available",
      icon: CalendarDays
    }

  ];


  return (

    <div className="space-y-7">

      {/* Page Header */}

      <div>

        <h1 className="text-3xl font-bold text-slate-900">
          Account Settings
        </h1>

        <p className="text-slate-500 mt-2">
          Manage your account, security and preferences
        </p>

      </div>


      {/* Welcome Banner */}

      <section className="bg-gradient-to-r from-blue-900 via-blue-700 to-indigo-700 rounded-3xl p-7 md:p-9 text-white">

        <div className="flex items-start gap-5">

          <div className="hidden sm:block bg-white/20 rounded-2xl p-4">

            <Settings size={42} />

          </div>

          <div>

            <h2 className="text-3xl font-bold">
              Manage Your Account
            </h2>

            <p className="text-blue-100 mt-3 leading-relaxed">
              Keep your account secure and personalize
              your inclusive employment experience.
            </p>

            <div className="inline-flex items-center gap-2 bg-white/20 rounded-xl px-4 py-2 mt-5">

              <ShieldCheck size={20} />

              Account Security

            </div>

          </div>

        </div>

      </section>


      {/* Account Information */}

      <section className="bg-white border border-slate-200 rounded-2xl p-6">

        <div className="flex items-center gap-4 mb-6">

          <div className="bg-blue-100 text-blue-700 rounded-xl p-3">

            <User size={26} />

          </div>

          <div>

            <h2 className="text-xl font-bold">
              Account Information
            </h2>

            <p className="text-sm text-slate-500 mt-1">
              Your registered account details
            </p>

          </div>

        </div>


        {loading ? (

          <div role="status" className="py-10 text-center">

            <LoaderCircle
              size={36}
              className="animate-spin mx-auto text-blue-600"
            />

            <p className="text-slate-500 mt-3">
              Loading account information...
            </p>

          </div>

        ) : profileError ? (

          <p
            role="alert"
            className="bg-red-50 text-red-700 rounded-xl p-4"
          >
            {profileError}
          </p>

        ) : user && (

          <>

            <div className="grid md:grid-cols-2 gap-4">

              {accountFields.map(field => {

                const Icon = field.icon;

                return (

                  <div
                    key={field.label}
                    className="bg-slate-50 rounded-xl p-5 flex items-start gap-4"
                  >

                    <Icon
                      size={23}
                      className="text-blue-600 shrink-0"
                    />

                    <div className="min-w-0">

                      <p className="text-sm text-slate-500">
                        {field.label}
                      </p>

                      <p className="font-semibold text-slate-900 mt-1 break-words">

                        {field.value || "Not provided"}

                      </p>

                    </div>

                  </div>

                );

              })}

            </div>


            <div className="mt-5 bg-green-50 border border-green-100 rounded-xl p-4 flex items-center gap-3 text-green-800">

              <CheckCircle2 size={23} />

              {user.is_active
                ? "Active Job Seeker Account"
                : "Inactive Account"}

            </div>


            <button
              onClick={() => navigate("/user/profile")}
              disabled={passwordChanged}
              className="mt-5 inline-flex items-center gap-2 text-blue-700 font-medium hover:underline disabled:opacity-50"
            >

              Edit My Profile

              <ArrowRight size={18} />

            </button>

          </>

        )}

      </section>


      {/* Change Password */}

      <section className="bg-white border border-slate-200 rounded-2xl p-6">

        <div className="flex items-center gap-4 mb-6">

          <div className="bg-indigo-100 text-indigo-700 rounded-xl p-3">

            <Lock size={26} />

          </div>

          <div>

            <h2 className="text-xl font-bold">
              Change Password
            </h2>

            <p className="text-sm text-slate-500 mt-1">
              Update your account password securely
            </p>

          </div>

        </div>


        {error && (

          <div
            role="alert"
            className="mb-5 bg-red-50 border border-red-200 text-red-700 rounded-xl p-4 flex items-center gap-3"
          >

            <AlertCircle size={22} className="shrink-0" />

            {error}

          </div>

        )}


        {success && (

          <div
            role="status"
            className="mb-5 bg-green-50 border border-green-200 text-green-800 rounded-xl p-5"
          >

            <div className="flex items-center gap-3">

              <CheckCircle2 size={25} />

              <p className="font-semibold">
                {success}
              </p>

            </div>

            <button
              onClick={handleLogout}
              className="mt-4 bg-green-700 hover:bg-green-800 text-white rounded-xl px-5 py-3"
            >
              Log In Again
            </button>

          </div>

        )}


        {!passwordChanged && (

          <form
            onSubmit={handlePasswordChange}
            className="space-y-5"
          >

            {passwordFields.map(field => (

              <div key={field.name}>

                <label
                  htmlFor={field.name}
                  className="block text-sm font-semibold text-slate-700 mb-2"
                >
                  {field.label}
                </label>

                <div className="relative">

                  <Lock
                    size={20}
                    className="absolute left-4 top-4 text-slate-400"
                  />

                  <input
                    id={field.name}
                    name={field.name}
                    type={
                      visible[field.name]
                        ? "text"
                        : "password"
                    }
                    value={passwords[field.name]}
                    onChange={handleChange}
                    placeholder={field.placeholder}
                    autoComplete={field.autoComplete}
                    required
                    maxLength={128}
                    disabled={saving}
                    className="w-full border border-slate-300 rounded-xl pl-12 pr-12 py-3.5 focus:ring-2 focus:ring-blue-500 outline-none"
                  />

                  <button
                    type="button"
                    onClick={() =>
                      toggleVisibility(field.name)
                    }
                    aria-label={
                      `${visible[field.name] ? "Hide" : "Show"} ${field.label}`
                    }
                    className="absolute right-4 top-4 text-slate-500 hover:text-blue-700"
                  >

                    {visible[field.name]
                      ? <EyeOff size={21} />
                      : <Eye size={21} />}

                  </button>

                </div>

              </div>

            ))}


            {/* Password Requirements */}

            <div className="bg-slate-50 border border-slate-200 rounded-xl p-5">

              <h3 className="font-semibold mb-4">
                Password Requirements
              </h3>

              <div className="space-y-3">

                {passwordChecks.map(check => (

                  <div
                    key={check.label}
                    className={`flex items-center gap-3 text-sm ${
                      check.valid
                        ? "text-green-700"
                        : "text-slate-500"
                    }`}
                  >

                    {check.valid ? (

                      <CheckCircle2 size={18} />

                    ) : (

                      <AlertCircle size={18} />

                    )}

                    {check.label}

                    <span className="sr-only">
                      {check.valid
                        ? "Requirement met"
                        : "Requirement not met"}
                    </span>

                  </div>

                ))}

              </div>

              <p className="text-xs text-slate-500 mt-4">
                Use a long, unique password that you
                do not use on other websites.
              </p>

            </div>


            <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 text-sm text-blue-800 flex items-start gap-3">

              <ShieldCheck
                size={23}
                className="shrink-0"
              />

              You will need to log in again after
              changing your password.

            </div>


            <div className="flex flex-wrap justify-end gap-3">

              <button
                type="button"
                disabled={saving}
                onClick={() => {

                  setPasswords({
                    current_password: "",
                    new_password: "",
                    confirm_password: ""
                  });

                  setVisible({
                    current_password: false,
                    new_password: false,
                    confirm_password: false
                  });

                  setError("");

                }}
                className="border border-slate-300 rounded-xl px-6 py-3 hover:bg-slate-50"
              >
                Clear Fields
              </button>


              <button
                type="submit"
                disabled={saving || loading || !user}
                className="bg-blue-600 hover:bg-blue-700 text-white rounded-xl px-6 py-3 flex items-center gap-2 disabled:opacity-50"
              >

                {saving ? (

                  <LoaderCircle
                    size={20}
                    className="animate-spin"
                  />

                ) : (

                  <Save size={20} />

                )}

                {saving
                  ? "Updating Password..."
                  : "Update Password"}

              </button>

            </div>

          </form>

        )}

      </section>


      {/* Accessibility Settings */}

      <section className="bg-white border border-slate-200 rounded-2xl p-6">

        <div className="flex items-center gap-4 mb-6">

          <div className="bg-purple-100 text-purple-700 rounded-xl p-3">

            <Accessibility size={28} />

          </div>

          <div>

            <h2 className="text-xl font-bold">
              Accessibility Settings
            </h2>

            <p className="text-sm text-slate-500 mt-1">
              Personalize your browsing experience
            </p>

          </div>

        </div>


        <div className="grid sm:grid-cols-2 gap-4">

          {[

            {
              title: "Adjustable Text Size",
              description:
                "Increase or decrease text size for comfortable reading."
            },

            {
              title: "High Contrast Mode",
              description:
                "Improve visibility using high contrast colors."
            },

            {
              title: "Read Aloud",
              description:
                "Listen to supported page content using speech assistance."
            },

            {
              title: "Keyboard Navigation",
              description:
                "Navigate interactive elements using your keyboard."
            }

          ].map(item => (

            <div
              key={item.title}
              className="bg-purple-50 rounded-xl p-5"
            >

              <h3 className="font-semibold text-purple-900">
                {item.title}
              </h3>

              <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                {item.description}
              </p>

            </div>

          ))}

        </div>


        <div className="mt-5 bg-blue-50 border border-blue-100 rounded-xl p-4 flex items-start gap-3 text-blue-800">

          <Accessibility
            size={25}
            className="shrink-0"
          />

          <p className="text-sm leading-relaxed">
            Use the floating accessibility button at the
            bottom-right corner of the screen to access
            the available accessibility controls.
          </p>

        </div>

      </section>


      {/* Privacy and Security */}

      <section className="bg-white border border-slate-200 rounded-2xl p-6">

        <div className="flex items-center gap-4 mb-6">

          <div className="bg-green-100 text-green-700 rounded-xl p-3">

            <ShieldCheck size={28} />

          </div>

          <div>

            <h2 className="text-xl font-bold">
              Privacy and Security
            </h2>

            <p className="text-sm text-slate-500 mt-1">
              Understand how your account information is used
            </p>

          </div>

        </div>


        <div className="space-y-4">

          {[

            {
              title: "Password Protection",
              description:
                "Your password is stored as a secure hash rather than plain text."
            },

            {
              title: "Voluntary Accessibility Preferences",
              description:
                "Providing workplace accommodation preferences is optional."
            },

            {
              title: "Skill-Based Job Matching",
              description:
                "Professional skills are used for job recommendations. Disability information and accessibility preferences are excluded from the matching score."
            },

            {
              title: "Private Resume Management",
              description:
                "Your personal resume management endpoints require account authentication."
            },

            {
              title: "Application Privacy",
              description:
                "Your personal application history is restricted to your account. Authorized employers and administrators can access relevant recruitment records."
            }

          ].map(item => (

            <div
              key={item.title}
              className="flex items-start gap-3 border border-slate-100 rounded-xl p-4"
            >

              <CheckCircle2
                size={22}
                className="text-green-600 shrink-0"
              />

              <div>

                <h3 className="font-semibold text-slate-800">
                  {item.title}
                </h3>

                <p className="text-sm text-slate-500 mt-2 leading-relaxed">
                  {item.description}
                </p>

              </div>

            </div>

          ))}

        </div>

      </section>


      {/* Logout Section */}

      <section className="bg-white border border-red-200 rounded-2xl p-6">

        <div className="flex flex-wrap items-center justify-between gap-5">

          <div className="flex items-start gap-4">

            <div className="bg-red-100 text-red-600 rounded-xl p-3">

              <LogOut size={27} />

            </div>

            <div>

              <h2 className="text-xl font-bold text-red-700">
                Logout
              </h2>

              <p className="text-sm text-slate-500 mt-2">
                Sign out of your current CareerBridge AI session.
              </p>

            </div>

          </div>

          <button
            onClick={handleLogout}
            disabled={saving}
            className="bg-red-600 hover:bg-red-700 text-white rounded-xl px-6 py-3 flex items-center gap-2 disabled:opacity-50"
          >

            <LogOut size={20} />

            Logout

          </button>

        </div>

      </section>

    </div>

  );

}
