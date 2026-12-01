import { useState, useEffect } from "react";

import { useNavigate } from "react-router-dom";

import {
  Users,
  Clock,
  UserCheck,
  UserX,
  CheckCircle,
  Search,
  Eye,
  Pencil,
  RefreshCw,
  LoaderCircle,
  X,
  Save,
  Mail,
  GraduationCap,
  Briefcase,
  Brain
} from "lucide-react";

import api from "../../services/api";


const statusColors = {

  pending: "bg-amber-100 text-amber-700",

  shortlisted: "bg-blue-100 text-blue-700",

  selected: "bg-green-100 text-green-700",

  rejected: "bg-red-100 text-red-700"

};


const initialStats = {

  total: 0,

  pending: 0,

  shortlisted: 0,

  selected: 0,

  rejected: 0

};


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


function StatCard({
  title,
  value,
  icon: Icon,
  color
}) {

  return (

    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">

      <div className="flex items-center justify-between gap-2">

        <p className="text-sm font-medium text-slate-500">

          {title}

        </p>

        <div className={`rounded-xl p-3 ${color}`}>

          <Icon size={22} />

        </div>

      </div>

      <h2 className="mt-4 text-3xl font-bold text-slate-900">

        {value}

      </h2>

    </div>

  );

}


function DetailCard({
  title,
  value,
  icon: Icon
}) {

  return (

    <div className="rounded-xl bg-slate-50 p-4">

      <div className="flex items-center gap-2 text-sm font-semibold text-slate-500">

        {Icon && <Icon size={17} />}

        {title}

      </div>

      <p className="mt-3 whitespace-pre-wrap break-words text-slate-900">

        {value || "Not specified"}

      </p>

    </div>

  );

}


function EmployerApplicants() {

  const navigate = useNavigate();

  const [applications, setApplications] = useState([]);

  const [stats, setStats] = useState(initialStats);

  const [search, setSearch] = useState("");

  const [status, setStatus] = useState("all");

  const [loading, setLoading] = useState(true);

  const [saving, setSaving] = useState(false);

  const [busy, setBusy] = useState(false);

  const [error, setError] = useState("");

  const [success, setSuccess] = useState("");

  const [refresh, setRefresh] = useState(0);

  const [selectedApplication, setSelectedApplication] =
    useState(null);

  const [editing, setEditing] = useState(false);

  const [newStatus, setNewStatus] = useState("pending");

  const [remarks, setRemarks] = useState("");


  const handleError = (err, fallback) => {

    if ([401, 403, 422].includes(err.response?.status)) {

      sessionStorage.removeItem("employerToken");

      sessionStorage.removeItem("employerData");

      navigate("/login/employer", {
        replace: true
      });

      return;

    }

    setError(
      err.response?.data?.message || fallback
    );

  };


  useEffect(() => {

    const controller = new AbortController();

    setLoading(true);

    const timer = setTimeout(async () => {

      try {

        setError("");

        const response = await api.get(
          "/employer/applications",
          {
            params: {
              search,
              status
            },
            signal: controller.signal
          }
        );

        if (controller.signal.aborted) return;

        setApplications(response.data.applications);

        setStats({

          total: response.data.total,

          pending: response.data.pending,

          shortlisted: response.data.shortlisted,

          selected: response.data.selected,

          rejected: response.data.rejected

        });

      } catch (err) {

        if (controller.signal.aborted) return;

        handleError(
          err,
          "Unable to load applications."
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

  }, [search, status, refresh, navigate]);


  const viewApplication = async (
    applicationId,
    editMode = false
  ) => {

    setBusy(true);

    setError("");

    setSuccess("");

    try {

      const response = await api.get(
        `/employer/applications/${applicationId}`
      );

      const application = response.data.application;

      setSelectedApplication(application);

      setNewStatus(application.status);

      setRemarks(application.remarks || "");

      setEditing(editMode);

    } catch (err) {

      handleError(
        err,
        "Unable to load application details."
      );

    } finally {

      setBusy(false);

    }

  };


  const updateStatus = async (event) => {

    event.preventDefault();

    if (saving) return;

    if (newStatus === "rejected" && !remarks.trim()) {

      setError("Please provide a rejection reason.");

      return;

    }

    if (!window.confirm(
      `Update application status to ${newStatus}?`
    )) return;

    setSaving(true);

    setError("");

    setSuccess("");

    try {

      const response = await api.patch(
        `/employer/applications/${selectedApplication.id}/status`,
        {
          status: newStatus,
          remarks: remarks.trim()
        }
      );

      setSelectedApplication(
        response.data.application
      );

      setSuccess(response.data.message);

      setEditing(false);

      setRefresh(previous => previous + 1);

    } catch (err) {

      handleError(
        err,
        "Unable to update application status."
      );

    } finally {

      setSaving(false);

    }

  };


  const formatDate = (value) => {

    if (!value) return "Not specified";

    return new Date(value).toLocaleDateString(
      "en-IN",
      {
        day: "numeric",
        month: "short",
        year: "numeric"
      }
    );

  };


  return (

    <div className="space-y-7">

      {/* Page heading */}

      <div className="flex flex-wrap items-center justify-between gap-4">

        <div>

          <h1 className="text-3xl font-extrabold text-slate-900">

            Manage Applicants

          </h1>

          <p className="mt-2 text-slate-500">

            Review candidate applications and manage
            your recruitment process.

          </p>

        </div>

        <button
          onClick={() =>
            setRefresh(previous => previous + 1)
          }
          className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 font-semibold text-slate-700"
        >

          <RefreshCw size={18} />

          Refresh

        </button>

      </div>


      {/* Application statistics */}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">

        <StatCard
          title="Total Applications"
          value={stats.total}
          icon={Users}
          color="bg-blue-100 text-blue-700"
        />

        <StatCard
          title="Pending"
          value={stats.pending}
          icon={Clock}
          color="bg-amber-100 text-amber-700"
        />

        <StatCard
          title="Shortlisted"
          value={stats.shortlisted}
          icon={UserCheck}
          color="bg-purple-100 text-purple-700"
        />

        <StatCard
          title="Selected"
          value={stats.selected}
          icon={CheckCircle}
          color="bg-green-100 text-green-700"
        />

        <StatCard
          title="Rejected"
          value={stats.rejected}
          icon={UserX}
          color="bg-red-100 text-red-700"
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


      {/* Search and filter */}

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">

        <div className="grid gap-4 md:grid-cols-3">

          <div className="relative md:col-span-2">

            <Search
              size={19}
              className="absolute left-3 top-3.5 text-slate-400"
            />

            <input
              type="search"
              aria-label="Search applicants"
              value={search}
              onChange={event =>
                setSearch(event.target.value)
              }
              placeholder="Search candidate, skills or job title..."
              className="w-full rounded-xl border border-slate-300 py-3 pl-10 pr-4"
            />

          </div>

          <select
            aria-label="Application status"
            value={status}
            onChange={event =>
              setStatus(event.target.value)
            }
            className="rounded-xl border border-slate-300 px-4 py-3"
          >

            <option value="all">All Statuses</option>

            <option value="pending">Pending</option>

            <option value="shortlisted">Shortlisted</option>

            <option value="selected">Selected</option>

            <option value="rejected">Rejected</option>

          </select>

        </div>

        <p className="mt-4 text-sm text-slate-500">

          Showing {applications.length} applications

        </p>

      </section>


      {/* Applicants table */}

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

        {loading ? (

          <div className="flex justify-center gap-3 p-12 text-slate-500">

            <LoaderCircle className="animate-spin" />

            Loading applications...

          </div>

        ) : applications.length === 0 ? (

          <div className="p-12 text-center">

            <Users
              size={55}
              className="mx-auto text-slate-300"
            />

            <h2 className="mt-4 text-xl font-bold text-slate-900">

              No Applications Found

            </h2>

            <p className="mt-2 text-slate-500">

              Applications will appear here when candidates
              apply to your jobs, or when matching filters
              are selected.

            </p>

          </div>

        ) : (

          <div className="overflow-x-auto">

            <table className="w-full min-w-[850px] text-left">

              <thead className="bg-slate-50 text-sm text-slate-600">

                <tr>

                  <th className="p-4">Candidate</th>

                  <th className="p-4">Applied Job</th>

                  <th className="p-4">Applied Date</th>

                  <th className="p-4">Status</th>

                  <th className="p-4">Actions</th>

                </tr>

              </thead>

              <tbody className="divide-y divide-slate-100">

                {applications.map(application => (

                  <tr
                    key={application.id}
                    className="hover:bg-slate-50"
                  >

                    <td className="p-4">

                      <div className="flex items-center gap-3">

                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-blue-100 font-bold text-blue-700">

                          {application.candidate_name
                            ?.charAt(0)
                            .toUpperCase() || "U"}

                        </div>

                        <div>

                          <p className="font-bold text-slate-900">

                            {application.candidate_name}

                          </p>

                          <p className="mt-1 text-sm text-slate-500">

                            {application.candidate_email}

                          </p>

                        </div>

                      </div>

                    </td>

                    <td className="p-4 font-medium">

                      {application.job_title}

                    </td>

                    <td className="p-4 text-sm text-slate-600">

                      {formatDate(application.applied_at)}

                    </td>

                    <td className="p-4">

                      <StatusBadge
                        status={application.status}
                      />

                    </td>

                    <td className="p-4">

                      <div className="flex gap-2">

                        <button
                          aria-label={`View ${application.candidate_name}`}
                          disabled={busy || saving}
                          onClick={() =>
                            viewApplication(application.id)
                          }
                          className="rounded-lg bg-blue-50 p-2 text-blue-700 disabled:opacity-50"
                        >

                          <Eye size={19} />

                        </button>

                        <button
                          aria-label={`Update ${application.candidate_name}`}
                          disabled={busy || saving}
                          onClick={() =>
                            viewApplication(
                              application.id,
                              true
                            )
                          }
                          className="rounded-lg bg-purple-50 p-2 text-purple-700 disabled:opacity-50"
                        >

                          <Pencil size={19} />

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


      {/* Candidate details */}

      {selectedApplication && (

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

          <div className="mb-6 flex items-center justify-between">

            <h2 className="text-2xl font-bold text-slate-900">

              Candidate Application Details

            </h2>

            <button
              aria-label="Close application details"
              disabled={saving}
              onClick={() => {

                setSelectedApplication(null);

                setEditing(false);

              }}
              className="rounded-lg bg-slate-100 p-2"
            >

              <X size={22} />

            </button>

          </div>


          {/* Candidate banner */}

          <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-gradient-to-r from-blue-700 to-indigo-600 p-6 text-white">

            <div className="flex items-center gap-4">

              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-white/20 text-3xl font-bold">

                {selectedApplication.candidate_name
                  ?.charAt(0)
                  .toUpperCase() || "U"}

              </div>

              <div>

                <h3 className="text-2xl font-bold">

                  {selectedApplication.candidate_name}

                </h3>

                <p className="mt-2 text-blue-100">

                  Applied for {selectedApplication.job_title}

                </p>

              </div>

            </div>

            <StatusBadge
              status={selectedApplication.status}
            />

          </div>


          {/* Candidate profile */}

          <div className="grid gap-4 md:grid-cols-2">

            <DetailCard
              title="Email Address"
              value={selectedApplication.candidate_email}
              icon={Mail}
            />

            <DetailCard
              title="Education"
              value={selectedApplication.candidate_education}
              icon={GraduationCap}
            />

            <DetailCard
              title="Experience"
              value={selectedApplication.candidate_experience}
              icon={Briefcase}
            />

            <DetailCard
              title="Candidate Skills"
              value={selectedApplication.candidate_skills}
              icon={Brain}
            />

            <DetailCard
              title="Applied Job"
              value={selectedApplication.job_title}
              icon={Briefcase}
            />

            <DetailCard
              title="Required Job Skills"
              value={selectedApplication.required_skills}
              icon={Brain}
            />

            <DetailCard
              title="Location"
              value={selectedApplication.location}
            />

            <DetailCard
              title="Applied Date"
              value={formatDate(
                selectedApplication.applied_at
              )}
            />

          </div>


          {/* Cover letter */}

          <div className="mt-5">

            <DetailCard
              title="Cover Letter"
              value={selectedApplication.cover_letter}
            />

          </div>


          {/* Recruitment remarks */}

          <div className="mt-5">

            <DetailCard
              title="Recruitment Remarks"
              value={selectedApplication.remarks}
            />

          </div>


          {/* Update application status */}

          {editing ? (

            <form
              onSubmit={updateStatus}
              className="mt-7 space-y-5 border-t border-slate-200 pt-6"
            >

              <h3 className="text-xl font-bold text-slate-900">

                Update Recruitment Status

              </h3>

              <div className="rounded-xl bg-blue-50 p-4 text-sm text-blue-800">

                Evaluate candidates based on relevant
                qualifications, experience and skills.
                Disability must not be used as a reason
                to reject an applicant.

              </div>

              <div>

                <label
                  htmlFor="recruitment-status"
                  className="mb-2 block font-semibold text-slate-700"
                >

                  Application Status

                </label>

                <select
                  id="recruitment-status"
                  value={newStatus}
                  disabled={saving}
                  onChange={event =>
                    setNewStatus(event.target.value)
                  }
                  className="w-full rounded-xl border border-slate-300 p-3"
                >

                  <option value="pending">

                    Pending

                  </option>

                  <option value="shortlisted">

                    Shortlisted

                  </option>

                  <option value="selected">

                    Selected

                  </option>

                  <option value="rejected">

                    Rejected

                  </option>

                </select>

              </div>

              <div>

                <label
                  htmlFor="recruitment-remarks"
                  className="mb-2 block font-semibold text-slate-700"
                >

                  Recruitment Remarks

                  {newStatus === "rejected" && (

                    <span className="ml-1 text-red-600">

                      *

                    </span>

                  )}

                </label>

                <textarea
                  id="recruitment-remarks"
                  value={remarks}
                  disabled={saving}
                  onChange={event =>
                    setRemarks(event.target.value)
                  }
                  required={newStatus === "rejected"}
                  maxLength={1000}
                  rows={4}
                  placeholder="Enter recruitment feedback or a job-related rejection reason..."
                  className="w-full rounded-xl border border-slate-300 p-3"
                />

                <p className="mt-1 text-right text-xs text-slate-500">

                  {remarks.length}/1000

                </p>

              </div>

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
                      size={18}
                      className="animate-spin"
                    />

                  ) : (

                    <Save size={18} />

                  )}

                  {saving ? "Saving..." : "Update Status"}

                </button>

              </div>

            </form>

          ) : (

            <div className="mt-6 flex justify-end">

              <button
                onClick={() => {

                  setNewStatus(
                    selectedApplication.status
                  );

                  setRemarks(
                    selectedApplication.remarks || ""
                  );

                  setEditing(true);

                }}
                className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white"
              >

                <Pencil size={18} />

                Update Application Status

              </button>

            </div>

          )}

        </section>

      )}

    </div>

  );

}

export default EmployerApplicants;