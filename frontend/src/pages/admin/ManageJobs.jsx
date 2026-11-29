import { useState, useEffect } from "react";

import {
  Briefcase,
  Clock,
  ShieldCheck,
  ShieldX,
  Search,
  Eye,
  X,
  RefreshCw,
  LoaderCircle
} from "lucide-react";

import api from "../../services/api";
import StatCard from "../../components/admin/StatCard";


function ManageJobs() {

  const [jobs, setJobs] = useState([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [refresh, setRefresh] = useState(0);
  const [updating, setUpdating] = useState(false);

  const [selectedJob, setSelectedJob] = useState(null);
  const [rejectJob, setRejectJob] = useState(null);
  const [reason, setReason] = useState("");

  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    approved: 0,
    rejected: 0,
    closed: 0
  });


  // Fetch jobs

  useEffect(() => {

    const controller = new AbortController();

    const fetchJobs = async () => {

      setLoading(true);
      setError("");

      try {

        const response = await api.get("/admin/jobs", {
          params: { search, status },
          signal: controller.signal
        });

        setJobs(response.data.jobs);

        setStats({
          total: response.data.total,
          pending: response.data.pending,
          approved: response.data.approved,
          rejected: response.data.rejected,
          closed: response.data.closed
        });

      } catch (err) {

        if (!controller.signal.aborted) {

          setError(
            err.response?.data?.message ||
            "Unable to load jobs."
          );

        }

      } finally {

        if (!controller.signal.aborted) {
          setLoading(false);
        }

      }

    };

    const timer = setTimeout(fetchJobs, 300);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };

  }, [search, status, refresh]);


  // View job details

  const viewJob = async (id) => {

    try {

      const response = await api.get(
        `/admin/jobs/${id}`
      );

      setSelectedJob(response.data.job);

    } catch (err) {

      setError(
        err.response?.data?.message ||
        "Unable to load job details."
      );

    }

  };


  // Update job after an action

  const updateSelectedJob = (job) => {

    setSelectedJob((previous) =>
      previous?.id === job.id
        ? job
        : previous
    );

    setRefresh((previous) => previous + 1);

  };


  // Approve or reject job

  const verifyJob = async (
    job,
    newStatus,
    rejectionReason = ""
  ) => {

    if (
      newStatus === "approved" &&
      !window.confirm(`Approve ${job.title}?`)
    ) {
      return;
    }

    setUpdating(true);
    setError("");
    setMessage("");

    try {

      const response = await api.patch(
        `/admin/jobs/${job.id}/verify`,
        {
          status: newStatus,
          rejection_reason: rejectionReason
        }
      );

      setMessage(response.data.message);

      updateSelectedJob(response.data.job);

      setRejectJob(null);
      setReason("");

    } catch (err) {

      setError(
        err.response?.data?.message ||
        "Unable to update job."
      );

    } finally {

      setUpdating(false);

    }

  };


  // Close or reopen job

  const updateJobStatus = async (job) => {

    const action = job.is_active
      ? "close"
      : "reopen";

    if (!window.confirm(
      `Are you sure you want to ${action} ${job.title}?`
    )) {
      return;
    }

    setUpdating(true);
    setError("");
    setMessage("");

    try {

      const response = await api.patch(
        `/admin/jobs/${job.id}/status`,
        {
          is_active: !job.is_active
        }
      );

      setMessage(response.data.message);

      updateSelectedJob(response.data.job);

    } catch (err) {

      setError(
        err.response?.data?.message ||
        "Unable to update job status."
      );

    } finally {

      setUpdating(false);

    }

  };


  const statusStyles = {
    pending: "bg-amber-100 text-amber-800",
    approved: "bg-green-100 text-green-800",
    rejected: "bg-red-100 text-red-800"
  };


  return (

    <div className="space-y-7">

      {/* Page Header */}

      <div className="flex flex-wrap items-center justify-between gap-4">

        <div>

          <h1 className="text-3xl font-extrabold text-slate-900">
            Manage Jobs
          </h1>

          <p className="mt-2 text-slate-500">
            Review and manage inclusive employment opportunities.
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

      <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">

        <StatCard
          title="Total Jobs"
          value={stats.total}
          icon={Briefcase}
          color="bg-blue-100 text-blue-700"
          description="All job postings"
        />

        <StatCard
          title="Pending Jobs"
          value={stats.pending}
          icon={Clock}
          color="bg-amber-100 text-amber-700"
          description="Awaiting approval"
        />

        <StatCard
          title="Approved Jobs"
          value={stats.approved}
          icon={ShieldCheck}
          color="bg-green-100 text-green-700"
          description="Approved postings"
        />

        <StatCard
          title="Rejected Jobs"
          value={stats.rejected}
          icon={ShieldX}
          color="bg-red-100 text-red-700"
          description="Rejected postings"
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


      {/* Job Table */}

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

        <h2 className="text-xl font-bold text-slate-900">
          Job Postings
        </h2>

        <div className="my-6 flex flex-col gap-4 md:flex-row">

          <div className="flex flex-1 items-center gap-3 rounded-xl border border-slate-300 px-4">

            <Search
              size={20}
              className="text-slate-400"
            />

            <input
              type="search"
              aria-label="Search jobs"
              placeholder="Search job, company or skills..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-transparent py-3"
            />

          </div>

          <select
            aria-label="Filter jobs"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="rounded-xl border border-slate-300 bg-white px-5 py-3"
          >

            <option value="all">All Jobs</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
            <option value="closed">Closed Jobs</option>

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
              Loading jobs...
            </p>

          </div>

        ) : jobs.length === 0 ? (

          <div className="py-16 text-center">

            <Briefcase
              size={45}
              className="mx-auto text-slate-300"
            />

            <p className="mt-4 font-semibold text-slate-600">
              No jobs found
            </p>

          </div>

        ) : (

          <div className="overflow-x-auto">

            <table className="w-full whitespace-nowrap text-left text-sm">

              <thead className="bg-slate-100 text-slate-600">

                <tr>
                  <th className="p-4">Job Title</th>
                  <th className="p-4">Location</th>
                  <th className="p-4">Job Type</th>
                  <th className="p-4">Work Mode</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Listing</th>
                  <th className="p-4">Actions</th>
                </tr>

              </thead>

              <tbody>

                {jobs.map((job) => (

                  <tr
                    key={job.id}
                    className="border-b border-slate-100 hover:bg-slate-50"
                  >

                    <td className="p-4">

                      <div className="flex items-center gap-3">

                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-100 text-blue-700">

                          <Briefcase size={22} />

                        </div>

                        <div>

                          <p className="font-semibold text-slate-900">
                            {job.title}
                          </p>

                          <p className="text-xs text-slate-500">
                            {job.company_name}
                          </p>

                        </div>

                      </div>

                    </td>

                    <td className="p-4">
                      {job.location}
                    </td>

                    <td className="p-4">
                      {job.job_type}
                    </td>

                    <td className="p-4">
                      {job.work_mode}
                    </td>

                    <td className="p-4">

                      <span className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${statusStyles[job.status]}`}>

                        {job.status}

                      </span>

                    </td>

                    <td className="p-4">

                      {job.is_active
                        ? "Not closed"
                        : "Closed"}

                    </td>

                    <td className="p-4">

                      <div className="flex items-center gap-2">

                        <button
                          onClick={() => viewJob(job.id)}
                          aria-label={`View ${job.title}`}
                          title="View job"
                          className="rounded-lg bg-blue-50 p-2 text-blue-700"
                        >

                          <Eye size={18} />

                        </button>


                        {job.status !== "approved" && (

                          <button
                            disabled={updating}
                            onClick={() => verifyJob(job, "approved")}
                            className="rounded-lg bg-green-50 px-3 py-2 text-xs font-semibold text-green-700 disabled:opacity-50"
                          >
                            Approve
                          </button>

                        )}


                        {job.status !== "rejected" && (

                          <button
                            disabled={updating}
                            onClick={() => {
                              setRejectJob(job);
                              setReason("");
                            }}
                            className="rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 disabled:opacity-50"
                          >
                            Reject
                          </button>

                        )}


                        {(job.is_active || job.status === "approved") && (

                          <button
                            disabled={updating}
                            onClick={() => updateJobStatus(job)}
                            className="rounded-lg bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-700 disabled:opacity-50"
                          >

                            {job.is_active
                              ? "Close"
                              : "Reopen"}

                          </button>

                        )}

                      </div>

                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

          </div>

        )}

      </section>


      {/* Reject Job Form */}

      {rejectJob && (

        <section className="rounded-2xl border border-red-200 bg-white p-7">

          <div className="flex items-center justify-between">

            <h2 className="text-xl font-bold">
              Reject Job Posting
            </h2>

            <button
              aria-label="Close rejection form"
              disabled={updating}
              onClick={() => setRejectJob(null)}
            >
              <X size={22} />
            </button>

          </div>

          <p className="mt-3 text-slate-600">
            Enter the reason for rejecting{" "}
            <strong>{rejectJob.title}</strong>.
          </p>

          <form
            className="mt-5"
            onSubmit={(e) => {
              e.preventDefault();

              if (reason.trim()) {
                verifyJob(
                  rejectJob,
                  "rejected",
                  reason.trim()
                );
              }
            }}
          >

            <label
              htmlFor="job-reason"
              className="mb-2 block font-semibold"
            >
              Rejection Reason
            </label>

            <textarea
              id="job-reason"
              required
              rows={4}
              maxLength={1000}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full rounded-xl border border-slate-300 p-4"
              placeholder="Enter rejection reason..."
            />

            <div className="mt-5 flex gap-3">

              <button
                type="submit"
                disabled={updating || !reason.trim()}
                className="rounded-xl bg-red-600 px-6 py-3 font-semibold text-white disabled:opacity-50"
              >
                Confirm Rejection
              </button>

              <button
                type="button"
                disabled={updating}
                onClick={() => setRejectJob(null)}
                className="rounded-xl bg-slate-100 px-6 py-3"
              >
                Cancel
              </button>

            </div>

          </form>

        </section>

      )}


      {/* Job Details */}

      {selectedJob && (

        <section className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">

          <div className="flex items-center justify-between">

            <h2 className="text-2xl font-bold">
              Job Details
            </h2>

            <button
              aria-label="Close job details"
              onClick={() => setSelectedJob(null)}
            >
              <X size={23} />
            </button>

          </div>

          <div className="my-6">

            <h3 className="text-xl font-bold text-blue-700">
              {selectedJob.title}
            </h3>

            <p className="mt-1 text-slate-500">
              {selectedJob.company_name}
            </p>

          </div>

          <div className="grid gap-4 sm:grid-cols-2">

            {[
              ["Location", selectedJob.location],
              ["Job Type", selectedJob.job_type],
              ["Work Mode", selectedJob.work_mode],
              ["Salary", selectedJob.salary],
              ["Qualification", selectedJob.qualification],
              ["Experience", selectedJob.experience],
              ["Vacancies", selectedJob.vacancies],
              ["Status", selectedJob.status],
              ["Application Deadline", selectedJob.application_deadline]
            ].map(([label, value]) => (

              <div
                key={label}
                className="rounded-xl bg-slate-50 p-4"
              >

                <p className="text-sm text-slate-500">
                  {label}
                </p>

                <p className="mt-2 font-semibold">
                  {value ?? "Not provided"}
                </p>

              </div>

            ))}

          </div>


          {[
            ["Job Description", selectedJob.description],
            ["Required Skills", selectedJob.required_skills],
            ["Accessibility Facilities", selectedJob.accessibility_facilities],
            ["Workplace Accommodations", selectedJob.accommodations]
          ].map(([label, value]) => (

            <div
              key={label}
              className="mt-5 rounded-xl bg-blue-50 p-5"
            >

              <h3 className="font-bold text-blue-900">
                {label}
              </h3>

              <p className="mt-2 text-slate-700">
                {value || "Not provided"}
              </p>

            </div>

          ))}


          {selectedJob.rejection_reason && (

            <div className="mt-5 rounded-xl bg-red-50 p-5">

              <h3 className="font-bold text-red-900">
                Rejection Reason
              </h3>

              <p className="mt-2 text-red-800">
                {selectedJob.rejection_reason}
              </p>

            </div>

          )}

        </section>

      )}

    </div>

  );

}

export default ManageJobs;