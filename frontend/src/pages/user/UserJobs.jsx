
import { useEffect, useState } from "react";
import {
  useNavigate,
  useSearchParams
} from "react-router-dom";

import {
  Search,
  MapPin,
  BriefcaseBusiness,
  Building2,
  IndianRupee,
  Accessibility,
  GraduationCap,
  Users,
  CalendarDays,
  Filter,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  LoaderCircle,
  FileText,
  ArrowLeft,
  Send,
  Clock
} from "lucide-react";

import api from "../../services/api";

export default function UserJobs() {

  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const recommendedJobId = searchParams.get("job");

  const [jobs, setJobs] = useState([]);
  const [total, setTotal] = useState(0);
  const [available, setAvailable] = useState(0);

  const [search, setSearch] = useState("");
  const [location, setLocation] = useState("");
  const [jobType, setJobType] = useState("all");
  const [workMode, setWorkMode] = useState("all");

  const [selectedJob, setSelectedJob] = useState(null);
  const [coverLetter, setCoverLetter] = useState("");

  const [loading, setLoading] = useState(true);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [applying, setApplying] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [refresh, setRefresh] = useState(0);

  const inputStyle =
    "w-full bg-white border border-slate-300 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500";

  // Handle API errors

  const handleError = (err, fallback) => {

    if ([401, 403].includes(err.response?.status)) {

      sessionStorage.removeItem("userToken");
      sessionStorage.removeItem("userData");

      navigate("/login/user", { replace: true });

      return;

    }

    setError(
      err.response?.data?.message || fallback
    );

  };

  // Load available jobs

  useEffect(() => {

    const controller = new AbortController();

    setLoading(true);

    const timer = setTimeout(async () => {

      setError("");

      try {

        const response = await api.get(
          "/user/jobs",
          {
            params: {
              search,
              location,
              job_type: jobType,
              work_mode: workMode
            },
            signal: controller.signal
          }
        );

        setJobs(response.data.jobs || []);
        setTotal(response.data.total || 0);
        setAvailable(response.data.available_jobs || 0);

      } catch (err) {

        if (err.code === "ERR_CANCELED") return;

        handleError(err, "Unable to load jobs.");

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

  }, [search, location, jobType, workMode, refresh, navigate]);

  // Reset filters

  const clearFilters = () => {

    setSearch("");
    setLocation("");
    setJobType("all");
    setWorkMode("all");

  };

  // View job details

  const viewJob = async (jobId) => {

    setDetailsLoading(true);
    setError("");
    setSuccess("");
    setCoverLetter("");

    try {

      const response = await api.get(
        `/user/jobs/${jobId}`
      );

      setSelectedJob(response.data.job);

      window.scrollTo({
        top: 0,
        behavior: "auto"
      });

    } catch (err) {

      handleError(err, "Unable to load job details.");

    } finally {

      setDetailsLoading(false);

    }

  };

  useEffect(() => {

  if (!recommendedJobId) return;

  const jobId = Number(recommendedJobId);

  if (Number.isInteger(jobId) && jobId > 0) {

    viewJob(jobId);

  }

  setSearchParams(previous => {

    const params = new URLSearchParams(previous);

    params.delete("job");

    return params;

  }, {
    replace: true
  });

}, [recommendedJobId, setSearchParams]);

  // Submit application

  const applyForJob = async () => {

    if (
      !selectedJob ||
      selectedJob.already_applied ||
      applying
    ) return;

    if (!window.confirm(
      `Apply for ${selectedJob.title} at ${selectedJob.company_name}?`
    )) return;

    setApplying(true);
    setError("");
    setSuccess("");

    try {

      const response = await api.post(
        `/user/jobs/${selectedJob.id}/apply`,
        {
          cover_letter: coverLetter.trim()
        }
      );

      setSuccess(response.data.message);

      setSelectedJob(previous => ({
        ...previous,
        already_applied: true,
        application_status: "pending"
      }));

      setJobs(previous =>
        previous.map(job =>
          job.id === selectedJob.id
            ? { ...job, already_applied: true }
            : job
        )
      );

      setCoverLetter("");

    } catch (err) {

      handleError(err, "Unable to submit application.");

      if (err.response?.status === 409) {
        setRefresh(value => value + 1);
      }

    } finally {

      setApplying(false);

    }

  };

  const getSkills = (skills) => {

    return (skills || "")
      .split(",")
      .map(skill => skill.trim())
      .filter(Boolean);

  };

  const formatDate = (value) => {

    if (!value) return "Not specified";

    const parsed = new Date(value);

    return Number.isNaN(parsed.getTime())
      ? value
      : parsed.toLocaleDateString("en-IN");

  };

  const messages = (

    <>

      {success && (

        <div
          role="status"
          className="bg-green-50 border border-green-200 rounded-xl p-4 text-green-800 flex items-center gap-3"
        >

          <CheckCircle2 size={22} className="shrink-0" />

          {success}

        </div>

      )}

      {error && (

        <div
          role="alert"
          className="bg-red-50 border border-red-200 rounded-xl p-4 text-red-700 flex items-center gap-3"
        >

          <AlertCircle size={22} className="shrink-0" />

          {error}

        </div>

      )}

    </>

  );

  // Loading job details

  if (detailsLoading) {

    return (

      <div
        role="status"
        className="min-h-[60vh] flex flex-col items-center justify-center gap-4"
      >

        <LoaderCircle
          size={40}
          className="animate-spin text-blue-600"
        />

        <p>Loading job details...</p>

      </div>

    );

  }

  // Job details page

  if (selectedJob) {

    const job = selectedJob;

    return (

      <div className="space-y-7">

        <button
          disabled={applying}
          onClick={() => {

            setSelectedJob(null);
            setError("");
            setSuccess("");
            setCoverLetter("");
            setRefresh(value => value + 1);

          }}
          className="flex items-center gap-2 text-blue-600 font-medium"
        >

          <ArrowLeft size={20} />

          Back to Jobs

        </button>

        {messages}

        <section className="bg-gradient-to-r from-blue-900 via-blue-700 to-indigo-700 text-white rounded-3xl p-7 md:p-9">

          <div className="flex flex-wrap items-center gap-5">

            <div className="bg-white/20 p-5 rounded-2xl">

              <Building2 size={42} />

            </div>

            <div className="flex-1">

              <h1 className="text-3xl font-bold">
                {job.title}
              </h1>

              <p className="text-blue-100 mt-2 text-lg">
                {job.company_name}
              </p>

              <div className="flex flex-wrap gap-4 mt-4">

                <span className="flex items-center gap-2">

                  <MapPin size={18} />

                  {job.location || "Not specified"}

                </span>

                <span className="flex items-center gap-2">

                  <BriefcaseBusiness size={18} />

                  {job.job_type || "Not specified"}

                </span>

              </div>

            </div>

          </div>

        </section>

        {/* Job information */}

        <section className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">

          {[
            {
              label: "Salary",
              value: job.salary,
              icon: IndianRupee
            },
            {
              label: "Work Mode",
              value: job.work_mode,
              icon: BriefcaseBusiness
            },
            {
              label: "Experience",
              value: job.experience,
              icon: Clock
            },
            {
              label: "Qualification",
              value: job.qualification,
              icon: GraduationCap
            },
            {
              label: "Vacancies",
              value: job.vacancies,
              icon: Users
            },
            {
              label: "Application Deadline",
              value: formatDate(job.application_deadline),
              icon: CalendarDays
            }
          ].map(item => {

            const Icon = item.icon;

            return (

              <div
                key={item.label}
                className="bg-white border border-slate-200 rounded-2xl p-5"
              >

                <Icon
                  size={25}
                  className="text-blue-600 mb-3"
                />

                <p className="text-sm text-slate-500">
                  {item.label}
                </p>

                <p className="font-bold mt-2 text-slate-900">
                  {item.value ?? "Not specified"}
                </p>

              </div>

            );

          })}

        </section>

        {/* Description */}

        <section className="bg-white border border-slate-200 rounded-2xl p-6">

          <h2 className="text-xl font-bold mb-4">
            Job Description
          </h2>

          <p className="text-slate-600 leading-relaxed whitespace-pre-wrap break-words">

            {job.description}

          </p>

        </section>

        {/* Required Skills */}

        <section className="bg-white border border-slate-200 rounded-2xl p-6">

          <h2 className="text-xl font-bold mb-4">
            Required Skills
          </h2>

          <div className="flex flex-wrap gap-3">

            {getSkills(job.required_skills).length ? (

              getSkills(job.required_skills).map((skill, index) => (

                <span
                  key={`${skill}-${index}`}
                  className="bg-blue-50 border border-blue-100 text-blue-700 rounded-lg px-4 py-2"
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

        </section>

        {/* Accessibility Information */}

        <section className="bg-white border border-slate-200 rounded-2xl p-6">

          <div className="flex items-center gap-3 mb-5">

            <div className="bg-purple-100 text-purple-700 p-3 rounded-xl">

              <Accessibility size={25} />

            </div>

            <h2 className="text-xl font-bold">
              Workplace Accessibility
            </h2>

          </div>

          <div className="bg-purple-50 rounded-xl p-5">

            <h3 className="font-semibold text-purple-900">
              Accessibility Facilities
            </h3>

            <p className="mt-2 text-slate-700 whitespace-pre-wrap">

              {job.accessibility_facilities ||
                "Accessibility facilities have not been specified by the employer."}

            </p>

          </div>

          <div className="bg-blue-50 rounded-xl p-5 mt-4">

            <h3 className="font-semibold text-blue-900">
              Workplace Accommodations
            </h3>

            <p className="mt-2 text-slate-700 whitespace-pre-wrap">

              {job.accommodations ||
                "Contact the employer for accommodation information."}

            </p>

          </div>

          <p className="text-sm text-slate-500 mt-4">
            This information is provided by the employer.
            Disability disclosure is voluntary.
          </p>

        </section>

        {/* Application Section */}

        <section className="bg-white border border-slate-200 rounded-2xl p-6">

          <div className="flex items-center gap-3 mb-5">

            <FileText size={25} className="text-blue-600" />

            <h2 className="text-xl font-bold">
              Apply for this Job
            </h2>

          </div>

          {job.already_applied ? (

            <div className="bg-green-50 text-green-800 border border-green-200 rounded-xl p-5">

              <div className="flex items-center gap-3 font-semibold">

                <CheckCircle2 size={25} />

                You have already applied for this job.

              </div>

              <p className="mt-3 capitalize">

                Application Status: {job.application_status || "pending"}

              </p>

            </div>

          ) : (

            <>

              <label
                htmlFor="cover-letter"
                className="block font-medium text-sm mb-2"
              >

                Cover Letter (Optional)

              </label>

              <textarea
                id="cover-letter"
                rows={6}
                maxLength={3000}
                value={coverLetter}
                disabled={applying}
                onChange={e => setCoverLetter(e.target.value)}
                placeholder="Briefly explain your skills, experience and interest in this position."
                className={inputStyle}
              />

              <p className="text-xs text-right text-slate-500 mt-2">

                {coverLetter.length}/3000

              </p>

              <p className="text-sm text-slate-500 mt-4">

                Your professional profile and cover letter
                will be available to the recruiting employer.
                Your private resume file and accessibility
                preferences are not automatically shared.

              </p>

              <button
                disabled={applying}
                onClick={applyForJob}
                className="mt-5 flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl px-7 py-3 font-semibold disabled:opacity-50"
              >

                {applying
                  ? <LoaderCircle size={20} className="animate-spin" />
                  : <Send size={20} />
                }

                {applying ? "Submitting..." : "Apply Now"}

              </button>

            </>

          )}

        </section>

      </div>

    );

  }

  // Main Find Jobs page

  return (

    <div className="space-y-7">

      <div className="flex flex-wrap justify-between items-center gap-4">

        <div>

          <h1 className="text-3xl font-bold text-slate-900">
            Find Jobs
          </h1>

          <p className="text-slate-500 mt-1">
            Explore inclusive employment opportunities
          </p>

        </div>

        <button
          onClick={() => setRefresh(value => value + 1)}
          className="flex items-center gap-2 bg-white border border-slate-200 rounded-xl px-4 py-3"
        >

          <RefreshCw size={18} />

          Refresh

        </button>

      </div>

      {/* Welcome Banner */}

      <section className="bg-gradient-to-r from-blue-900 via-blue-700 to-indigo-700 text-white rounded-3xl p-7 md:p-9">

        <h2 className="text-3xl font-bold">
          Discover Your Next Opportunity
        </h2>

        <p className="text-blue-100 mt-3">

          Find opportunities that match your talent,
          skills and workplace preferences.

        </p>

        <div className="inline-flex items-center gap-2 bg-white/15 rounded-xl px-4 py-3 mt-5">

          <BriefcaseBusiness size={20} />

          {available} Available Opportunities

        </div>

      </section>

      {/* Search and Filters */}

      <section className="bg-white border border-slate-200 rounded-2xl p-6">

        <div className="flex items-center justify-between gap-3 mb-5">

          <h2 className="font-bold text-lg flex items-center gap-2">

            <Filter size={21} className="text-blue-600" />

            Search and Filters

          </h2>

          <button
            onClick={clearFilters}
            className="text-sm text-blue-600 hover:underline"
          >

            Clear Filters

          </button>

        </div>

        <div className="relative mb-5">

          <Search
            size={22}
            className="absolute left-4 top-3.5 text-slate-400"
          />

          <input
            aria-label="Search jobs"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search job title, company or skills..."
            className={`${inputStyle} pl-12`}
          />

        </div>

        <div className="grid md:grid-cols-3 gap-4">

          <div>

            <label
              htmlFor="job-location"
              className="block text-sm font-medium mb-2"
            >
              Location
            </label>

            <input
              id="job-location"
              value={location}
              onChange={e => setLocation(e.target.value)}
              placeholder="Enter city"
              className={inputStyle}
            />

          </div>

          <div>

            <label
              htmlFor="job-type"
              className="block text-sm font-medium mb-2"
            >
              Job Type
            </label>

            <select
              id="job-type"
              value={jobType}
              onChange={e => setJobType(e.target.value)}
              className={inputStyle}
            >

              <option value="all">All Job Types</option>
              <option value="Full-time">Full-time</option>
              <option value="Part-time">Part-time</option>
              <option value="Internship">Internship</option>
              <option value="Contract">Contract</option>
              <option value="Freelance">Freelance</option>

            </select>

          </div>

          <div>

            <label
              htmlFor="work-mode"
              className="block text-sm font-medium mb-2"
            >
              Work Mode
            </label>

            <select
              id="work-mode"
              value={workMode}
              onChange={e => setWorkMode(e.target.value)}
              className={inputStyle}
            >

              <option value="all">All Work Modes</option>
              <option value="Remote">Remote</option>
              <option value="On-site">On-site</option>
              <option value="Hybrid">Hybrid</option>

            </select>

          </div>

        </div>

      </section>

      {messages}

      {/* Results */}

      <div className="flex justify-between items-center">

        <h2 className="text-xl font-bold text-slate-900">
          Available Jobs
        </h2>

        <p role="status" className="text-sm text-slate-500">

          {loading ? "Searching..." : `${total} jobs found`}

        </p>

      </div>

      {loading ? (

        <div className="bg-white rounded-2xl p-12 text-center">

          <LoaderCircle
            size={40}
            className="animate-spin text-blue-600 mx-auto mb-4"
          />

          <p>Loading job opportunities...</p>

        </div>

      ) : jobs.length === 0 ? (

        <div className="bg-white rounded-2xl p-12 text-center border border-slate-200">

          <Search
            size={50}
            className="mx-auto text-slate-300 mb-4"
          />

          <h3 className="text-xl font-bold">
            No Jobs Found
          </h3>

          <p className="text-slate-500 mt-2">

            Try changing your search or clearing the filters.

          </p>

          <button
            onClick={clearFilters}
            className="mt-5 bg-blue-600 text-white rounded-xl px-5 py-3"
          >

            Clear Filters

          </button>

        </div>

      ) : (

        <div className="grid xl:grid-cols-2 gap-6">

          {jobs.map(job => (

            <article
              key={job.id}
              className="bg-white border border-slate-200 rounded-2xl p-6 hover:shadow-md transition-shadow flex flex-col"
            >

              <div className="flex items-start gap-4">

                <div className="bg-blue-100 text-blue-700 p-4 rounded-xl">

                  <Building2 size={30} />

                </div>

                <div className="flex-1 min-w-0">

                  <h3 className="text-xl font-bold text-slate-900 break-words">

                    {job.title}

                  </h3>

                  <p className="text-slate-500 mt-1">

                    {job.company_name}

                  </p>

                  <p className="text-green-700 text-xs flex items-center gap-1 mt-2">

                    <CheckCircle2 size={15} />

                    Verified Employer

                  </p>

                </div>

              </div>

              <div className="flex flex-wrap gap-2 mt-5">

                {[
                  job.location,
                  job.job_type,
                  job.work_mode,
                  job.experience
                ].filter(Boolean).map((value, index) => (

                  <span
                    key={index}
                    className="bg-slate-100 text-slate-600 text-xs rounded-lg px-3 py-2"
                  >

                    {value}

                  </span>

                ))}

              </div>

              <div className="flex items-center gap-2 mt-5 text-green-700 font-semibold">

                <IndianRupee size={20} />

                {job.salary || "Salary not specified"}

              </div>

              <p className="text-sm text-slate-600 mt-4 line-clamp-3">

                {job.description}

              </p>

              {/* Skills */}

              <div className="flex flex-wrap gap-2 mt-5">

                {getSkills(job.required_skills)
                  .slice(0, 6)
                  .map((skill, index) => (

                    <span
                      key={`${skill}-${index}`}
                      className="bg-blue-50 text-blue-700 text-xs rounded-lg px-3 py-2"
                    >

                      {skill}

                    </span>

                  ))}

              </div>

              {/* Accessibility */}

              <div className="bg-purple-50 rounded-xl p-4 mt-5">

                <div className="flex items-center gap-2 text-purple-800 font-semibold text-sm">

                  <Accessibility size={20} />

                  Workplace Accessibility

                </div>

                <p className="text-sm text-slate-600 mt-2 line-clamp-2">

                  {job.accessibility_facilities ||
                    "Accessibility details not specified."}

                </p>

              </div>

              <div className="mt-auto pt-5">

                <div className="flex flex-wrap justify-between gap-2 text-xs text-slate-500 mb-4">

                  <span>
                    {job.vacancies ?? 0} listed vacancies
                  </span>

                  <span>

                    Deadline: {formatDate(job.application_deadline)}

                  </span>

                </div>

                {job.already_applied && (

                  <div className="bg-green-50 text-green-700 rounded-lg p-3 mb-3 flex items-center gap-2 text-sm">

                    <CheckCircle2 size={18} />

                    Already Applied

                  </div>

                )}

                <button
                  onClick={() => viewJob(job.id)}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white rounded-xl py-3 font-medium"
                >

                  {job.already_applied
                    ? "View Job Details"
                    : "View Details & Apply"}

                </button>

              </div>

            </article>

          ))}

        </div>

      )}

    </div>

  );

}