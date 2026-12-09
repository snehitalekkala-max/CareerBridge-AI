
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  ClipboardList,
  BriefcaseBusiness,
  Clock,
  Users,
  CheckCircle2,
  XCircle,
  Search,
  Filter,
  RefreshCw,
  MapPin,
  CalendarDays,
  Building2,
  Eye,
  X,
  LoaderCircle,
  AlertCircle,
  TrendingUp,
  ArrowRight,
  FileText,
  MessageSquare,
  ShieldCheck,
  Accessibility
} from "lucide-react";

import api from "../../services/api";


const statusStyles = {
  pending: "bg-amber-100 text-amber-800",
  shortlisted: "bg-purple-100 text-purple-800",
  selected: "bg-green-100 text-green-800",
  rejected: "bg-red-100 text-red-800"
};


function formatDate(value) {

  if (!value) return "Not available";

  const date = new Date(value);

  return Number.isNaN(date.getTime())
    ? "Not available"
    : date.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric"
      });

}


function StatusBadge({ status }) {

  return (

    <span
      className={`inline-flex rounded-full px-3 py-1.5 text-xs font-semibold capitalize ${
        statusStyles[status] ||
        "bg-slate-100 text-slate-700"
      }`}
    >
      {status || "Unknown"}
    </span>

  );

}


export default function UserApplications() {

  const navigate = useNavigate();

  const [applications, setApplications] = useState([]);

  const [statistics, setStatistics] = useState({
    total: 0,
    pending: 0,
    shortlisted: 0,
    selected: 0,
    rejected: 0,
    selection_rate: 0
  });

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [refresh, setRefresh] = useState(0);

  const [selectedId, setSelectedId] = useState(null);
  const [selectedApplication, setSelectedApplication] =
    useState(null);

  const [detailLoading, setDetailLoading] =
    useState(false);

  const [detailError, setDetailError] = useState("");


  // Load application history

  useEffect(() => {

    const controller = new AbortController();

    setLoading(true);
    setError("");

    const timer = setTimeout(async () => {

      try {

        const response = await api.get(
          "/user/applications",
          {
            params: {
              search: search.trim(),
              status
            },
            signal: controller.signal
          }
        );

        setApplications(
          response.data.applications || []
        );

        setStatistics(
          response.data.statistics
        );

      } catch (err) {

        if (controller.signal.aborted) return;

        if (
          [401, 403, 422].includes(
            err.response?.status
          )
        ) {

          sessionStorage.removeItem("userToken");
          sessionStorage.removeItem("userData");

          navigate("/login/user", {
            replace: true
          });

          return;

        }

        setError(
          err.response?.data?.message ||
          "Unable to load your applications."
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


  // Load individual application details

  useEffect(() => {

    if (selectedId === null) return;

    const controller = new AbortController();

    const loadDetails = async () => {

      setDetailLoading(true);
      setDetailError("");
      setSelectedApplication(null);

      try {

        const response = await api.get(
          `/user/applications/${selectedId}`,
          {
            signal: controller.signal
          }
        );

        if (!controller.signal.aborted) {

          setSelectedApplication(
            response.data.application
          );

        }

      } catch (err) {

        if (controller.signal.aborted) return;

        if (
          [401, 403, 422].includes(
            err.response?.status
          )
        ) {

          sessionStorage.removeItem("userToken");
          sessionStorage.removeItem("userData");

          navigate("/login/user", {
            replace: true
          });

          return;

        }

        setDetailError(
          err.response?.data?.message ||
          "Unable to retrieve application details."
        );

      } finally {

        if (!controller.signal.aborted) {
          setDetailLoading(false);
        }

      }

    };

    loadDetails();

    return () => controller.abort();

  }, [selectedId, refresh, navigate]);


  const clearFilters = () => {

    setSearch("");
    setStatus("all");

  };


  const closeDetails = () => {

    setSelectedId(null);
    setSelectedApplication(null);
    setDetailError("");
    setDetailLoading(false);

  };


  const cards = [

    {
      title: "Total Applications",
      value: statistics.total,
      icon: ClipboardList,
      color: "bg-blue-100 text-blue-700",
      description: "All submitted applications"
    },

    {
      title: "Pending",
      value: statistics.pending,
      icon: Clock,
      color: "bg-amber-100 text-amber-700",
      description: "Awaiting recruitment review"
    },

    {
      title: "Shortlisted",
      value: statistics.shortlisted,
      icon: Users,
      color: "bg-purple-100 text-purple-700",
      description: "Currently shortlisted"
    },

    {
      title: "Selected",
      value: statistics.selected,
      icon: CheckCircle2,
      color: "bg-green-100 text-green-700",
      description: "Successful applications"
    },

    {
      title: "Rejected",
      value: statistics.rejected,
      icon: XCircle,
      color: "bg-red-100 text-red-700",
      description: "Unsuccessful applications"
    },

    {
      title: "Selection Rate",
      value: `${statistics.selection_rate}%`,
      icon: TrendingUp,
      color: "bg-indigo-100 text-indigo-700",
      description: "Selected out of all applications"
    }

  ];


  return (

    <div className="space-y-7">

      {/* Page Header */}

      <div className="flex flex-wrap items-center justify-between gap-4">

        <div>

          <h1 className="text-3xl font-bold text-slate-900">
            My Applications
          </h1>

          <p className="text-slate-500 mt-2">
            Monitor your job applications and recruitment progress
          </p>

        </div>

        <button
          disabled={loading}
          onClick={() => setRefresh(value => value + 1)}
          className="flex items-center gap-2 bg-white border border-slate-200 rounded-xl px-5 py-3 hover:bg-slate-50 disabled:opacity-50"
        >

          <RefreshCw
            size={19}
            className={loading ? "animate-spin" : ""}
          />

          Refresh Applications

        </button>

      </div>


      {/* Welcome Banner */}

      <section className="bg-gradient-to-r from-blue-900 via-blue-700 to-indigo-700 rounded-3xl p-7 md:p-9 text-white">

        <div className="flex items-start gap-5">

          <div className="hidden sm:block bg-white/20 rounded-2xl p-4">

            <ClipboardList size={42} />

          </div>

          <div>

            <h2 className="text-3xl font-bold">
              Track Your Career Journey
            </h2>

            <p className="text-blue-100 mt-3 leading-relaxed">
              Stay informed about your submitted applications,
              recruitment decisions and employment opportunities.
            </p>

            <button
              onClick={() => navigate("/user/jobs")}
              className="mt-5 inline-flex items-center gap-2 bg-white/20 hover:bg-white/30 rounded-xl px-5 py-3"
            >

              <BriefcaseBusiness size={20} />

              Explore More Jobs

              <ArrowRight size={18} />

            </button>

          </div>

        </div>

      </section>


      {/* Error Message */}

      {error && (

        <div
          role="alert"
          className="bg-red-50 border border-red-200 rounded-xl p-5 text-red-700 flex items-center gap-3"
        >

          <AlertCircle size={23} />

          {error}

        </div>

      )}


      {/* Statistics Cards */}

      <section className="grid sm:grid-cols-2 xl:grid-cols-3 gap-5">

        {cards.map(item => {

          const Icon = item.icon;

          return (

            <div
              key={item.title}
              className="bg-white border border-slate-200 rounded-2xl p-5"
            >

              <div className="flex justify-between items-start gap-3">

                <div>

                  <p className="text-sm text-slate-500">
                    {item.title}
                  </p>

                  <h2 className="text-3xl font-bold text-slate-900 mt-3">
                    {loading ? "—" : item.value}
                  </h2>

                </div>

                <div className={`${item.color} rounded-xl p-3`}>

                  <Icon size={26} />

                </div>

              </div>

              <p className="text-xs text-slate-500 mt-4">
                {item.description}
              </p>

            </div>

          );

        })}

      </section>


      {/* Application Status Distribution */}

      <section className="bg-white border border-slate-200 rounded-2xl p-6">

        <h2 className="text-xl font-bold flex items-center gap-3">

          <TrendingUp size={25} className="text-blue-600" />

          Application Overview

        </h2>

        <p className="text-sm text-slate-500 mt-2">
          Current distribution of your application statuses
        </p>

        <div className="space-y-5 mt-6">

          {[

            {
              name: "Pending",
              value: statistics.pending,
              color: "bg-amber-500"
            },

            {
              name: "Shortlisted",
              value: statistics.shortlisted,
              color: "bg-purple-500"
            },

            {
              name: "Selected",
              value: statistics.selected,
              color: "bg-green-500"
            },

            {
              name: "Rejected",
              value: statistics.rejected,
              color: "bg-red-500"
            }

          ].map(item => {

            const percentage = statistics.total
              ? Math.round(
                  item.value / statistics.total * 100
                )
              : 0;

            return (

              <div key={item.name}>

                <div className="flex justify-between text-sm mb-2">

                  <span className="font-medium text-slate-700">
                    {item.name}
                  </span>

                  <span className="text-slate-500">
                    {item.value} ({percentage}%)
                  </span>

                </div>

                <div
                  role="progressbar"
                  aria-label={item.name}
                  aria-valuenow={percentage}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  className="h-3 bg-slate-100 rounded-full overflow-hidden"
                >

                  <div
                    className={`${item.color} h-full rounded-full`}
                    style={{ width: `${percentage}%` }}
                  />

                </div>

              </div>

            );

          })}

        </div>

      </section>


      {/* Search and Filters */}

      <section className="bg-white border border-slate-200 rounded-2xl p-6">

        <div className="flex items-center justify-between gap-3 mb-5">

          <h2 className="text-xl font-bold flex items-center gap-2">

            <Filter size={23} className="text-blue-600" />

            Search and Filters

          </h2>

          <button
            onClick={clearFilters}
            className="text-sm text-blue-600 hover:underline"
          >
            Clear Filters
          </button>

        </div>

        <div className="grid md:grid-cols-3 gap-4">

          <div className="md:col-span-2">

            <label
              htmlFor="application-search"
              className="block text-sm font-medium mb-2"
            >
              Search Applications
            </label>

            <div className="relative">

              <Search
                size={21}
                className="absolute left-4 top-3.5 text-slate-400"
              />

              <input
                id="application-search"
                type="search"
                value={search}
                onChange={event => setSearch(event.target.value)}
                placeholder="Search job title, company or skills..."
                className="w-full border border-slate-300 rounded-xl pl-12 pr-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
              />

            </div>

          </div>

          <div>

            <label
              htmlFor="application-status"
              className="block text-sm font-medium mb-2"
            >
              Application Status
            </label>

            <select
              id="application-status"
              value={status}
              onChange={event => setStatus(event.target.value)}
              className="w-full border border-slate-300 rounded-xl px-4 py-3 bg-white"
            >

              <option value="all">All Statuses</option>
              <option value="pending">Pending</option>
              <option value="shortlisted">Shortlisted</option>
              <option value="selected">Selected</option>
              <option value="rejected">Rejected</option>

            </select>

          </div>

        </div>

      </section>


      {/* Application History */}

      <section>

        <div className="flex justify-between items-center mb-5">

          <h2 className="text-xl font-bold">
            Application History
          </h2>

          <p
            aria-live="polite"
            className="text-sm text-slate-500"
          >
            {loading
              ? "Loading..."
              : `${applications.length} applications found`}
          </p>

        </div>


        {loading ? (

          <div
            role="status"
            className="bg-white border border-slate-200 rounded-2xl p-12 text-center"
          >

            <LoaderCircle
              size={42}
              className="animate-spin text-blue-600 mx-auto"
            />

            <p className="text-slate-500 mt-4">
              Loading your applications...
            </p>

          </div>

        ) : error ? (

          <div className="bg-white rounded-2xl p-8 text-center">

            <button
              onClick={() => setRefresh(value => value + 1)}
              className="bg-blue-600 text-white rounded-xl px-5 py-3"
            >
              Try Again
            </button>

          </div>

        ) : applications.length === 0 ? (

          <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center">

            <ClipboardList
              size={65}
              className="mx-auto text-slate-300"
            />

            <h3 className="text-xl font-bold mt-5">
              No Applications Found
            </h3>

            <p className="text-slate-500 mt-3">

              {statistics.total === 0

                ? "You have not applied for any jobs yet."

                : "No applications match your selected filters."}

            </p>

            <button
              onClick={
                statistics.total === 0
                  ? () => navigate("/user/jobs")
                  : clearFilters
              }
              className="mt-6 bg-blue-600 hover:bg-blue-700 text-white rounded-xl px-6 py-3"
            >

              {statistics.total === 0
                ? "Find Jobs"
                : "Clear Filters"}

            </button>

          </div>

        ) : (

          <div className="space-y-4">

            {applications.map(application => (

              <article
                key={application.id}
                className="bg-white border border-slate-200 rounded-2xl p-6 hover:shadow-sm"
              >

                <div className="flex flex-wrap items-start justify-between gap-4">

                  <div className="flex items-start gap-4">

                    <div className="bg-blue-100 text-blue-700 rounded-xl p-4 shrink-0">

                      <BriefcaseBusiness size={28} />

                    </div>

                    <div>

                      <h3 className="text-xl font-bold text-slate-900">
                        {application.job_title || "Job"}
                      </h3>

                      <p className="flex items-center gap-2 text-slate-500 mt-2">

                        <Building2 size={17} />

                        {application.company_name || "Company"}

                      </p>

                    </div>

                  </div>

                  <StatusBadge status={application.status} />

                </div>


                <div className="flex flex-wrap gap-3 mt-5">

                  {application.location && (

                    <span className="flex items-center gap-2 bg-slate-50 text-slate-600 rounded-lg px-3 py-2 text-sm">

                      <MapPin size={16} />

                      {application.location}

                    </span>

                  )}

                  {application.job_type && (

                    <span className="bg-slate-50 text-slate-600 rounded-lg px-3 py-2 text-sm">
                      {application.job_type}
                    </span>

                  )}

                  {application.work_mode && (

                    <span className="bg-blue-50 text-blue-700 rounded-lg px-3 py-2 text-sm">
                      {application.work_mode}
                    </span>

                  )}

                </div>


                <div className="border-t border-slate-100 mt-5 pt-5 flex flex-wrap items-center justify-between gap-4">

                  <div className="text-sm text-slate-500 space-y-2">

                    <p className="flex items-center gap-2">

                      <CalendarDays size={17} />

                      Applied: {formatDate(application.applied_at)}

                    </p>

                    <p>
                      Last updated: {formatDate(application.updated_at)}
                    </p>

                  </div>

                  <button
                    onClick={() => setSelectedId(application.id)}
                    className="flex items-center gap-2 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-xl px-5 py-3 font-medium"
                  >

                    <Eye size={19} />

                    View Details

                  </button>

                </div>

              </article>

            ))}

          </div>

        )}

      </section>


      {/* Application Details */}

      {selectedId !== null && (

        <section
          aria-labelledby="application-details-title"
          className="bg-white border border-blue-200 rounded-2xl p-6 space-y-6"
        >

          <div className="flex items-center justify-between gap-3">

            <h2
              id="application-details-title"
              className="text-2xl font-bold"
            >
              Application Details
            </h2>

            <button
              onClick={closeDetails}
              aria-label="Close application details"
              className="p-2 rounded-lg hover:bg-slate-100"
            >

              <X size={24} />

            </button>

          </div>


          {detailLoading ? (

            <div role="status" className="py-10 text-center">

              <LoaderCircle
                size={40}
                className="animate-spin mx-auto text-blue-600"
              />

              <p className="mt-4 text-slate-500">
                Loading application details...
              </p>

            </div>

          ) : detailError ? (

            <p role="alert" className="text-red-700">
              {detailError}
            </p>

          ) : selectedApplication && (

            <>

              {/* Job Information */}

              <div className="bg-blue-50 rounded-2xl p-6">

                <div className="flex flex-wrap justify-between items-start gap-3">

                  <div>

                    <h3 className="text-2xl font-bold text-blue-900">
                      {selectedApplication.job_title}
                    </h3>

                    <p className="text-blue-700 mt-2">
                      {selectedApplication.company_name}
                    </p>

                  </div>

                  <StatusBadge status={selectedApplication.status} />

                </div>

              </div>


              <div className="grid sm:grid-cols-2 gap-4">

                {[

                  ["Location", selectedApplication.location],

                  ["Job Type", selectedApplication.job_type],

                  ["Work Mode", selectedApplication.work_mode],

                  ["Salary", selectedApplication.salary],

                  ["Qualification", selectedApplication.qualification],

                  ["Experience", selectedApplication.experience],

                  ["Applied Date", formatDate(selectedApplication.applied_at)],

                  ["Last Updated", formatDate(selectedApplication.updated_at)]

                ].map(([label, value]) => (

                  <div
                    key={label}
                    className="bg-slate-50 rounded-xl p-4"
                  >

                    <p className="text-sm text-slate-500">
                      {label}
                    </p>

                    <p className="font-semibold text-slate-800 mt-2">
                      {value || "Not specified"}
                    </p>

                  </div>

                ))}

              </div>


              {/* Recruitment Status */}

              <div className="border border-slate-200 rounded-xl p-5">

                <h3 className="font-bold text-lg mb-4">
                  Current Recruitment Status
                </h3>

                <div className="flex items-center gap-3">

                  {selectedApplication.status === "selected" ? (

                    <CheckCircle2
                      size={32}
                      className="text-green-600"
                    />

                  ) : selectedApplication.status === "rejected" ? (

                    <XCircle
                      size={32}
                      className="text-red-600"
                    />

                  ) : selectedApplication.status === "shortlisted" ? (

                    <Users
                      size={32}
                      className="text-purple-600"
                    />

                  ) : (

                    <Clock
                      size={32}
                      className="text-amber-600"
                    />

                  )}

                  <div>

                    <p className="font-semibold capitalize">
                      {selectedApplication.status}
                    </p>

                    <p className="text-sm text-slate-500 mt-2">

                      {{

                        pending:
                          "Your application has been submitted and is awaiting review.",

                        shortlisted:
                          "Your application has been shortlisted for further consideration.",

                        selected:
                          "Congratulations! Your application has been marked as selected. Check with the employer for further instructions.",

                        rejected:
                          "Your application was not selected for this opportunity. You can continue exploring other jobs."

                      }[selectedApplication.status] ||
                        "Recruitment status is currently unavailable."}

                    </p>

                  </div>

                </div>

              </div>


              {/* Recruitment Feedback */}

              <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-5">

                <h3 className="font-bold text-indigo-900 flex items-center gap-2">

                  <MessageSquare size={22} />

                  Recruitment Feedback

                </h3>

                <p className="text-slate-700 mt-4 leading-relaxed whitespace-pre-wrap break-words">

                  {selectedApplication.remarks ||
                    "No feedback has been provided yet."}

                </p>

              </div>


              {/* Job Description */}

              <div className="border border-slate-200 rounded-xl p-5">

                <h3 className="font-bold text-lg">
                  Job Description
                </h3>

                <p className="text-slate-600 mt-3 whitespace-pre-wrap break-words leading-relaxed">

                  {selectedApplication.job_description ||
                    "No description available."}

                </p>

              </div>


              {/* Required Skills */}

              <div className="border border-slate-200 rounded-xl p-5">

                <h3 className="font-bold text-lg">
                  Required Skills
                </h3>

                <div className="flex flex-wrap gap-2 mt-4">

                  {selectedApplication.required_skills ? (

                    selectedApplication.required_skills
                      .split(",")
                      .map(skill => skill.trim())
                      .filter(Boolean)
                      .map((skill, index) => (

                        <span
                          key={`${skill}-${index}`}
                          className="bg-blue-50 text-blue-700 rounded-lg px-3 py-2 text-sm"
                        >
                          {skill}
                        </span>

                      ))

                  ) : (

                    <p className="text-slate-500">
                      No specific skills listed.
                    </p>

                  )}

                </div>

              </div>


              {/* Workplace Accessibility */}

              <div className="bg-purple-50 rounded-xl p-5">

                <h3 className="font-bold text-purple-900 flex items-center gap-2">

                  <Accessibility size={23} />

                  Workplace Accessibility

                </h3>

                <h4 className="font-semibold mt-4">
                  Accessibility Facilities
                </h4>

                <p className="text-slate-600 mt-2 whitespace-pre-wrap break-words">

                  {selectedApplication.accessibility_facilities ||
                    "Not specified by the employer."}

                </p>

                <h4 className="font-semibold mt-4">
                  Workplace Accommodations
                </h4>

                <p className="text-slate-600 mt-2 whitespace-pre-wrap break-words">

                  {selectedApplication.accommodations ||
                    "Not specified by the employer."}

                </p>

              </div>


              {/* Submitted Cover Letter */}

              <div className="border border-slate-200 rounded-xl p-5">

                <h3 className="font-bold text-lg flex items-center gap-2">

                  <FileText size={23} className="text-blue-600" />

                  Your Cover Letter

                </h3>

                <p className="text-slate-600 mt-4 whitespace-pre-wrap break-words leading-relaxed">

                  {selectedApplication.cover_letter ||
                    "No cover letter was submitted."}

                </p>

              </div>

              <p className="text-xs text-slate-500">
                Job information reflects the current listing
                and may have changed since you applied.
              </p>

              <div className="flex justify-end">

                <button
                  onClick={closeDetails}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl px-6 py-3"
                >
                  Close Details
                </button>

              </div>

            </>

          )}

        </section>

      )}


      {/* Privacy Information */}

      <section className="bg-blue-50 border border-blue-200 rounded-2xl p-5">

        <div className="flex items-start gap-3">

          <ShieldCheck
            size={28}
            className="text-blue-700 shrink-0"
          />

          <div>

            <h3 className="font-bold text-blue-900">
              Secure Application Tracking
            </h3>

            <p className="text-sm text-blue-800 mt-2 leading-relaxed">

              This page displays applications associated with your
              account. Recruitment statuses are managed by authorized
              employers and administrators. Refresh this page to
              retrieve the latest updates.

            </p>

          </div>

        </div>

      </section>

    </div>

  );

}
