import { useEffect, useState } from "react";

import {
  Link,
  useNavigate
} from "react-router-dom";

import {
  Briefcase,
  CheckCircle,
  Clock,
  XCircle,
  Search,
  PlusCircle,
  Eye,
  Pencil,
  RefreshCw,
  MapPin,
  Users,
  CalendarDays,
  X,
  Save,
  LoaderCircle,
  Lock,
  Unlock
} from "lucide-react";

import api from "../../services/api";


const statusColors = {

  approved: "bg-green-100 text-green-700",

  pending: "bg-amber-100 text-amber-700",

  rejected: "bg-red-100 text-red-700"

};


const emptyStats = {

  total: 0,
  approved: 0,
  pending: 0,
  rejected: 0,
  active: 0,
  closed: 0

};


const editFields = [

  {
    name: "title",
    label: "Job Title",
    required: true,
    maxLength: 150
  },

  {
    name: "location",
    label: "Location",
    required: true,
    maxLength: 150
  },

  {
    name: "job_type",
    label: "Job Type",
    required: true,
    options: [
      "Full-time",
      "Part-time",
      "Internship",
      "Contract",
      "Freelance"
    ]
  },

  {
    name: "work_mode",
    label: "Work Mode",
    required: true,
    options: [
      "Remote",
      "Hybrid",
      "On-site"
    ]
  },

  {
    name: "salary",
    label: "Salary Range",
    maxLength: 100
  },

  {
    name: "vacancies",
    label: "Vacancies",
    type: "number",
    required: true
  },

  {
    name: "qualification",
    label: "Qualification",
    maxLength: 200
  },

  {
    name: "experience",
    label: "Experience",
    maxLength: 100
  },

  {
    name: "application_deadline",
    label: "Application Deadline",
    type: "date"
  },

  {
    name: "description",
    label: "Job Description",
    textarea: true,
    required: true,
    maxLength: 10000
  },

  {
    name: "required_skills",
    label: "Required Skills",
    textarea: true,
    required: true,
    maxLength: 5000
  },

  {
    name: "accessibility_facilities",
    label: "Accessibility Facilities",
    textarea: true,
    maxLength: 5000
  },

  {
    name: "accommodations",
    label: "Additional Accommodations",
    textarea: true,
    maxLength: 5000
  }

];


function StatCard({
  title,
  value,
  icon: Icon,
  color
}) {

  return (

    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">

      <div className="flex items-center justify-between">

        <p className="text-sm font-medium text-slate-500">

          {title}

        </p>

        <div className={`rounded-xl p-3 ${color}`}>

          <Icon size={23} />

        </div>

      </div>

      <h2 className="mt-3 text-3xl font-bold text-slate-900">

        {value}

      </h2>

    </div>

  );

}


function StatusBadge({ status }) {

  return (

    <span className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${
      statusColors[status] ||
      "bg-slate-100 text-slate-700"
    }`}>

      {status}

    </span>

  );

}


function EmployerManageJobs() {

  const navigate = useNavigate();

  const [jobs, setJobs] = useState([]);

  const [stats, setStats] = useState(emptyStats);

  const [search, setSearch] = useState("");

  const [status, setStatus] = useState("all");

  const [listing, setListing] = useState("all");

  const [loading, setLoading] = useState(true);

  const [saving, setSaving] = useState(false);

  const [busyJob, setBusyJob] = useState(null);

  const [error, setError] = useState("");

  const [success, setSuccess] = useState("");

  const [refresh, setRefresh] = useState(0);

  const [selectedJob, setSelectedJob] = useState(null);

  const [editing, setEditing] = useState(false);

  const [form, setForm] = useState({});


  const handleError = (err, message) => {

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
      err.response?.data?.message || message
    );

  };


  useEffect(() => {

    const controller = new AbortController();

    setLoading(true);

    const timer = setTimeout(async () => {

      try {

        setError("");

        const response = await api.get(
          "/employer/jobs",
          {
            params: {
              search,
              status,
              listing
            },
            signal: controller.signal
          }
        );

        if (controller.signal.aborted) return;

        setJobs(response.data.jobs);

        setStats({

          total: response.data.total,

          approved: response.data.approved,

          pending: response.data.pending,

          rejected: response.data.rejected,

          active: response.data.active,

          closed: response.data.closed

        });

      } catch (err) {

        if (controller.signal.aborted) return;

        handleError(
          err,
          "Unable to load job postings."
        );

      } finally {

        if (!controller.signal.aborted) {

          setLoading(false);

        }

      }

    }, 300);

    return () => {

      clearTimeout(timer);

      controller.abort();

    };

  }, [search, status, listing, refresh, navigate]);


  const viewJob = async (jobId) => {

    setError("");

    setSuccess("");

    setBusyJob(jobId);

    try {

      const response = await api.get(
        `/employer/jobs/${jobId}`
      );

      setSelectedJob(response.data.job);

      setEditing(false);

    } catch (err) {

      handleError(
        err,
        "Unable to load job details."
      );

    } finally {

      setBusyJob(null);

    }

  };


  const startEditing = (job) => {

    const values = {};

    editFields.forEach((field) => {

      values[field.name] =
        job[field.name] ?? "";

    });

    setSelectedJob(job);

    setForm(values);

    setEditing(true);

    setError("");

    setSuccess("");

  };


  const handleChange = (event) => {

    const { name, value } = event.target;

    setForm((previous) => ({

      ...previous,

      [name]: value

    }));

  };


  const closeDetails = () => {

    if (saving) return;

    setSelectedJob(null);

    setEditing(false);

  };


  const saveJob = async (event) => {

    event.preventDefault();

    if (saving) return;

    if (!window.confirm(
      "Save changes and submit this job for administrator approval?"
    )) return;

    setSaving(true);

    setError("");

    setSuccess("");

    try {

      const response = await api.put(
        `/employer/jobs/${selectedJob.id}`,
        {

          ...form,

          vacancies: Number(form.vacancies)

        }
      );

      setSelectedJob(response.data.job);

      setEditing(false);

      setSuccess(response.data.message);

      setRefresh((previous) => previous + 1);

    } catch (err) {

      handleError(
        err,
        "Unable to update job."
      );

    } finally {

      setSaving(false);

    }

  };


  const toggleListing = async (job) => {

    const action = job.is_active
      ? "close"
      : "reopen";

    if (!window.confirm(
      `Are you sure you want to ${action} this job?`
    )) return;

    setBusyJob(job.id);

    setError("");

    setSuccess("");

    try {

      const response = await api.patch(
        `/employer/jobs/${job.id}/listing`,
        {
          is_active: !job.is_active
        }
      );

      setSuccess(response.data.message);

      if (selectedJob?.id === job.id) {

        setSelectedJob(response.data.job);

      }

      setRefresh((previous) => previous + 1);

    } catch (err) {

      handleError(
        err,
        "Unable to update listing status."
      );

    } finally {

      setBusyJob(null);

    }

  };


  const today = new Date();

  const minDate = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0")
  ].join("-");


  return (

    <div className="space-y-7">

      {/* Page Heading */}

      <div className="flex flex-wrap items-center justify-between gap-4">

        <div>

          <h1 className="text-3xl font-extrabold text-slate-900">

            Manage Job Postings

          </h1>

          <p className="mt-2 text-slate-500">

            Manage your employment opportunities
            and track their approval status.

          </p>

        </div>

        <Link
          to="/employer/post-job"
          className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700"
        >

          <PlusCircle size={19} />

          Post New Job

        </Link>

      </div>


      {/* Statistics */}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

        <StatCard
          title="Total Jobs"
          value={stats.total}
          icon={Briefcase}
          color="bg-blue-100 text-blue-700"
        />

        <StatCard
          title="Approved Jobs"
          value={stats.approved}
          icon={CheckCircle}
          color="bg-green-100 text-green-700"
        />

        <StatCard
          title="Pending Approval"
          value={stats.pending}
          icon={Clock}
          color="bg-amber-100 text-amber-700"
        />

        <StatCard
          title="Rejected Jobs"
          value={stats.rejected}
          icon={XCircle}
          color="bg-red-100 text-red-700"
        />

      </div>


      <div className="grid gap-4 sm:grid-cols-2">

        <StatCard
          title="Active Approved Jobs"
          value={stats.active}
          icon={Unlock}
          color="bg-emerald-100 text-emerald-700"
        />

        <StatCard
          title="Closed Jobs"
          value={stats.closed}
          icon={Lock}
          color="bg-slate-100 text-slate-700"
        />

      </div>


      {/* Notifications */}

      {success && (

        <div
          role="status"
          className="rounded-xl bg-green-100 p-4 text-green-800"
        >

          {success}

        </div>

      )}


      {error && (

        <div
          role="alert"
          className="rounded-xl bg-red-100 p-4 text-red-800"
        >

          {error}

        </div>

      )}


      {/* Search and Filters */}

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">

        <div className="grid gap-4 lg:grid-cols-4">

          <div className="relative lg:col-span-2">

            <Search
              size={19}
              className="absolute left-3 top-3.5 text-slate-400"
            />

            <input
              type="search"
              aria-label="Search jobs"
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
              placeholder="Search title, skills or location..."
              className="w-full rounded-xl border border-slate-300 py-3 pl-10 pr-4"
            />

          </div>


          <select
            aria-label="Approval status"
            value={status}
            onChange={(event) =>
              setStatus(event.target.value)
            }
            className="rounded-xl border border-slate-300 px-4 py-3"
          >

            <option value="all">All Statuses</option>

            <option value="approved">Approved</option>

            <option value="pending">Pending</option>

            <option value="rejected">Rejected</option>

          </select>


          <select
            aria-label="Listing status"
            value={listing}
            onChange={(event) =>
              setListing(event.target.value)
            }
            className="rounded-xl border border-slate-300 px-4 py-3"
          >

            <option value="all">All Listings</option>

            <option value="open">Open</option>

            <option value="closed">Closed</option>

          </select>

        </div>


        <div className="mt-4 flex items-center justify-between">

          <p className="text-sm text-slate-500">

            Showing {jobs.length} job postings

          </p>

          <button
            onClick={() =>
              setRefresh((previous) => previous + 1)
            }
            className="flex items-center gap-2 text-sm font-semibold text-blue-700"
          >

            <RefreshCw size={17} />

            Refresh

          </button>

        </div>

      </section>


      {/* Job List */}

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

        {loading ? (

          <div className="flex justify-center gap-3 p-12 text-slate-500">

            <LoaderCircle className="animate-spin" />

            Loading jobs...

          </div>

        ) : jobs.length === 0 ? (

          <div className="p-12 text-center">

            <Briefcase
              size={48}
              className="mx-auto text-slate-300"
            />

            <h2 className="mt-4 text-xl font-bold">

              No Job Postings Found

            </h2>

            <p className="mt-2 text-slate-500">

              Create a new job or change your filters.

            </p>

          </div>

        ) : (

          <div className="overflow-x-auto">

            <table className="w-full min-w-[850px] text-left">

              <thead className="bg-slate-50 text-sm text-slate-600">

                <tr>

                  <th className="p-4">Job Details</th>

                  <th className="p-4">Vacancies</th>

                  <th className="p-4">Approval</th>

                  <th className="p-4">Listing</th>

                  <th className="p-4">Actions</th>

                </tr>

              </thead>


              <tbody className="divide-y divide-slate-100">

                {jobs.map((job) => (

                  <tr
                    key={job.id}
                    className="hover:bg-slate-50"
                  >

                    <td className="p-4">

                      <p className="font-bold text-slate-900">

                        {job.title}

                      </p>

                      <p className="mt-1 text-sm text-slate-500">

                        {job.location} · {job.work_mode}

                      </p>

                      <p className="mt-1 text-xs text-slate-500">

                        {job.job_type}

                      </p>

                    </td>


                    <td className="p-4">

                      {job.vacancies}

                    </td>


                    <td className="p-4">

                      <StatusBadge status={job.status} />

                    </td>


                    <td className="p-4">

                      <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        job.is_active
                          ? "bg-blue-100 text-blue-700"
                          : "bg-slate-100 text-slate-700"
                      }`}>

                        {job.is_active ? "Open" : "Closed"}

                      </span>

                    </td>


                    <td className="p-4">

                      <div className="flex flex-wrap gap-2">

                        <button
                          aria-label={`View ${job.title}`}
                          disabled={busyJob !== null || saving}
                          onClick={() => viewJob(job.id)}
                          className="rounded-lg bg-blue-50 p-2 text-blue-700 disabled:opacity-50"
                        >

                          <Eye size={19} />

                        </button>


                        <button
                          aria-label={`Edit ${job.title}`}
                          disabled={busyJob !== null || saving}
                          onClick={() => startEditing(job)}
                          className="rounded-lg bg-purple-50 p-2 text-purple-700 disabled:opacity-50"
                        >

                          <Pencil size={19} />

                        </button>


                        <button
                          disabled={
                            busyJob !== null ||
                            saving ||
                            (
                              !job.is_active &&
                              job.status !== "approved"
                            )
                          }
                          onClick={() => toggleListing(job)}
                          className={`rounded-lg px-3 py-2 text-xs font-semibold disabled:opacity-50 ${
                            job.is_active
                              ? "bg-red-50 text-red-700"
                              : "bg-green-50 text-green-700"
                          }`}
                        >

                          {job.is_active
                            ? "Close Job"
                            : "Reopen"}

                        </button>

                      </div>

                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

          </div>

        )}

      </section>


      {/* Job Details and Editing */}

      {selectedJob && (

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

          <div className="mb-6 flex items-center justify-between">

            <h2 className="text-2xl font-bold text-slate-900">

              {editing
                ? "Edit Job Posting"
                : "Job Details"}

            </h2>

            <button
              aria-label="Close job details"
              disabled={saving}
              onClick={closeDetails}
              className="rounded-lg bg-slate-100 p-2"
            >

              <X size={22} />

            </button>

          </div>


          <div className="mb-6 flex flex-wrap items-center gap-3">

            <h3 className="text-xl font-bold">

              {selectedJob.title}

            </h3>

            <StatusBadge
              status={selectedJob.status}
            />

          </div>


          {selectedJob.status === "rejected" && (

            <div className="mb-6 rounded-xl bg-red-50 p-4 text-red-800">

              <p className="font-bold">

                Rejection Reason

              </p>

              <p className="mt-2">

                {selectedJob.rejection_reason ||
                  "No rejection reason provided."}

              </p>

            </div>

          )}


          {editing ? (

            <form
              onSubmit={saveJob}
              className="space-y-6"
            >

              <div className="rounded-xl bg-amber-50 p-4 text-sm text-amber-800">

                Saving changes will submit this job
                for administrator approval again.
                Existing applications will be preserved.

              </div>


              <fieldset
                disabled={saving}
                className="grid gap-5 md:grid-cols-2"
              >

                {editFields.map((field) => (

                  <div
                    key={field.name}
                    className={
                      field.textarea
                        ? "md:col-span-2"
                        : ""
                    }
                  >

                    <label
                      htmlFor={`edit-${field.name}`}
                      className="mb-2 block text-sm font-semibold text-slate-700"
                    >

                      {field.label}

                      {field.required && (

                        <span className="ml-1 text-red-600">

                          *

                        </span>

                      )}

                    </label>


                    {field.textarea ? (

                      <textarea
                        id={`edit-${field.name}`}
                        name={field.name}
                        value={form[field.name]}
                        onChange={handleChange}
                        required={field.required}
                        maxLength={field.maxLength}
                        rows={4}
                        className="w-full rounded-xl border border-slate-300 p-3"
                      />

                    ) : field.options ? (

                      <select
                        id={`edit-${field.name}`}
                        name={field.name}
                        value={form[field.name]}
                        onChange={handleChange}
                        required={field.required}
                        className="w-full rounded-xl border border-slate-300 p-3"
                      >

                        <option value="">

                          Select {field.label}

                        </option>

                        {field.options.map((option) => (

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
                        id={`edit-${field.name}`}
                        name={field.name}
                        type={field.type || "text"}
                        value={form[field.name]}
                        onChange={handleChange}
                        required={field.required}
                        maxLength={field.maxLength}
                        min={
                          field.type === "number"
                            ? 1
                            : field.type === "date"
                              ? minDate
                              : undefined
                        }
                        max={
                          field.type === "number"
                            ? 10000
                            : undefined
                        }
                        className="w-full rounded-xl border border-slate-300 p-3"
                      />

                    )}

                  </div>

                ))}

              </fieldset>


              <div className="flex flex-wrap justify-end gap-3">

                <button
                  type="button"
                  disabled={saving}
                  onClick={() => setEditing(false)}
                  className="rounded-xl border border-slate-300 px-5 py-3 font-semibold"
                >

                  Cancel

                </button>


                <button
                  type="submit"
                  disabled={saving}
                  className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white disabled:opacity-50"
                >

                  {saving ? (

                    <LoaderCircle
                      size={19}
                      className="animate-spin"
                    />

                  ) : (

                    <Save size={19} />

                  )}

                  {saving
                    ? "Saving..."
                    : "Save and Submit for Approval"}

                </button>

              </div>

            </form>

          ) : (

            <>

              <div className="grid gap-5 md:grid-cols-2">

                {editFields.map((field) => (

                  <div
                    key={field.name}
                    className={`rounded-xl bg-slate-50 p-4 ${
                      field.textarea
                        ? "md:col-span-2"
                        : ""
                    }`}
                  >

                    <p className="text-sm font-semibold text-slate-500">

                      {field.label}

                    </p>

                    <p className="mt-2 whitespace-pre-wrap break-words text-slate-900">

                      {selectedJob[field.name] ??
                        "Not specified"}

                      {selectedJob[field.name] === "" &&
                        "Not specified"}

                    </p>

                  </div>

                ))}

              </div>


              <div className="mt-6 flex justify-end">

                <button
                  onClick={() =>
                    startEditing(selectedJob)
                  }
                  className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white"
                >

                  <Pencil size={18} />

                  Edit Job

                </button>

              </div>

            </>

          )}

        </section>

      )}

    </div>

  );

}

export default EmployerManageJobs;