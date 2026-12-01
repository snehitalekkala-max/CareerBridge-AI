import { useState } from "react";

import {
  useOutletContext,
  useNavigate
} from "react-router-dom";

import {
  Building2,
  ShieldCheck,
  Pencil,
  Save,
  X,
  Mail,
  Phone,
  MapPin,
  Globe,
  Users,
  Accessibility,
  CheckCircle,
  LoaderCircle,
  UserRound
} from "lucide-react";

import api from "../../services/api";


const accessibilityOptions = [
  "Wheelchair Accessible Workplace",
  "Accessible Restrooms",
  "Screen Reader Compatible Systems",
  "Assistive Technology Support",
  "Flexible Working Hours",
  "Remote Working Opportunities",
  "Sign Language Support",
  "Accessible Parking",
  "Inclusive Workplace Training",
  "Reasonable Workplace Accommodations"
];


const companySizes = [
  "1-10 Employees",
  "11-50 Employees",
  "51-200 Employees",
  "201-500 Employees",
  "501-1000 Employees",
  "1000+ Employees"
];


function createForm(employer) {

  return {

    company_name: employer.company_name || "",
    contact_name: employer.contact_name || "",
    phone: employer.phone || "",
    location: employer.location || "",
    industry: employer.industry || "",
    website: employer.website || "",
    company_size: employer.company_size || "",
    description: employer.description || "",

    accessibility_facilities:
      employer.accessibility_facilities || ""

  };

}


function InputField({
  label,
  name,
  value,
  onChange,
  editing,
  required = false,
  type = "text",
  maxLength = 150
}) {

  return (

    <div>

      <label
        htmlFor={name}
        className="mb-2 block text-sm font-semibold text-slate-700"
      >

        {label}

        {required && (
          <span className="ml-1 text-red-600">*</span>
        )}

      </label>

      <input
        id={name}
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        readOnly={!editing}
        required={required}
        maxLength={maxLength}
        className={`w-full rounded-xl border px-4 py-3 outline-none ${
          editing
            ? "border-slate-300 bg-white focus:border-blue-600"
            : "border-slate-200 bg-slate-50 text-slate-600"
        }`}
      />

    </div>

  );

}


function EmployerProfile() {

  const { employer, setEmployer } = useOutletContext();

  const navigate = useNavigate();

  const [form, setForm] = useState(
    () => createForm(employer)
  );

  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");


  const selectedFacilities =
    form.accessibility_facilities
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);


  const handleChange = (event) => {

    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value
    }));

    setSuccess("");
    setError("");

  };


  const toggleFacility = (facility) => {

    if (!editing || saving) return;

    setForm((previous) => {

      const facilities =
        previous.accessibility_facilities
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean);

      const updated = facilities.includes(facility)

        ? facilities.filter(
            (item) => item !== facility
          )

        : [...facilities, facility];

      return {
        ...previous,
        accessibility_facilities: updated.join(", ")
      };

    });

  };


  const startEditing = () => {

    setForm(createForm(employer));
    setEditing(true);
    setError("");
    setSuccess("");

  };


  const cancelEditing = () => {

    setForm(createForm(employer));
    setEditing(false);
    setError("");
    setSuccess("");

  };


  const handleSubmit = async (event) => {

    event.preventDefault();

    if (!editing || saving) return;

    setSaving(true);
    setError("");
    setSuccess("");

    try {

      const response = await api.put(
        "/employer/profile",
        form
      );

      const updatedEmployer =
        response.data.employer;

      setEmployer(updatedEmployer);

      sessionStorage.setItem(
        "employerData",
        JSON.stringify(updatedEmployer)
      );

      setForm(createForm(updatedEmployer));

      setEditing(false);

      setSuccess(
        response.data.message ||
        "Company profile updated successfully."
      );

    } catch (err) {

      if ([401, 403, 422].includes(
        err.response?.status
      )) {

        sessionStorage.removeItem("employerToken");
        sessionStorage.removeItem("employerData");

        navigate("/login/employer", {
          replace: true
        });

        return;

      }

      setError(
        err.response?.data?.message ||
        "Unable to update profile. Please try again."
      );

    } finally {

      setSaving(false);

    }

  };


  return (

    <div className="space-y-7">

      {/* Page Heading */}

      <div className="flex flex-wrap items-center justify-between gap-4">

        <div>

          <h1 className="text-3xl font-extrabold text-slate-900">
            Company Profile
          </h1>

          <p className="mt-2 text-slate-500">
            Manage your company information and workplace accessibility.
          </p>

        </div>

        {!editing && (

          <button
            onClick={startEditing}
            className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700"
          >

            <Pencil size={18} />

            Edit Profile

          </button>

        )}

      </div>


      {/* Company Banner */}

      <section className="rounded-2xl bg-gradient-to-r from-blue-700 to-indigo-600 p-7 text-white">

        <div className="flex flex-wrap items-center gap-5">

          <div className="rounded-2xl bg-white/20 p-5">

            <Building2 size={45} />

          </div>

          <div className="flex-1">

            <h2 className="text-2xl font-bold sm:text-3xl">
              {employer.company_name}
            </h2>

            <p className="mt-2 text-blue-100">
              {employer.industry}
            </p>

            <div className="mt-3 flex flex-wrap gap-4 text-sm">

              <span className="flex items-center gap-2">

                <MapPin size={17} />

                {employer.location}

              </span>

              <span className="flex items-center gap-2">

                <Users size={17} />

                {employer.company_size ||
                  "Company size not specified"}

              </span>

            </div>

          </div>

          <div className="flex items-center gap-2 rounded-full bg-green-100 px-4 py-2 text-sm font-semibold text-green-800">

            <ShieldCheck size={18} />

            Verified Employer

          </div>

        </div>

      </section>


      {/* Success Message */}

      {success && (

        <div
          role="status"
          className="flex items-center gap-3 rounded-xl bg-green-100 p-4 text-green-800"
        >

          <CheckCircle size={21} />

          {success}

        </div>

      )}


      {/* Error Message */}

      {error && (

        <div
          role="alert"
          className="rounded-xl bg-red-100 p-4 text-red-800"
        >

          {error}

        </div>

      )}


      <form
        onSubmit={handleSubmit}
        className="space-y-7"
      >

        <fieldset
          disabled={saving}
          className="min-w-0 space-y-7"
        >

          {/* Company Information */}

          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

            <div className="mb-6 flex items-center gap-3">

              <div className="rounded-xl bg-blue-100 p-3 text-blue-700">

                <Building2 size={23} />

              </div>

              <div>

                <h2 className="text-xl font-bold text-slate-900">
                  Company Information
                </h2>

                <p className="text-sm text-slate-500">
                  Basic information about your organization.
                </p>

              </div>

            </div>


            <div className="grid gap-5 md:grid-cols-2">

              <InputField
                label="Company Name"
                name="company_name"
                value={form.company_name}
                onChange={handleChange}
                editing={editing}
                required
              />

              <InputField
                label="Industry"
                name="industry"
                value={form.industry}
                onChange={handleChange}
                editing={editing}
                maxLength={100}
                required
              />

              <InputField
                label="Company Location"
                name="location"
                value={form.location}
                onChange={handleChange}
                editing={editing}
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
                  disabled={!editing}
                  className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 disabled:bg-slate-50"
                >

                  <option value="">
                    Select company size
                  </option>

                  {form.company_size &&
                    !companySizes.includes(
                      form.company_size
                    ) && (

                      <option value={form.company_size}>
                        {form.company_size}
                      </option>

                    )}

                  {companySizes.map((size) => (

                    <option
                      key={size}
                      value={size}
                    >
                      {size}
                    </option>

                  ))}

                </select>

              </div>


              <div className="md:col-span-2">

                <InputField
                  label="Company Website"
                  name="website"
                  value={form.website}
                  onChange={handleChange}
                  editing={editing}
                  type="url"
                  maxLength={255}
                />

                {editing && (

                  <p className="mt-2 text-xs text-slate-500">
                    Example: https://www.example.com
                  </p>

                )}

              </div>


              <div className="md:col-span-2">

                <label
                  htmlFor="description"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >

                  Company Description

                </label>

                <textarea
                  id="description"
                  name="description"
                  rows={5}
                  maxLength={5000}
                  value={form.description}
                  onChange={handleChange}
                  readOnly={!editing}
                  placeholder="Describe your company, mission and workplace culture."
                  className={`w-full resize-y rounded-xl border border-slate-300 p-4 ${
                    editing ? "bg-white" : "bg-slate-50"
                  }`}
                />

              </div>

            </div>

          </section>


          {/* Contact Information */}

          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

            <div className="mb-6 flex items-center gap-3">

              <div className="rounded-xl bg-purple-100 p-3 text-purple-700">

                <UserRound size={23} />

              </div>

              <div>

                <h2 className="text-xl font-bold text-slate-900">
                  Contact Information
                </h2>

                <p className="text-sm text-slate-500">
                  Manage your recruitment contact details.
                </p>

              </div>

            </div>


            <div className="grid gap-5 md:grid-cols-2">

              <InputField
                label="Contact Person"
                name="contact_name"
                value={form.contact_name}
                onChange={handleChange}
                editing={editing}
                maxLength={100}
                required
              />

              <InputField
                label="Phone Number"
                name="phone"
                value={form.phone}
                onChange={handleChange}
                editing={editing}
                type="tel"
                maxLength={20}
              />


              <div className="md:col-span-2">

                <label
                  htmlFor="email"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Registered Email
                </label>

                <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">

                  <Mail
                    size={19}
                    className="text-slate-400"
                  />

                  <input
                    id="email"
                    type="email"
                    value={employer.email}
                    readOnly
                    className="w-full bg-transparent text-slate-600 outline-none"
                  />

                </div>

                <p className="mt-2 text-xs text-slate-500">
                  Registered email cannot be changed from this page.
                </p>

              </div>

            </div>

          </section>


          {/* Accessibility Facilities */}

          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

            <div className="mb-6 flex items-center gap-3">

              <div className="rounded-xl bg-green-100 p-3 text-green-700">

                <Accessibility size={25} />

              </div>

              <div>

                <h2 className="text-xl font-bold text-slate-900">
                  Workplace Accessibility
                </h2>

                <p className="text-sm text-slate-500">
                  Specify the accessibility facilities available at your organization.
                </p>

              </div>

            </div>


            <div className="mb-6 rounded-xl bg-blue-50 p-4 text-sm leading-relaxed text-blue-800">

              Accessibility information helps job seekers
              understand the support and accommodations
              available in your workplace.

            </div>


            <div className="grid gap-3 md:grid-cols-2">

              {accessibilityOptions.map((facility) => (

                <label
                  key={facility}
                  className={`flex items-center gap-3 rounded-xl border p-4 ${
                    selectedFacilities.includes(facility)
                      ? "border-blue-300 bg-blue-50"
                      : "border-slate-200 bg-white"
                  } ${editing ? "cursor-pointer" : ""}`}
                >

                  <input
                    type="checkbox"
                    checked={
                      selectedFacilities.includes(facility)
                    }
                    onChange={() =>
                      toggleFacility(facility)
                    }
                    disabled={!editing}
                    className="h-5 w-5 accent-blue-600"
                  />

                  <span className="text-sm font-medium text-slate-700">

                    {facility}

                  </span>

                </label>

              ))}

            </div>


            <div className="mt-6">

              <label
                htmlFor="accessibility_facilities"
                className="mb-2 block text-sm font-semibold text-slate-700"
              >

                Accessibility Facilities and Additional Support

              </label>

              <textarea
                id="accessibility_facilities"
                name="accessibility_facilities"
                rows={4}
                maxLength={5000}
                value={form.accessibility_facilities}
                onChange={handleChange}
                readOnly={!editing}
                placeholder="List available facilities, separated by commas."
                className={`w-full rounded-xl border border-slate-300 p-4 ${
                  editing ? "bg-white" : "bg-slate-50"
                }`}
              />

            </div>

          </section>


          {/* Account Verification */}

          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

            <div className="mb-5 flex items-center gap-3">

              <div className="rounded-xl bg-green-100 p-3 text-green-700">

                <ShieldCheck size={24} />

              </div>

              <h2 className="text-xl font-bold text-slate-900">
                Account Verification
              </h2>

            </div>

            <div className="grid gap-5 sm:grid-cols-3">

              <div>

                <p className="text-sm text-slate-500">
                  Verification Status
                </p>

                <p className="mt-2 font-semibold capitalize text-green-700">

                  {employer.verification_status}

                </p>

              </div>

              <div>

                <p className="text-sm text-slate-500">
                  Account Status
                </p>

                <p className="mt-2 font-semibold text-green-700">

                  {employer.is_active
                    ? "Active"
                    : "Inactive"}

                </p>

              </div>

              <div>

                <p className="text-sm text-slate-500">
                  Registered Date
                </p>

                <p className="mt-2 font-semibold text-slate-900">

                  {employer.created_at

                    ? new Date(
                        employer.created_at
                      ).toLocaleDateString("en-IN")

                    : "Not available"}

                </p>

              </div>

            </div>

          </section>

        </fieldset>


        {/* Save and Cancel */}

        {editing && (

          <div className="flex flex-wrap justify-end gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">

            <button
              type="button"
              onClick={cancelEditing}
              disabled={saving}
              className="flex items-center gap-2 rounded-xl border border-slate-300 px-6 py-3 font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-50"
            >

              <X size={19} />

              Cancel

            </button>


            <button
              type="submit"
              disabled={saving}
              className="flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
            >

              {saving ? (

                <LoaderCircle
                  size={19}
                  className="animate-spin"
                />

              ) : (

                <Save size={19} />

              )}

              {saving ? "Saving..." : "Save Changes"}

            </button>

          </div>

        )}

      </form>

    </div>

  );

}

export default EmployerProfile;