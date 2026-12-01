import { useState } from "react";

import {
  Link,
  useNavigate,
  useOutletContext
} from "react-router-dom";

import {
  Briefcase,
  GraduationCap,
  Accessibility,
  IndianRupee,
  CalendarDays,
  Send,
  RotateCcw,
  LoaderCircle,
  CheckCircle,
  Clock,
  ArrowRight
} from "lucide-react";

import api from "../../services/api";


const initialForm = {

  title: "",
  description: "",
  location: "",
  job_type: "",
  work_mode: "",
  salary: "",
  required_skills: "",
  qualification: "",
  experience: "",
  vacancies: 1,
  accessibility_facilities: "",
  accommodations: "",
  application_deadline: ""

};


const accessibilityOptions = [

  "Wheelchair Accessible Workplace",
  "Accessible Restrooms",
  "Screen Reader Support",
  "Assistive Technology",
  "Flexible Working Hours",
  "Remote Working Support",
  "Sign Language Support",
  "Accessible Parking",
  "Reasonable Workplace Accommodations"

];


function Field({
  label,
  name,
  value,
  onChange,
  required = false,
  type = "text",
  placeholder = "",
  maxLength,
  min,
  max,
  options
}) {

  const inputClass =
    "w-full rounded-xl border border-slate-300 bg-white px-4 py-3 focus:border-blue-600 focus:outline-none";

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

      {options ? (

        <select
          id={name}
          name={name}
          value={value}
          onChange={onChange}
          required={required}
          className={inputClass}
        >

          <option value="">
            Select {label}
          </option>

          {options.map((option) => (

            <option
              key={option}
              value={option}
            >
              {option}
            </option>

          ))}

        </select>

      ) : (

        <input
          id={name}
          name={name}
          type={type}
          value={value}
          onChange={onChange}
          required={required}
          placeholder={placeholder}
          maxLength={maxLength}
          min={min}
          max={max}
          className={inputClass}
        />

      )}

    </div>

  );

}


function TextArea({
  label,
  name,
  value,
  onChange,
  required = false,
  placeholder,
  rows = 4,
  maxLength = 5000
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

      <textarea
        id={name}
        name={name}
        value={value}
        onChange={onChange}
        required={required}
        placeholder={placeholder}
        rows={rows}
        maxLength={maxLength}
        className="w-full resize-y rounded-xl border border-slate-300 p-4 focus:border-blue-600 focus:outline-none"
      />

    </div>

  );

}


function FormSection({
  title,
  description,
  icon: Icon,
  color,
  children
}) {

  return (

    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

      <div className="mb-6 flex items-center gap-3">

        <div className={`rounded-xl p-3 ${color}`}>

          <Icon size={24} />

        </div>

        <div>

          <h2 className="text-xl font-bold text-slate-900">
            {title}
          </h2>

          <p className="text-sm text-slate-500">
            {description}
          </p>

        </div>

      </div>

      {children}

    </section>

  );

}


function PostJob() {

  const navigate = useNavigate();

  const { employer } = useOutletContext();

  const [form, setForm] = useState({
    ...initialForm,
    location: employer.location || ""
  });

  const [submitting, setSubmitting] = useState(false);

  const [error, setError] = useState("");

  const [createdJob, setCreatedJob] = useState(null);


  const today = new Date();

  const minDate = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0")
  ].join("-");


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

    setError("");

  };


  const toggleFacility = (facility) => {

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


  const resetForm = () => {

    setForm({
      ...initialForm,
      location: employer.location || ""
    });

    setError("");

    setCreatedJob(null);

  };


  const handleSubmit = async (event) => {

    event.preventDefault();

    if (submitting) return;

    setSubmitting(true);

    setError("");

    try {

      const response = await api.post(
        "/employer/jobs",
        {
          ...form,
          vacancies: Number(form.vacancies)
        }
      );

      setCreatedJob(response.data.job);

      window.scrollTo({
        top: 0,
        behavior: "auto"
      });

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
        "Unable to submit job posting. Please try again."
      );

      window.scrollTo({
        top: 0,
        behavior: "auto"
      });

    } finally {

      setSubmitting(false);

    }

  };


  // Registration success screen

  if (createdJob) {

    return (

      <div className="mx-auto max-w-2xl py-12">

        <section className="rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm">

          <CheckCircle
            size={65}
            className="mx-auto text-green-600"
          />

          <h1 className="mt-5 text-3xl font-bold text-slate-900">

            Job Submitted Successfully!

          </h1>

          <p className="mt-4 leading-relaxed text-slate-600">

            Your job posting has been submitted.
            The administrator will review it before
            it becomes available to job seekers.

          </p>

          <div className="mt-6 rounded-2xl bg-slate-50 p-5 text-left">

            <h2 className="text-xl font-bold">

              {createdJob.title}

            </h2>

            <p className="mt-2 text-sm text-slate-600">

              {createdJob.company_name}

            </p>

            <p className="mt-2 text-sm text-slate-600">

              {createdJob.location} · {createdJob.work_mode}

            </p>

            <p className="mt-2 text-sm text-slate-600">

              Vacancies: {createdJob.vacancies}

            </p>

          </div>

          <div className="mt-5 flex items-center justify-center gap-2 rounded-xl bg-amber-50 p-4 font-semibold text-amber-800">

            <Clock size={20} />

            Approval Status: Pending

          </div>

          <Link
            to="/employer/dashboard"
            className="mt-6 flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white"
          >

            Go to Dashboard

            <ArrowRight size={18} />

          </Link>

          <button
            onClick={resetForm}
            className="mt-4 font-semibold text-blue-700"
          >

            Create Another Job

          </button>

        </section>

      </div>

    );

  }


  return (

    <div className="space-y-7">

      {/* Page Heading */}

      <div>

        <h1 className="text-3xl font-extrabold text-slate-900">

          Create Job Posting

        </h1>

        <p className="mt-2 text-slate-500">

          Create accessible and inclusive employment
          opportunities for talented candidates.

        </p>

      </div>


      {/* Banner */}

      <section className="rounded-2xl bg-gradient-to-r from-blue-700 to-indigo-600 p-7 text-white">

        <Briefcase size={35} />

        <h2 className="mt-4 text-2xl font-bold">

          Find Talent. Create Opportunities.

        </h2>

        <p className="mt-3 max-w-3xl leading-relaxed text-blue-100">

          Provide clear job requirements and workplace
          accessibility information to help candidates
          find suitable employment opportunities.

        </p>

      </section>


      {error && (

        <div
          role="alert"
          className="rounded-xl bg-red-100 p-4 text-red-800"
        >

          {error}

        </div>

      )}


      <p className="text-sm text-slate-500">

        Fields marked with * are required.

      </p>


      <form
        onSubmit={handleSubmit}
        className="space-y-7"
      >

        <fieldset
          disabled={submitting}
          className="min-w-0 space-y-7"
        >

          {/* Job Information */}

          <FormSection
            title="Job Information"
            description="Enter the basic details of the job."
            icon={Briefcase}
            color="bg-blue-100 text-blue-700"
          >

            <div className="grid gap-5 md:grid-cols-2">

              <div className="md:col-span-2">

                <Field
                  label="Job Title"
                  name="title"
                  value={form.title}
                  onChange={handleChange}
                  placeholder="Example: Python Developer"
                  maxLength={150}
                  required
                />

              </div>

              <Field
                label="Job Location"
                name="location"
                value={form.location}
                onChange={handleChange}
                placeholder="Example: Hyderabad"
                maxLength={150}
                required
              />

              <Field
                label="Job Type"
                name="job_type"
                value={form.job_type}
                onChange={handleChange}
                options={[
                  "Full-time",
                  "Part-time",
                  "Internship",
                  "Contract",
                  "Freelance"
                ]}
                required
              />

              <Field
                label="Work Mode"
                name="work_mode"
                value={form.work_mode}
                onChange={handleChange}
                options={[
                  "Remote",
                  "Hybrid",
                  "On-site"
                ]}
                required
              />

              <Field
                label="Number of Vacancies"
                name="vacancies"
                type="number"
                value={form.vacancies}
                onChange={handleChange}
                min={1}
                max={10000}
                required
              />

              <div className="md:col-span-2">

                <TextArea
                  label="Job Description"
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  placeholder="Describe the role, responsibilities and expectations."
                  rows={6}
                  maxLength={10000}
                  required
                />

              </div>

            </div>

          </FormSection>


          {/* Skills and Qualifications */}

          <FormSection
            title="Skills and Qualifications"
            description="Specify the skills and qualifications required."
            icon={GraduationCap}
            color="bg-purple-100 text-purple-700"
          >

            <div className="grid gap-5 md:grid-cols-2">

              <div className="md:col-span-2">

                <TextArea
                  label="Required Skills"
                  name="required_skills"
                  value={form.required_skills}
                  onChange={handleChange}
                  placeholder="Python, SQL, Flask, HTML, CSS"
                  required
                />

                <p className="mt-2 text-xs text-slate-500">

                  Separate skills using commas.
                  These skills will be used for AI-based
                  candidate matching.

                </p>

              </div>

              <Field
                label="Educational Qualification"
                name="qualification"
                value={form.qualification}
                onChange={handleChange}
                placeholder="Example: B.Tech, B.Sc or equivalent"
                maxLength={200}
              />

              <Field
                label="Experience"
                name="experience"
                value={form.experience}
                onChange={handleChange}
                options={[
                  "Fresher",
                  "0-1 Years",
                  "1-3 Years",
                  "3-5 Years",
                  "5+ Years",
                  "Any Experience"
                ]}
              />

            </div>

          </FormSection>


          {/* Salary */}

          <FormSection
            title="Salary and Compensation"
            description="Provide the expected salary range."
            icon={IndianRupee}
            color="bg-orange-100 text-orange-700"
          >

            <Field
              label="Salary Range"
              name="salary"
              value={form.salary}
              onChange={handleChange}
              placeholder="Example: ₹3,00,000 - ₹5,00,000 per annum"
              maxLength={100}
            />

          </FormSection>


          {/* Accessibility */}

          <FormSection
            title="Workplace Accessibility"
            description="Specify the facilities and accommodations available."
            icon={Accessibility}
            color="bg-green-100 text-green-700"
          >

            <div className="mb-6 rounded-xl bg-blue-50 p-4 text-sm leading-relaxed text-blue-800">

              Providing accessibility information helps
              candidates understand the workplace support
              available. Candidates should be evaluated
              based on their skills and job-related
              qualifications.

            </div>

            <div className="grid gap-3 md:grid-cols-2">

              {accessibilityOptions.map((facility) => (

                <label
                  key={facility}
                  className={`flex cursor-pointer items-center gap-3 rounded-xl border p-4 ${
                    selectedFacilities.includes(facility)
                      ? "border-blue-300 bg-blue-50"
                      : "border-slate-200"
                  }`}
                >

                  <input
                    type="checkbox"
                    checked={
                      selectedFacilities.includes(facility)
                    }
                    onChange={() =>
                      toggleFacility(facility)
                    }
                    className="h-5 w-5 accent-blue-600"
                  />

                  <span className="text-sm font-medium text-slate-700">

                    {facility}

                  </span>

                </label>

              ))}

            </div>

            <div className="mt-6 space-y-5">

              <TextArea
                label="Accessibility Facilities"
                name="accessibility_facilities"
                value={form.accessibility_facilities}
                onChange={handleChange}
                placeholder="List the available workplace facilities."
              />

              <TextArea
                label="Additional Accommodations"
                name="accommodations"
                value={form.accommodations}
                onChange={handleChange}
                placeholder="Describe available assistive tools, interview accommodations and individualized support."
              />

            </div>

          </FormSection>


          {/* Application Deadline */}

          <FormSection
            title="Application Deadline"
            description="Specify the last date for submitting applications."
            icon={CalendarDays}
            color="bg-indigo-100 text-indigo-700"
          >

            <Field
              label="Application Deadline"
              name="application_deadline"
              type="date"
              value={form.application_deadline}
              onChange={handleChange}
              min={minDate}
            />

          </FormSection>


          {/* Approval Information */}

          <section className="flex items-start gap-4 rounded-2xl border border-amber-200 bg-amber-50 p-5">

            <Clock
              size={25}
              className="shrink-0 text-amber-700"
            />

            <div>

              <h2 className="font-bold text-amber-900">

                Administrator Approval Required

              </h2>

              <p className="mt-2 text-sm leading-relaxed text-amber-800">

                Your job posting will be submitted for
                administrator review. Once approved,
                it can become visible to job seekers.

              </p>

            </div>

          </section>

        </fieldset>


        {/* Form Buttons */}

        <div className="flex flex-wrap justify-end gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">

          <button
            type="button"
            disabled={submitting}
            onClick={() => {

              if (window.confirm(
                "Clear all entered job information?"
              )) {

                resetForm();

              }

            }}
            className="flex items-center gap-2 rounded-xl border border-slate-300 px-6 py-3 font-semibold text-slate-700 disabled:opacity-50"
          >

            <RotateCcw size={18} />

            Reset Form

          </button>

          <button
            type="submit"
            disabled={submitting}
            className="flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
          >

            {submitting ? (

              <LoaderCircle
                size={19}
                className="animate-spin"
              />

            ) : (

              <Send size={19} />

            )}

            {submitting
              ? "Submitting..."
              : "Submit Job for Approval"}

          </button>

        </div>

      </form>

    </div>

  );

}

export default PostJob;