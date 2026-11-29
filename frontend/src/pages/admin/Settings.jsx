import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

import {
  User,
  Mail,
  ShieldCheck,
  Lock,
  Eye,
  EyeOff,
  Save,
  CalendarDays,
  CheckCircle,
  LoaderCircle,
  RefreshCw
} from "lucide-react";

import api from "../../services/api";


const inputClass =
  "w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-800 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100";


// Reusable password input

function PasswordInput({
  label,
  value,
  onChange,
  autoComplete
}) {

  const [show, setShow] = useState(false);

  return (

    <div>

      <label className="mb-2 block text-sm font-semibold text-slate-700">

        {label}

        <div className="relative mt-2">

          <input
            type={show ? "text" : "password"}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            autoComplete={autoComplete}
            required
            className={`${inputClass} pr-12`}
          />

          <button
            type="button"
            onClick={() => setShow(!show)}
            aria-label={show ? "Hide password" : "Show password"}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500"
          >

            {show ? <EyeOff size={19} /> : <Eye size={19} />}

          </button>

        </div>

      </label>

    </div>

  );

}


function Settings() {

  const navigate = useNavigate();

  const [admin, setAdmin] = useState(null);
  const [name, setName] = useState("");
  const [createdAt, setCreatedAt] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [changing, setChanging] = useState(false);

  const [refresh, setRefresh] = useState(0);

  const [profileMessage, setProfileMessage] = useState("");
  const [profileError, setProfileError] = useState("");

  const [passwordMessage, setPasswordMessage] = useState("");
  const [passwordError, setPasswordError] = useState("");

  const [passwords, setPasswords] = useState({
    current_password: "",
    new_password: "",
    confirm_password: ""
  });


  // Retrieve administrator profile

  useEffect(() => {

    const controller = new AbortController();

    const fetchProfile = async () => {

      setLoading(true);
      setProfileError("");

      try {

        const response = await api.get(
          "/admin/settings/profile",
          { signal: controller.signal }
        );

        setAdmin(response.data.admin);
        setName(response.data.admin.name);
        setCreatedAt(response.data.created_at);

      } catch (err) {

        if (!controller.signal.aborted) {

          setProfileError(
            err.response?.data?.message ||
            "Unable to load administrator profile."
          );

        }

      } finally {

        if (!controller.signal.aborted) {
          setLoading(false);
        }

      }

    };

    fetchProfile();

    return () => controller.abort();

  }, [refresh]);


  // Update administrator profile

  const updateProfile = async (e) => {

    e.preventDefault();

    setSaving(true);
    setProfileError("");
    setProfileMessage("");

    try {

      const response = await api.put(
        "/admin/settings/profile",
        { name: name.trim() }
      );

      setAdmin(response.data.admin);
      setName(response.data.admin.name);

      sessionStorage.setItem(
        "adminData",
        JSON.stringify(response.data.admin)
      );

      setProfileMessage(response.data.message);

    } catch (err) {

      setProfileError(
        err.response?.data?.message ||
        "Unable to update profile."
      );

    } finally {

      setSaving(false);

    }

  };


  // Update password input values

  const updatePasswordField = (field, value) => {

    setPasswords((previous) => ({
      ...previous,
      [field]: value
    }));

  };


  // Change administrator password

  const changePassword = async (e) => {

    e.preventDefault();

    setPasswordError("");
    setPasswordMessage("");

    if (passwords.new_password.length < 8) {

      setPasswordError(
        "New password must contain at least 8 characters."
      );

      return;

    }

    if (
      passwords.new_password !== passwords.confirm_password
    ) {

      setPasswordError("New passwords do not match.");

      return;

    }

    if (
      passwords.current_password === passwords.new_password
    ) {

      setPasswordError(
        "New password must be different from your current password."
      );

      return;

    }

    setChanging(true);

    try {

      const response = await api.put(
        "/admin/settings/change-password",
        passwords
      );

      setPasswordMessage(response.data.message);

      setPasswords({
        current_password: "",
        new_password: "",
        confirm_password: ""
      });

      sessionStorage.removeItem("adminToken");
      sessionStorage.removeItem("adminData");
      sessionStorage.removeItem("adminDemo");

      window.alert(
        "Password changed successfully. Please login with your new password."
      );

      navigate("/login/admin", { replace: true });

    } catch (err) {

      setPasswordError(
        err.response?.data?.message ||
        "Unable to change password."
      );

    } finally {

      setChanging(false);

    }

  };


  return (

    <div className="space-y-7">

      {/* Page Heading */}

      <div className="flex flex-wrap items-center justify-between gap-4">

        <div>

          <h1 className="text-3xl font-extrabold text-slate-900">
            Admin Settings
          </h1>

          <p className="mt-2 text-slate-500">
            Manage your administrator profile and account security.
          </p>

        </div>

        <button
          onClick={() => setRefresh((previous) => previous + 1)}
          disabled={loading || saving || changing}
          className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
        >

          <RefreshCw size={18} />
          Refresh

        </button>

      </div>


      {loading ? (

        <div role="status" className="flex flex-col items-center py-24">

          <LoaderCircle
            size={40}
            className="animate-spin text-blue-600"
          />

          <p className="mt-4 text-slate-500">
            Loading settings...
          </p>

        </div>

      ) : !admin ? (

        <div role="alert" className="rounded-xl bg-red-100 p-4 text-red-800">

          {profileError || "Profile unavailable."}

        </div>

      ) : (

        <>

          {/* Profile Banner */}

          <section className="rounded-2xl bg-gradient-to-r from-blue-700 to-indigo-600 p-7 text-white">

            <div className="flex flex-wrap items-center gap-5">

              <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-white/20">

                <ShieldCheck size={42} />

              </div>

              <div>

                <h2 className="text-2xl font-bold">
                  {admin.name}
                </h2>

                <p className="mt-1 text-blue-100">
                  {admin.email}
                </p>

                <span className="mt-3 inline-block rounded-full bg-white/20 px-4 py-1 text-sm font-medium">

                  Administrator

                </span>

              </div>

            </div>

          </section>


          <div className="grid gap-6 xl:grid-cols-2">

            {/* Profile Management */}

            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

              <div className="mb-6 flex items-center gap-3">

                <div className="rounded-xl bg-blue-100 p-3 text-blue-700">

                  <User size={23} />

                </div>

                <div>

                  <h2 className="text-xl font-bold text-slate-900">
                    Profile Information
                  </h2>

                  <p className="text-sm text-slate-500">
                    Manage your personal details
                  </p>

                </div>

              </div>


              {profileMessage && (

                <div role="status" className="mb-5 rounded-xl bg-green-100 p-4 text-sm text-green-800">

                  {profileMessage}

                </div>

              )}


              {profileError && (

                <div role="alert" className="mb-5 rounded-xl bg-red-100 p-4 text-sm text-red-800">

                  {profileError}

                </div>

              )}


              <form onSubmit={updateProfile} className="space-y-5">

                <div>

                  <label
                    htmlFor="admin-name"
                    className="mb-2 block text-sm font-semibold text-slate-700"
                  >

                    Full Name

                  </label>

                  <input
                    id="admin-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    minLength={2}
                    maxLength={100}
                    autoComplete="name"
                    required
                    className={inputClass}
                  />

                </div>


                <div>

                  <label
                    htmlFor="admin-email"
                    className="mb-2 block text-sm font-semibold text-slate-700"
                  >

                    Email Address

                  </label>

                  <input
                    id="admin-email"
                    type="email"
                    value={admin.email}
                    readOnly
                    className={`${inputClass} bg-slate-100`}
                  />

                  <p className="mt-2 text-xs text-slate-500">
                    Administrator login email cannot be changed here.
                  </p>

                </div>


                <div>

                  <label
                    htmlFor="admin-role"
                    className="mb-2 block text-sm font-semibold text-slate-700"
                  >

                    Account Role

                  </label>

                  <input
                    id="admin-role"
                    value="Administrator"
                    readOnly
                    className={`${inputClass} bg-slate-100`}
                  />

                </div>


                <button
                  type="submit"
                  disabled={saving || changing}
                  className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                >

                  <Save size={18} />

                  {saving ? "Saving..." : "Save Changes"}

                </button>

              </form>

            </section>


            {/* Change Password */}

            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

              <div className="mb-6 flex items-center gap-3">

                <div className="rounded-xl bg-purple-100 p-3 text-purple-700">

                  <Lock size={23} />

                </div>

                <div>

                  <h2 className="text-xl font-bold text-slate-900">
                    Change Password
                  </h2>

                  <p className="text-sm text-slate-500">
                    Keep your administrator account secure
                  </p>

                </div>

              </div>


              {passwordError && (

                <div role="alert" className="mb-5 rounded-xl bg-red-100 p-4 text-sm text-red-800">

                  {passwordError}

                </div>

              )}


              {passwordMessage && (

                <div role="status" className="mb-5 rounded-xl bg-green-100 p-4 text-sm text-green-800">

                  {passwordMessage}

                </div>

              )}


              <form onSubmit={changePassword} className="space-y-5">

                <PasswordInput
                  label="Current Password"
                  value={passwords.current_password}
                  autoComplete="current-password"
                  onChange={(value) =>
                    updatePasswordField("current_password", value)
                  }
                />

                <PasswordInput
                  label="New Password"
                  value={passwords.new_password}
                  autoComplete="new-password"
                  onChange={(value) =>
                    updatePasswordField("new_password", value)
                  }
                />

                <PasswordInput
                  label="Confirm New Password"
                  value={passwords.confirm_password}
                  autoComplete="new-password"
                  onChange={(value) =>
                    updatePasswordField("confirm_password", value)
                  }
                />


                <div className="rounded-xl bg-blue-50 p-4 text-sm text-blue-800">

                  <p className="mb-2 font-semibold">
                    Password Requirements
                  </p>

                  <ul className="list-disc space-y-1 pl-5">

                    <li>At least 8 characters.</li>

                    <li>Different from your current password.</li>

                    <li>New and confirmation passwords must match.</li>

                    <li>Use a strong and unique password.</li>

                  </ul>

                </div>


                <button
                  type="submit"
                  disabled={changing || saving}
                  className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                >

                  <Lock size={18} />

                  {changing ? "Updating..." : "Change Password"}

                </button>

              </form>

            </section>

          </div>


          {/* Account Information */}

          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

            <h2 className="mb-6 text-xl font-bold text-slate-900">
              Account Information
            </h2>

            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">

              <div className="rounded-xl bg-slate-50 p-4">

                <Mail size={22} className="mb-3 text-blue-600" />

                <p className="text-sm text-slate-500">
                  Registered Email
                </p>

                <p className="mt-2 break-all font-semibold text-slate-800">
                  {admin.email}
                </p>

              </div>


              <div className="rounded-xl bg-slate-50 p-4">

                <ShieldCheck size={22} className="mb-3 text-purple-600" />

                <p className="text-sm text-slate-500">
                  Account Role
                </p>

                <p className="mt-2 font-semibold capitalize text-slate-800">
                  {admin.role}
                </p>

              </div>


              <div className="rounded-xl bg-slate-50 p-4">

                <CheckCircle size={22} className="mb-3 text-green-600" />

                <p className="text-sm text-slate-500">
                  Account Status
                </p>

                <p className={`mt-2 font-semibold ${
                  admin.is_active ? "text-green-700" : "text-red-700"
                }`}>

                  {admin.is_active ? "Active" : "Inactive"}

                </p>

              </div>


              <div className="rounded-xl bg-slate-50 p-4">

                <CalendarDays size={22} className="mb-3 text-orange-600" />

                <p className="text-sm text-slate-500">
                  Account Created
                </p>

                <p className="mt-2 font-semibold text-slate-800">

                  {createdAt
                    ? new Date(createdAt).toLocaleDateString("en-IN")
                    : "Not available"}

                </p>

              </div>

            </div>

          </section>


          {/* Security Information */}

          <section className="rounded-2xl border border-green-200 bg-green-50 p-6">

            <div className="flex items-start gap-4">

              <ShieldCheck size={28} className="shrink-0 text-green-700" />

              <div>

                <h2 className="font-bold text-green-900">
                  Account Security
                </h2>

                <p className="mt-2 text-sm leading-relaxed text-green-800">

                  Your password is stored using secure password hashing.
                  Administrator settings are protected through JWT
                  authentication and role-based access control.

                </p>

              </div>

            </div>

          </section>

        </>

      )}

    </div>

  );

}

export default Settings;