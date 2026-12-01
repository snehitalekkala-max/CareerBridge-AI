import { useState, useEffect } from "react";

import { useNavigate } from "react-router-dom";

import {
  Brain,
  Briefcase,
  Users,
  Target,
  TrendingUp,
  CheckCircle,
  XCircle,
  Sparkles,
  LoaderCircle,
  RefreshCw,
  GraduationCap,
  Award,
  Info
} from "lucide-react";

import api from "../../services/api";


function StatCard({
  title,
  value,
  icon: Icon,
  color
}) {

  return (

    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">

      <div className="flex items-center justify-between gap-3">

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


function ScoreBar({
  label,
  value,
  color
}) {

  return (

    <div>

      <div className="mb-2 flex items-center justify-between">

        <span className="text-sm font-medium text-slate-600">

          {label}

        </span>

        <span className="font-bold text-slate-900">

          {value}%

        </span>

      </div>

      <div
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={value}
        className="h-3 overflow-hidden rounded-full bg-slate-200"
      >

        <div
          className={`h-full rounded-full ${color}`}
          style={{ width: `${value}%` }}
        />

      </div>

    </div>

  );

}


function SkillTags({
  skills,
  color,
  emptyText
}) {

  if (!skills?.length) {

    return (

      <p className="text-sm text-slate-500">

        {emptyText}

      </p>

    );

  }

  return (

    <div className="flex flex-wrap gap-2">

      {skills.map(skill => (

        <span
          key={skill}
          className={`rounded-full px-3 py-1.5 text-sm font-medium ${color}`}
        >

          {skill}

        </span>

      ))}

    </div>

  );

}


const formatPercentage = value => {

  return value === null || value === undefined
    ? "N/A"
    : `${value}%`;

};


function AISkillMatching() {

  const navigate = useNavigate();

  const [jobs, setJobs] = useState([]);

  const [selectedJob, setSelectedJob] =
    useState("");

  const [result, setResult] = useState(null);

  const [loadingJobs, setLoadingJobs] =
    useState(true);

  const [matching, setMatching] =
    useState(false);

  const [error, setError] = useState("");

  const [refresh, setRefresh] = useState(0);


  useEffect(() => {

    const controller = new AbortController();

    const loadJobs = async () => {

      setLoadingJobs(true);

      setError("");

      try {

        const response = await api.get(
          "/employer/matching/jobs",
          {
            signal: controller.signal
          }
        );

        if (controller.signal.aborted) return;

        setJobs(response.data.jobs || []);

      } catch (err) {

        if (controller.signal.aborted) return;

        if ([401, 403, 422].includes(
          err.response?.status
        )) {

          sessionStorage.removeItem(
            "employerToken"
          );

          sessionStorage.removeItem(
            "employerData"
          );

          navigate("/login/employer", {
            replace: true
          });

          return;

        }

        setError(
          err.response?.data?.message ||
          "Unable to load job postings."
        );

      } finally {

        if (!controller.signal.aborted) {

          setLoadingJobs(false);

        }

      }

    };

    loadJobs();

    return () => controller.abort();

  }, [navigate, refresh]);


  const runMatching = async () => {

    if (!selectedJob || matching) return;

    setMatching(true);

    setError("");

    setResult(null);

    try {

      const response = await api.get(
        `/employer/matching/jobs/${selectedJob}`
      );

      setResult(response.data);

    } catch (err) {

      if ([401, 403, 422].includes(
        err.response?.status
      )) {

        sessionStorage.removeItem(
          "employerToken"
        );

        sessionStorage.removeItem(
          "employerData"
        );

        navigate("/login/employer", {
          replace: true
        });

        return;

      }

      setError(
        err.response?.data?.message ||
        "Unable to calculate skill matching."
      );

    } finally {

      setMatching(false);

    }

  };


  return (

    <div className="space-y-7">

      {/* Page heading */}

      <div className="flex flex-wrap items-center justify-between gap-4">

        <div>

          <h1 className="text-3xl font-extrabold text-slate-900">

            AI Skill Matching

          </h1>

          <p className="mt-2 text-slate-500">

            Discover candidates whose skills align
            with your job requirements.

          </p>

        </div>

        <button
          disabled={matching || loadingJobs}
          onClick={() => {

            setResult(null);

            setSelectedJob("");

            setRefresh(previous => previous + 1);

          }}
          className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 font-semibold text-slate-700 disabled:opacity-50"
        >

          <RefreshCw size={18} />

          Refresh

        </button>

      </div>


      {/* AI banner */}

      <section className="rounded-2xl bg-gradient-to-r from-blue-700 to-indigo-600 p-7 text-white">

        <div className="flex flex-wrap items-center gap-5">

          <div className="rounded-2xl bg-white/20 p-4">

            <Brain size={40} />

          </div>

          <div>

            <h2 className="text-2xl font-bold">

              Intelligent Candidate Matching

            </h2>

            <p className="mt-2 max-w-2xl text-blue-100">

              Compare candidate skills with job
              requirements using TF-IDF vectorization
              and cosine similarity.

            </p>

          </div>

        </div>

        <div className="mt-5 flex flex-wrap gap-3">

          <span className="rounded-full bg-white/20 px-4 py-2 text-sm">

            TF-IDF Vectorization

          </span>

          <span className="rounded-full bg-white/20 px-4 py-2 text-sm">

            Cosine Similarity

          </span>

          <span className="rounded-full bg-white/20 px-4 py-2 text-sm">

            Inclusive Recruitment

          </span>

        </div>

      </section>


      {/* Inclusive recruitment notice */}

      <div className="flex items-start gap-3 rounded-xl border border-blue-200 bg-blue-50 p-4 text-blue-800">

        <Info size={22} className="shrink-0" />

        <p className="text-sm">

          Matching scores are based only on recorded
          skills. Disability and accessibility preferences
          are not used in scoring. Scores are decision
          support indicators, not hiring probabilities.
          Employers must review each candidate fairly.

        </p>

      </div>


      {/* Error message */}

      {error && (

        <div
          role="alert"
          className="rounded-xl bg-red-100 p-4 text-red-800"
        >

          {error}

        </div>

      )}


      {/* Job selection */}

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

        <div className="mb-5 flex items-center gap-3">

          <div className="rounded-xl bg-blue-100 p-3 text-blue-700">

            <Briefcase size={24} />

          </div>

          <div>

            <h2 className="text-xl font-bold text-slate-900">

              Select Job Posting

            </h2>

            <p className="text-sm text-slate-500">

              Choose an approved job to analyze its applicants.

            </p>

          </div>

        </div>

        <label
          htmlFor="matching-job"
          className="mb-2 block text-sm font-semibold text-slate-700"
        >

          Job Posting

        </label>

        <select
          id="matching-job"
          value={selectedJob}
          disabled={loadingJobs || matching}
          onChange={event => {

            setSelectedJob(event.target.value);

            setResult(null);

            setError("");

          }}
          className="w-full rounded-xl border border-slate-300 bg-white p-3"
        >

          <option value="">

            {loadingJobs
              ? "Loading jobs..."
              : "Select a job posting"}

          </option>

          {jobs.map(job => (

            <option
              key={job.id}
              value={job.id}
            >

              {job.title} - {job.applicant_count} Applicants

              {!job.is_active ? " (Closed)" : ""}

            </option>

          ))}

        </select>

        {!loadingJobs && jobs.length === 0 && (

          <p className="mt-3 text-sm text-slate-500">

            No approved job postings are available.

          </p>

        )}

        <button
          onClick={runMatching}
          disabled={!selectedJob || matching || loadingJobs}
          className="mt-5 flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
        >

          {matching ? (

            <LoaderCircle
              size={20}
              className="animate-spin"
            />

          ) : (

            <Sparkles size={20} />

          )}

          {matching
            ? "Analyzing Candidates..."
            : "Run AI Skill Matching"}

        </button>

      </section>


      {/* Matching results */}

      {result && (

        <>

          {/* Required job skills */}

          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

            <h2 className="text-xl font-bold text-slate-900">

              {result.job.title}

            </h2>

            <p className="mb-4 mt-2 text-slate-500">

              Required skills for this job

            </p>

            <SkillTags
              skills={result.job.required_skills}
              color="bg-blue-100 text-blue-700"
              emptyText="No required skills specified."
            />

          </section>


          {/* Statistics */}

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

            <StatCard
              title="Candidates Analyzed"
              value={result.summary.total_candidates}
              icon={Users}
              color="bg-blue-100 text-blue-700"
            />

            <StatCard
              title="Average Similarity"
              value={formatPercentage(
                result.summary.average_score
              )}
              icon={TrendingUp}
              color="bg-purple-100 text-purple-700"
            />

            <StatCard
              title="Highest Similarity"
              value={formatPercentage(
                result.summary.highest_score
              )}
              icon={Target}
              color="bg-green-100 text-green-700"
            />

            <StatCard
              title="Complete Skill Matches"
              value={result.summary.complete_skill_matches}
              icon={Award}
              color="bg-amber-100 text-amber-700"
            />

          </div>


          {/* Candidate ranking */}

          <section className="space-y-5">

            <div>

              <h2 className="text-2xl font-bold text-slate-900">

                Candidate Matching Results

              </h2>

              <p className="mt-1 text-slate-500">

                Ordered by recorded skill similarity.

              </p>

            </div>

            {result.matches.length === 0 && (

              <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">

                <Users
                  size={50}
                  className="mx-auto text-slate-300"
                />

                <h3 className="mt-4 text-xl font-bold">

                  No Eligible Applicants Found

                </h3>

                <p className="mt-2 text-slate-500">

                  Matching results will appear when
                  active candidates apply for this job.

                </p>

              </div>

            )}

            {result.matches.map((candidate, index) => (

              <article
                key={candidate.application_id}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
              >

                {/* Candidate header */}

                <div className="flex flex-wrap items-center justify-between gap-4">

                  <div className="flex items-center gap-4">

                    <div className="flex h-14 w-14 items-center justify-center rounded-full bg-blue-100 text-xl font-bold text-blue-700">

                      {candidate.candidate_name
                        ?.charAt(0)
                        .toUpperCase() || "U"}

                    </div>

                    <div>

                      <p className="text-sm font-semibold text-blue-600">

                        Result #{index + 1}

                      </p>

                      <h3 className="text-xl font-bold text-slate-900">

                        {candidate.candidate_name}

                      </h3>

                      <p className="mt-1 text-sm capitalize text-slate-500">

                        Application: {candidate.application_status}

                      </p>

                    </div>

                  </div>

                  <div className="rounded-xl bg-blue-50 px-5 py-3 text-center">

                    <p className="text-2xl font-extrabold text-blue-700">

                      {candidate.has_skill_data
                        ? `${candidate.similarity_score}%`
                        : "N/A"}

                    </p>

                    <p className="text-xs text-blue-700">

                      Skill Similarity

                    </p>

                  </div>

                </div>


                {/* Education and experience */}

                <div className="mt-5 grid gap-3 md:grid-cols-2">

                  <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-4">

                    <GraduationCap
                      className="text-blue-600"
                      size={22}
                    />

                    <div>

                      <p className="text-xs text-slate-500">

                        Education

                      </p>

                      <p className="font-medium">

                        {candidate.education ||
                          "Not specified"}

                      </p>

                    </div>

                  </div>

                  <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-4">

                    <Briefcase
                      className="text-purple-600"
                      size={22}
                    />

                    <div>

                      <p className="text-xs text-slate-500">

                        Experience

                      </p>

                      <p className="font-medium">

                        {candidate.experience ||
                          "Not specified"}

                      </p>

                    </div>

                  </div>

                </div>


                {/* Matching scores */}

                {candidate.has_skill_data ? (

                  <div className="mt-6 space-y-5">

                    <ScoreBar
                      label="TF-IDF Cosine Similarity"
                      value={candidate.similarity_score}
                      color="bg-blue-600"
                    />

                    <ScoreBar
                      label="Required Skill Coverage"
                      value={candidate.skill_coverage}
                      color="bg-green-600"
                    />

                    <p className="text-sm text-slate-500">

                      {candidate.total_matched_skills} of{" "}
                      {candidate.total_required_skills}{" "}
                      required skills matched.

                    </p>

                  </div>

                ) : (

                  <div className="mt-5 rounded-xl bg-amber-50 p-4 text-sm text-amber-800">

                    This candidate has not provided
                    sufficient skill information.
                    Manual review is recommended.

                  </div>

                )}


                {/* Matching skills */}

                <div className="mt-6">

                  <h4 className="mb-3 flex items-center gap-2 font-semibold text-green-700">

                    <CheckCircle size={19} />

                    Matching Skills

                  </h4>

                  <SkillTags
                    skills={candidate.matched_skills}
                    color="bg-green-100 text-green-700"
                    emptyText="No exact skill matches found."
                  />

                </div>


                {/* Missing skills */}

                <div className="mt-5">

                  <h4 className="mb-3 flex items-center gap-2 font-semibold text-amber-700">

                    <XCircle size={19} />

                    Required Skills Not Listed

                  </h4>

                  <SkillTags
                    skills={candidate.missing_skills}
                    color="bg-amber-100 text-amber-800"
                    emptyText="All required skills are listed."
                  />

                </div>


                {/* Additional skills */}

                <div className="mt-5">

                  <h4 className="mb-3 flex items-center gap-2 font-semibold text-blue-700">

                    <Sparkles size={19} />

                    Additional Skills

                  </h4>

                  <SkillTags
                    skills={candidate.additional_skills}
                    color="bg-blue-100 text-blue-700"
                    emptyText="No additional skills listed."
                  />

                </div>

              </article>

            ))}

          </section>


          {/* Manual recruitment */}

          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

            <h3 className="text-xl font-bold text-slate-900">

              Continue Recruitment

            </h3>

            <p className="mt-2 text-slate-500">

              Review candidate profiles and make
              recruitment decisions through the
              Manage Applicants module.

            </p>

            <button
              onClick={() =>
                navigate("/employer/applicants")
              }
              className="mt-4 rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white"
            >

              Manage Applicants

            </button>

          </section>

        </>

      )}

    </div>

  );

}

export default AISkillMatching;