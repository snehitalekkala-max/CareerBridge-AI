import { useState, useEffect } from "react";

import {
  FileText,
  Clock,
  Users,
  CheckCircle,
  XCircle,
  Search,
  Eye,
  X,
  RefreshCw,
  LoaderCircle,
  Pencil
} from "lucide-react";

import api from "../../services/api";
import StatCard from "../../components/admin/StatCard";


function Applications() {

  const [applications, setApplications] = useState([]);

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");

  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [refresh, setRefresh] = useState(0);

  const [selectedApplication, setSelectedApplication] =
    useState(null);

  const [editingApplication, setEditingApplication] =
    useState(null);

  const [newStatus, setNewStatus] = useState("pending");
  const [remarks, setRemarks] = useState("");

  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    shortlisted: 0,
    selected: 0,
    rejected: 0
  });


  // Fetch applications

  useEffect(() => {

    const controller = new AbortController();

    const fetchApplications = async () => {

      setLoading(true);
      setError("");

      try {

        const response = await api.get(
          "/admin/applications",
          {
            params: { search, status },
            signal: controller.signal
          }
        );

        setApplications(response.data.applications);

        setStats({
          total: response.data.total,
          pending: response.data.pending,
          shortlisted: response.data.shortlisted,
          selected: response.data.selected,
          rejected: response.data.rejected
        });

      } catch (err) {

        if (!controller.signal.aborted) {

          setError(
            err.response?.data?.message ||
            "Unable to load applications."
          );

        }

      } finally {

        if (!controller.signal.aborted) {
          setLoading(false);
        }

      }

    };

    const timer = setTimeout(fetchApplications, 300);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };

  }, [search, status, refresh]);


  // View application details

  const viewApplication = async (id) => {

    setError("");

    try {

      const response = await api.get(
        `/admin/applications/${id}`
      );

      setSelectedApplication(
        response.data.application
      );

    } catch (err) {

      setError(
        err.response?.data?.message ||
        "Unable to load application details."
      );

    }

  };


  // Open status update form

  const openUpdateForm = (application) => {

    setEditingApplication(application);
    setNewStatus(application.status);
    setRemarks(application.remarks || "");
    setError("");
    setMessage("");

  };


  // Update application status

  const updateApplication = async (e) => {

    e.preventDefault();

    if (!editingApplication) return;

    if (
      newStatus === "rejected" &&
      !remarks.trim()
    ) {

      setError("Rejection reason is required.");
      return;

    }

    if (!window.confirm(
      `Update application status to ${newStatus}?`
    )) {
      return;
    }

    setUpdating(true);
    setError("");
    setMessage("");

    try {

      const response = await api.patch(
        `/admin/applications/${editingApplication.id}/status`,
        {
          status: newStatus,
          remarks: remarks.trim()
        }
      );

      setMessage(response.data.message);

      setSelectedApplication((previous) =>
        previous?.id === response.data.application.id
          ? response.data.application
          : previous
      );

      setEditingApplication(null);
      setRemarks("");

      setRefresh((previous) => previous + 1);

    } catch (err) {

      setError(
        err.response?.data?.message ||
        "Unable to update application."
      );

    } finally {

      setUpdating(false);

    }

  };


  const statusStyles = {

    pending: "bg-amber-100 text-amber-800",

    shortlisted: "bg-blue-100 text-blue-800",

    selected: "bg-green-100 text-green-800",

    rejected: "bg-red-100 text-red-800"

  };


  const formatDate = (date) => {

    return date
      ? new Date(date).toLocaleDateString("en-IN")
      : "Not available";

  };


  return (

    <div className="space-y-7">

      {/* Page Header */}

      <div className="flex flex-wrap items-center justify-between gap-4">

        <div>

          <h1 className="text-3xl font-extrabold text-slate-900">
            Manage Applications
          </h1>

          <p className="mt-2 text-slate-500">
            Monitor job applications and recruitment progress.
          </p>

        </div>

        <button
          onClick={() => setRefresh((prev) => prev + 1)}
          className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 font-medium text-slate-700 hover:bg-slate-50"
        >

          <RefreshCw size={18} />
          Refresh

        </button>

      </div>


      {/* Statistics */}

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">

        <StatCard
          title="Total Applications"
          value={stats.total}
          icon={FileText}
          color="bg-indigo-100 text-indigo-700"
          description="All applications"
        />

        <StatCard
          title="Pending"
          value={stats.pending}
          icon={Clock}
          color="bg-amber-100 text-amber-700"
          description="Awaiting review"
        />

        <StatCard
          title="Shortlisted"
          value={stats.shortlisted}
          icon={Users}
          color="bg-blue-100 text-blue-700"
          description="Shortlisted candidates"
        />

        <StatCard
          title="Selected"
          value={stats.selected}
          icon={CheckCircle}
          color="bg-green-100 text-green-700"
          description="Selected candidates"
        />

        <StatCard
          title="Rejected"
          value={stats.rejected}
          icon={XCircle}
          color="bg-red-100 text-red-700"
          description="Rejected applications"
        />

      </div>


      {/* Notifications */}

      {error && (

        <div
          role="alert"
          className="rounded-xl bg-red-100 p-4 text-red-800"
        >
          {error}
        </div>

      )}

      {message && (

        <div
          role="status"
          className="rounded-xl bg-green-100 p-4 text-green-800"
        >
          {message}
        </div>

      )}


      {/* Applications Table */}

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

        <h2 className="text-xl font-bold text-slate-900">
          Job Applications
        </h2>

        <div className="my-6 flex flex-col gap-4 md:flex-row">

          <div className="flex flex-1 items-center gap-3 rounded-xl border border-slate-300 px-4">

            <Search
              size={20}
              className="text-slate-400"
            />

            <input
              type="search"
              aria-label="Search applications"
              placeholder="Search candidate, job or company..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-transparent py-3 outline-none"
            />

          </div>

          <select
            aria-label="Filter application status"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="rounded-xl border border-slate-300 bg-white px-5 py-3"
          >

            <option value="all">
              All Applications
            </option>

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


        {loading ? (

          <div
            role="status"
            className="flex flex-col items-center py-16"
          >

            <LoaderCircle
              size={35}
              className="animate-spin text-blue-600"
            />

            <p className="mt-3 text-slate-500">
              Loading applications...
            </p>

          </div>

        ) : applications.length === 0 ? (

          <div className="py-16 text-center">

            <FileText
              size={45}
              className="mx-auto text-slate-300"
            />

            <p className="mt-4 font-semibold text-slate-600">
              No applications found
            </p>

          </div>

        ) : (

          <div className="overflow-x-auto">

            <table className="w-full whitespace-nowrap text-left text-sm">

              <thead className="bg-slate-100 text-slate-600">

                <tr>

                  <th className="p-4">Candidate</th>
                  <th className="p-4">Job Title</th>
                  <th className="p-4">Company</th>
                  <th className="p-4">Applied Date</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Actions</th>

                </tr>

              </thead>

              <tbody>

                {applications.map((application) => (

                  <tr
                    key={application.id}
                    className="border-b border-slate-100 hover:bg-slate-50"
                  >

                    <td className="p-4">

                      <div className="flex items-center gap-3">

                        <div className="flex h-11 w-11 items-center justify-center rounded-full bg-blue-100 font-bold text-blue-700">

                          {application.candidate_name
                            ?.charAt(0)
                            .toUpperCase() || "U"}

                        </div>

                        <div>

                          <p className="font-semibold text-slate-900">

                            {application.candidate_name}

                          </p>

                          <p className="text-xs text-slate-500">

                            {application.candidate_email}

                          </p>

                        </div>

                      </div>

                    </td>

                    <td className="p-4 text-slate-700">

                      {application.job_title}

                    </td>

                    <td className="p-4 text-slate-700">

                      {application.company_name}

                    </td>

                    <td className="p-4 text-slate-600">

                      {formatDate(application.applied_at)}

                    </td>

                    <td className="p-4">

                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                          statusStyles[application.status]
                        }`}
                      >

                        {application.status}

                      </span>

                    </td>

                    <td className="p-4">

                      <div className="flex items-center gap-2">

                        <button
                          onClick={() =>
                            viewApplication(application.id)
                          }
                          aria-label={`View application of ${application.candidate_name}`}
                          title="View application"
                          className="rounded-lg bg-blue-50 p-2 text-blue-700 hover:bg-blue-100"
                        >

                          <Eye size={18} />

                        </button>

                        <button
                          disabled={updating}
                          onClick={() =>
                            openUpdateForm(application)
                          }
                          className="flex items-center gap-2 rounded-lg bg-indigo-50 px-3 py-2 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 disabled:opacity-50"
                        >

                          <Pencil size={15} />
                          Update Status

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


      {/* Update Application Form */}

      {editingApplication && (

        <section className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">

          <div className="flex items-center justify-between">

            <h2 className="text-xl font-bold text-slate-900">
              Update Application Status
            </h2>

            <button
              aria-label="Close update form"
              disabled={updating}
              onClick={() => setEditingApplication(null)}
              className="rounded-lg p-2 hover:bg-slate-100"
            >

              <X size={22} />

            </button>

          </div>

          <div className="mt-5 rounded-xl bg-slate-50 p-4">

            <p className="font-bold">

              {editingApplication.candidate_name}

            </p>

            <p className="mt-1 text-sm text-slate-600">

              {editingApplication.job_title}
              {" — "}
              {editingApplication.company_name}

            </p>

          </div>

          <form
            onSubmit={updateApplication}
            className="mt-6 space-y-5"
          >

            <div>

              <label
                htmlFor="application-status"
                className="mb-2 block font-semibold"
              >

                Application Status

              </label>

              <select
                id="application-status"
                value={newStatus}
                onChange={(e) =>
                  setNewStatus(e.target.value)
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
                htmlFor="application-remarks"
                className="mb-2 block font-semibold"
              >

                {newStatus === "rejected"
                  ? "Rejection Reason"
                  : "Remarks (Optional)"}

              </label>

              <textarea
                id="application-remarks"
                rows={4}
                maxLength={1000}
                required={newStatus === "rejected"}
                value={remarks}
                onChange={(e) =>
                  setRemarks(e.target.value)
                }
                placeholder="Enter remarks..."
                className="w-full rounded-xl border border-slate-300 p-4"
              />

            </div>

            <div className="flex flex-wrap gap-3">

              <button
                type="submit"
                disabled={
                  updating ||
                  (
                    newStatus === "rejected" &&
                    !remarks.trim()
                  )
                }
                className="rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
              >

                {updating
                  ? "Updating..."
                  : "Save Changes"}

              </button>

              <button
                type="button"
                disabled={updating}
                onClick={() =>
                  setEditingApplication(null)
                }
                className="rounded-xl bg-slate-100 px-6 py-3 font-semibold text-slate-700"
              >

                Cancel

              </button>

            </div>

          </form>

        </section>

      )}


      {/* Application Details */}

      {selectedApplication && (

        <section className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">

          <div className="flex items-center justify-between">

            <h2 className="text-2xl font-bold text-slate-900">

              Application Details

            </h2>

            <button
              aria-label="Close application details"
              onClick={() => setSelectedApplication(null)}
              className="rounded-lg p-2 hover:bg-slate-100"
            >

              <X size={23} />

            </button>

          </div>


          {/* Candidate Information */}

          <h3 className="mb-4 mt-7 text-lg font-bold text-blue-700">

            Candidate Information

          </h3>

          <div className="grid gap-4 sm:grid-cols-2">

            {[
              ["Candidate Name", selectedApplication.candidate_name],
              ["Email", selectedApplication.candidate_email],
              ["Education", selectedApplication.candidate_education],
              ["Experience", selectedApplication.candidate_experience],
              ["Skills", selectedApplication.candidate_skills]
            ].map(([label, value]) => (

              <div
                key={label}
                className="rounded-xl bg-slate-50 p-4"
              >

                <p className="text-sm text-slate-500">

                  {label}

                </p>

                <p className="mt-2 break-words font-semibold">

                  {value || "Not provided"}

                </p>

              </div>

            ))}

          </div>


          {/* Job Information */}

          <h3 className="mb-4 mt-7 text-lg font-bold text-blue-700">

            Job Information

          </h3>

          <div className="grid gap-4 sm:grid-cols-2">

            {[
              ["Job Title", selectedApplication.job_title],
              ["Company", selectedApplication.company_name],
              ["Location", selectedApplication.location],
              ["Work Mode", selectedApplication.work_mode],
              ["Required Skills", selectedApplication.required_skills],
              ["Applied Date", formatDate(selectedApplication.applied_at)],
              ["Application Status", selectedApplication.status],
              ["Last Updated", formatDate(selectedApplication.updated_at)]
            ].map(([label, value]) => (

              <div
                key={label}
                className="rounded-xl bg-slate-50 p-4"
              >

                <p className="text-sm text-slate-500">

                  {label}

                </p>

                <p className="mt-2 font-semibold">

                  {value || "Not provided"}

                </p>

              </div>

            ))}

          </div>


          {/* Cover Letter */}

          <div className="mt-5 rounded-xl bg-blue-50 p-5">

            <h3 className="font-bold text-blue-900">

              Cover Letter

            </h3>

            <p className="mt-2 whitespace-pre-wrap text-slate-700">

              {selectedApplication.cover_letter ||
                "No cover letter provided."}

            </p>

          </div>


          {/* Remarks */}

          <div className="mt-5 rounded-xl bg-slate-50 p-5">

            <h3 className="font-bold text-slate-900">

              Application Remarks

            </h3>

            <p className="mt-2 text-slate-700">

              {selectedApplication.remarks ||
                "No remarks available."}

            </p>

          </div>

        </section>

      )}

    </div>

  );

}

export default Applications;