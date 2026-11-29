import { useState, useEffect } from "react";

import {
  Building2,
  Clock,
  ShieldCheck,
  ShieldX,
  Search,
  Eye,
  X,
  RefreshCw,
  LoaderCircle,
  CheckCircle,
  XCircle
} from "lucide-react";

import api from "../../services/api";
import StatCard from "../../components/admin/StatCard";


function ManageEmployers() {

  const [employers, setEmployers] = useState([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [selectedEmployer, setSelectedEmployer] = useState(null);
  const [updating, setUpdating] = useState(null);
  const [refresh, setRefresh] = useState(0);

  const [rejectEmployer, setRejectEmployer] = useState(null);
  const [rejectionReason, setRejectionReason] = useState("");

  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    approved: 0,
    rejected: 0
  });


  // Fetch employers

  useEffect(() => {

    const controller = new AbortController();

    const fetchEmployers = async () => {

      setLoading(true);
      setError("");

      try {

        const response = await api.get("/admin/employers", {
          params: { search, status },
          signal: controller.signal
        });

        setEmployers(response.data.employers);

        setStats({
          total: response.data.total,
          pending: response.data.pending,
          approved: response.data.approved,
          rejected: response.data.rejected
        });

      } catch (err) {

        if (!controller.signal.aborted) {
          setError(
            err.response?.data?.message ||
            "Unable to load employers."
          );
        }

      } finally {

        if (!controller.signal.aborted) {
          setLoading(false);
        }

      }

    };

    const timer = setTimeout(fetchEmployers, 300);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };

  }, [search, status, refresh]);


  // Update selected profile after an action

  const updateSelectedProfile = (employer) => {

    setSelectedEmployer((previous) =>
      previous?.id === employer.id
        ? employer
        : previous
    );

  };


  // View employer profile

  const viewEmployer = async (id) => {

    setError("");

    try {

      const response = await api.get(
        `/admin/employers/${id}`
      );

      setSelectedEmployer(response.data.employer);

    } catch (err) {

      setError(
        err.response?.data?.message ||
        "Unable to load employer profile."
      );

    }

  };


  // Approve or reject employer

  const verifyEmployer = async (
    employer,
    verificationStatus,
    reason = ""
  ) => {

    if (
      verificationStatus === "approved" &&
      !window.confirm(
        `Approve ${employer.company_name}?`
      )
    ) {
      return;
    }

    setUpdating(employer.id);
    setError("");
    setMessage("");

    try {

      const response = await api.patch(
        `/admin/employers/${employer.id}/verify`,
        {
          verification_status: verificationStatus,
          rejection_reason: reason
        }
      );

      setMessage(response.data.message);

      updateSelectedProfile(response.data.employer);

      setRejectEmployer(null);
      setRejectionReason("");

      setRefresh((previous) => previous + 1);

    } catch (err) {

      setError(
        err.response?.data?.message ||
        "Unable to update verification status."
      );

    } finally {

      setUpdating(null);

    }

  };


  // Activate or deactivate employer

  const updateAccountStatus = async (employer) => {

    const action = employer.is_active
      ? "deactivate"
      : "activate";

    if (
      !window.confirm(
        `Are you sure you want to ${action} ${employer.company_name}?`
      )
    ) {
      return;
    }

    setUpdating(employer.id);
    setError("");
    setMessage("");

    try {

      const response = await api.patch(
        `/admin/employers/${employer.id}/status`,
        {
          is_active: !employer.is_active
        }
      );

      setMessage(response.data.message);

      updateSelectedProfile(response.data.employer);

      setRefresh((previous) => previous + 1);

    } catch (err) {

      setError(
        err.response?.data?.message ||
        "Unable to update employer account."
      );

    } finally {

      setUpdating(null);

    }

  };


  const statusStyles = {
    pending: "bg-amber-100 text-amber-800",
    approved: "bg-green-100 text-green-800",
    rejected: "bg-red-100 text-red-800"
  };


  return (

    <div className="space-y-7">

      {/* Page Heading */}

      <div className="flex flex-wrap items-center justify-between gap-4">

        <div>

          <h1 className="text-3xl font-extrabold text-slate-900">
            Manage Employers
          </h1>

          <p className="mt-2 text-slate-500">
            Verify and manage registered employers.
          </p>

        </div>

        <button
          onClick={() => setRefresh((previous) => previous + 1)}
          className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 font-medium text-slate-700 hover:bg-slate-50"
        >
          <RefreshCw size={18} />
          Refresh
        </button>

      </div>


      {/* Statistics */}

      <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">

        <StatCard
          title="Total Employers"
          value={stats.total}
          icon={Building2}
          color="bg-blue-100 text-blue-700"
          description="Registered companies"
        />

        <StatCard
          title="Pending"
          value={stats.pending}
          icon={Clock}
          color="bg-amber-100 text-amber-700"
          description="Awaiting verification"
        />

        <StatCard
          title="Approved"
          value={stats.approved}
          icon={ShieldCheck}
          color="bg-green-100 text-green-700"
          description="Approved employers"
        />

        <StatCard
          title="Rejected"
          value={stats.rejected}
          icon={ShieldX}
          color="bg-red-100 text-red-700"
          description="Rejected registrations"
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


      {/* Employer Table */}

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

        <h2 className="text-xl font-bold text-slate-900">
          Registered Employers
        </h2>

        <div className="my-6 flex flex-col gap-4 md:flex-row">

          <div className="flex flex-1 items-center gap-3 rounded-xl border border-slate-300 px-4">

            <Search
              size={20}
              className="text-slate-400"
            />

            <input
              type="search"
              aria-label="Search employers"
              placeholder="Search company, email or industry..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-transparent py-3 outline-none"
            />

          </div>

          <select
            aria-label="Filter employers"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="rounded-xl border border-slate-300 bg-white px-5 py-3"
          >

            <option value="all">All Employers</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
            <option value="inactive">Inactive Accounts</option>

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
              Loading employers...
            </p>

          </div>

        ) : employers.length === 0 ? (

          <div className="py-16 text-center">

            <Building2
              size={45}
              className="mx-auto text-slate-300"
            />

            <p className="mt-4 font-semibold text-slate-700">
              No employers found
            </p>

          </div>

        ) : (

          <div className="overflow-x-auto">

            <table className="w-full whitespace-nowrap text-left text-sm">

              <thead className="bg-slate-100 text-slate-600">

                <tr>
                  <th className="p-4">Company</th>
                  <th className="p-4">Industry</th>
                  <th className="p-4">Location</th>
                  <th className="p-4">Verification</th>
                  <th className="p-4">Account</th>
                  <th className="p-4">Actions</th>
                </tr>

              </thead>

              <tbody>

                {employers.map((employer) => (

                  <tr
                    key={employer.id}
                    className="border-b border-slate-100 hover:bg-slate-50"
                  >

                    <td className="p-4">

                      <div className="flex items-center gap-3">

                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-100 text-blue-700">
                          <Building2 size={23} />
                        </div>

                        <div>

                          <p className="font-semibold text-slate-900">
                            {employer.company_name}
                          </p>

                          <p className="text-xs text-slate-500">
                            {employer.email}
                          </p>

                        </div>

                      </div>

                    </td>

                    <td className="p-4 text-slate-600">
                      {employer.industry || "Not provided"}
                    </td>

                    <td className="p-4 text-slate-600">
                      {employer.location || "Not provided"}
                    </td>

                    <td className="p-4">

                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                          statusStyles[employer.verification_status]
                        }`}
                      >
                        {employer.verification_status}
                      </span>

                    </td>

                    <td className="p-4">

                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          employer.is_active
                            ? "bg-green-100 text-green-800"
                            : "bg-red-100 text-red-800"
                        }`}
                      >
                        {employer.is_active
                          ? "Active"
                          : "Inactive"}
                      </span>

                    </td>

                    <td className="p-4">

                      <div className="flex flex-wrap items-center gap-2">

                        <button
                          onClick={() => viewEmployer(employer.id)}
                          aria-label={`View ${employer.company_name}`}
                          title="View profile"
                          className="rounded-lg bg-blue-50 p-2 text-blue-700 hover:bg-blue-100"
                        >
                          <Eye size={18} />
                        </button>


                        {employer.verification_status !== "approved" && (

                          <button
                            disabled={updating !== null}
                            onClick={() =>
                              verifyEmployer(employer, "approved")
                            }
                            className="flex items-center gap-1 rounded-lg bg-green-50 px-3 py-2 text-xs font-semibold text-green-700 hover:bg-green-100 disabled:opacity-50"
                          >
                            <CheckCircle size={15} />
                            Approve
                          </button>

                        )}


                        {employer.verification_status !== "rejected" && (

                          <button
                            disabled={updating !== null}
                            onClick={() => {
                              setRejectEmployer(employer);
                              setRejectionReason("");
                              setError("");
                            }}
                            className="flex items-center gap-1 rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-100 disabled:opacity-50"
                          >
                            <XCircle size={15} />
                            Reject
                          </button>

                        )}


                        <button
                          disabled={updating !== null}
                          onClick={() =>
                            updateAccountStatus(employer)
                          }
                          className="rounded-lg bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-200 disabled:opacity-50"
                        >
                          {employer.is_active
                            ? "Deactivate"
                            : "Activate"}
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


      {/* Rejection Form */}

      {rejectEmployer && (

        <section className="rounded-2xl border border-red-200 bg-white p-7 shadow-sm">

          <div className="flex items-center justify-between">

            <h2 className="text-xl font-bold text-slate-900">
              Reject Employer
            </h2>

            <button
              aria-label="Close rejection form"
              disabled={updating !== null}
              onClick={() => setRejectEmployer(null)}
              className="rounded-lg p-2 hover:bg-slate-100"
            >
              <X size={22} />
            </button>

          </div>

          <p className="mt-3 text-slate-600">
            Enter the reason for rejecting{" "}
            <strong>{rejectEmployer.company_name}</strong>.
          </p>

          <form
            className="mt-5"
            onSubmit={(e) => {
              e.preventDefault();

              if (!rejectionReason.trim()) {
                setError("Rejection reason is required.");
                return;
              }

              verifyEmployer(
                rejectEmployer,
                "rejected",
                rejectionReason.trim()
              );
            }}
          >

            <label
              htmlFor="rejection-reason"
              className="mb-2 block font-medium"
            >
              Rejection Reason
            </label>

            <textarea
              id="rejection-reason"
              rows={4}
              maxLength={1000}
              required
              value={rejectionReason}
              onChange={(e) =>
                setRejectionReason(e.target.value)
              }
              placeholder="Enter the reason..."
              className="w-full rounded-xl border border-slate-300 p-4"
            />

            <div className="mt-5 flex flex-wrap gap-3">

              <button
                type="submit"
                disabled={updating !== null}
                className="rounded-xl bg-red-600 px-6 py-3 font-semibold text-white hover:bg-red-700 disabled:opacity-50"
              >
                {updating !== null
                  ? "Updating..."
                  : "Confirm Rejection"}
              </button>

              <button
                type="button"
                disabled={updating !== null}
                onClick={() => setRejectEmployer(null)}
                className="rounded-xl bg-slate-100 px-6 py-3 font-semibold text-slate-700"
              >
                Cancel
              </button>

            </div>

          </form>

        </section>

      )}


      {/* Employer Profile */}

      {selectedEmployer && (

        <section className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">

          <div className="mb-6 flex items-center justify-between">

            <h2 className="text-2xl font-bold text-slate-900">
              Employer Profile
            </h2>

            <button
              onClick={() => setSelectedEmployer(null)}
              aria-label="Close employer profile"
              className="rounded-lg p-2 hover:bg-slate-100"
            >
              <X size={23} />
            </button>

          </div>

          <div className="mb-7 flex items-center gap-4">

            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-100 text-blue-700">
              <Building2 size={35} />
            </div>

            <div>

              <h3 className="text-xl font-bold">
                {selectedEmployer.company_name}
              </h3>

              <p className="text-slate-500">
                {selectedEmployer.email}
              </p>

            </div>

          </div>

          <div className="grid gap-4 sm:grid-cols-2">

            {[
              ["Contact Person", selectedEmployer.contact_name],
              ["Phone", selectedEmployer.phone],
              ["Location", selectedEmployer.location],
              ["Industry", selectedEmployer.industry],
              ["Company Size", selectedEmployer.company_size],
              ["Website", selectedEmployer.website],
              ["Verification Status", selectedEmployer.verification_status],
              ["Account Status", selectedEmployer.is_active ? "Active" : "Inactive"],
              ["Registration Date", selectedEmployer.created_at
                ? new Date(selectedEmployer.created_at).toLocaleDateString("en-IN")
                : null]
            ].map(([label, value]) => (

              <div
                key={label}
                className="rounded-xl bg-slate-50 p-4"
              >

                <p className="text-sm font-medium text-slate-500">
                  {label}
                </p>

                <p className="mt-2 break-words font-semibold text-slate-800">
                  {value || "Not provided"}
                </p>

              </div>

            ))}

          </div>

          <div className="mt-5 rounded-xl bg-slate-50 p-5">

            <h3 className="font-bold text-slate-900">
              Company Description
            </h3>

            <p className="mt-2 text-slate-600">
              {selectedEmployer.description || "Not provided"}
            </p>

          </div>

          <div className="mt-5 rounded-xl bg-blue-50 p-5">

            <h3 className="font-bold text-blue-900">
              Accessibility Facilities
            </h3>

            <p className="mt-2 text-blue-800">
              {selectedEmployer.accessibility_facilities ||
                "Not provided"}
            </p>

          </div>

          {selectedEmployer.rejection_reason && (

            <div className="mt-5 rounded-xl bg-red-50 p-5">

              <h3 className="font-bold text-red-900">
                Rejection Reason
              </h3>

              <p className="mt-2 text-red-800">
                {selectedEmployer.rejection_reason}
              </p>

            </div>

          )}

        </section>

      )}

    </div>

  );

}

export default ManageEmployers;