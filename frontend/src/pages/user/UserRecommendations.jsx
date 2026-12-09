
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  Sparkles,
  BriefcaseBusiness,
  Target,
  TrendingUp,
  CheckCircle2,
  Building2,
  MapPin,
  IndianRupee,
  Accessibility,
  RefreshCw,
  AlertCircle,
  LoaderCircle,
  ArrowRight,
  Code2,
  ShieldCheck,
  Search,
  UserRound
} from "lucide-react";

import api from "../../services/api";


export default function UserRecommendations() {

  const navigate = useNavigate();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refresh, setRefresh] = useState(0);
  const [filter, setFilter] = useState("all");
  const [hideApplied, setHideApplied] = useState(false);


  // Load AI recommendations

  useEffect(() => {

    const controller = new AbortController();

    const loadRecommendations = async () => {

      setLoading(true);
      setError("");

      try {

        const response = await api.get(
          "/user/recommendations",
          {
            signal: controller.signal
          }
        );

        setData(response.data);

      } catch (err) {

        if (err.code === "ERR_CANCELED") return;

        if ([401, 403, 422].includes(err.response?.status)) {

          sessionStorage.removeItem("userToken");
          sessionStorage.removeItem("userData");

          navigate("/login/user", {
            replace: true
          });

          return;

        }

        setError(
          err.response?.data?.message ||
          "Unable to generate job recommendations."
        );

      } finally {

        if (!controller.signal.aborted) {
          setLoading(false);
        }

      }

    };

    loadRecommendations();

    return () => controller.abort();

  }, [refresh, navigate]);


  // Recommendation colors

  const getMatchStyle = (score) => {

    if (score >= 70) {

      return {
        text: "text-green-700",
        background: "bg-green-50",
        bar: "bg-green-500",
        border: "border-green-200"
      };

    }

    if (score >= 40) {

      return {
        text: "text-blue-700",
        background: "bg-blue-50",
        bar: "bg-blue-500",
        border: "border-blue-200"
      };

    }

    if (score > 0) {

      return {
        text: "text-amber-700",
        background: "bg-amber-50",
        bar: "bg-amber-500",
        border: "border-amber-200"
      };

    }

    return {
      text: "text-slate-600",
      background: "bg-slate-100",
      bar: "bg-slate-400",
      border: "border-slate-200"
    };

  };


  // Filter recommendations

  const recommendations = data?.recommendations || [];

  const filteredJobs = recommendations.filter(job => {

    if (hideApplied && job.already_applied) {
      return false;
    }

    if (filter === "strong") {
      return job.match_score >= 70;
    }

    if (filter === "moderate") {
      return job.match_score >= 40 &&
             job.match_score < 70;
    }

    if (filter === "partial") {
      return job.match_score > 0 &&
             job.match_score < 40;
    }

    if (filter === "no-overlap") {
      return job.match_score === 0 &&
             job.skill_coverage !== null;
    }

    return true;

  });


  // Summary cards

  const statistics = [

    {
      title: "Jobs Analyzed",
      value: data?.total_jobs || 0,
      icon: BriefcaseBusiness,
      color: "bg-blue-100 text-blue-700",
      description: "Available job opportunities"
    },

    {
      title: "Highest Match",
      value: `${data?.highest_match || 0}%`,
      icon: Target,
      color: "bg-green-100 text-green-700",
      description: "Best skill similarity"
    },

    {
      title: "Average Match",
      value: `${data?.average_match || 0}%`,
      icon: TrendingUp,
      color: "bg-purple-100 text-purple-700",
      description: "Average skill similarity"
    },

    {
      title: "Strong Matches",
      value: data?.strong_matches || 0,
      icon: Sparkles,
      color: "bg-amber-100 text-amber-700",
      description: "Match score of 70% or above"
    }

  ];


  return (

    <div className="space-y-7">

      {/* Page Header */}

      <div className="flex flex-wrap items-center justify-between gap-4">

        <div>

          <h1 className="text-3xl font-bold text-slate-900">
            AI Job Recommendations
          </h1>

          <p className="text-slate-500 mt-2">
            Personalized opportunities based on your skills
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

          Refresh Recommendations

        </button>

      </div>


      {/* AI Banner */}

      <section className="bg-gradient-to-r from-blue-900 via-blue-700 to-indigo-700 text-white rounded-3xl p-7 md:p-9">

        <div className="flex items-start gap-5">

          <div className="hidden sm:block bg-white/20 rounded-2xl p-4">

            <Sparkles size={40} />

          </div>

          <div>

            <div className="inline-flex items-center gap-2 bg-white/15 rounded-full px-4 py-2 text-sm mb-4">

              <Sparkles size={16} />

              AI Powered Skill Matching

            </div>

            <h2 className="text-3xl font-bold">
              Discover Jobs That Match Your Talent
            </h2>

            <p className="text-blue-100 mt-3 leading-relaxed">

              Our recommendation system analyzes your
              professional skills and compares them with
              available job requirements to help you
              discover suitable career opportunities.

            </p>

            <div className="flex flex-wrap gap-3 mt-5">

              <span className="bg-white/15 rounded-lg px-4 py-2 text-sm">
                TF-IDF Vectorization
              </span>

              <span className="bg-white/15 rounded-lg px-4 py-2 text-sm">
                Cosine Similarity
              </span>

            </div>

          </div>

        </div>

      </section>


      {/* Error Message */}

      {error && (

        <div
          role="alert"
          className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-5 flex items-center gap-3"
        >

          <AlertCircle size={23} className="shrink-0" />

          {error}

        </div>

      )}


      {/* Loading */}

      {loading ? (

        <div
          role="status"
          className="bg-white rounded-2xl border border-slate-200 p-12 text-center"
        >

          <LoaderCircle
            size={45}
            className="animate-spin text-blue-600 mx-auto mb-5"
          />

          <h2 className="text-xl font-semibold">
            Analyzing Your Skills
          </h2>

          <p className="text-slate-500 mt-2">
            Generating personalized job recommendations...
          </p>

        </div>

      ) : !error && data && (

        <>

          {/* Statistics */}

          <section className="grid sm:grid-cols-2 xl:grid-cols-4 gap-5">

            {statistics.map(item => {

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
                        {item.value}
                      </h2>

                    </div>

                    <div className={`${item.color} rounded-xl p-3`}>

                      <Icon size={25} />

                    </div>

                  </div>

                  <p className="text-xs text-slate-500 mt-4">
                    {item.description}
                  </p>

                </div>

              );

            })}

          </section>


          {/* Candidate Skills */}

          <section className="bg-white border border-slate-200 rounded-2xl p-6">

            <div className="flex flex-wrap justify-between items-center gap-4 mb-5">

              <div className="flex items-center gap-3">

                <div className="bg-green-100 text-green-700 rounded-xl p-3">

                  <Code2 size={25} />

                </div>

                <div>

                  <h2 className="text-xl font-bold">
                    Your Professional Skills
                  </h2>

                  <p className="text-sm text-slate-500 mt-1">
                    Skills used by the recommendation algorithm
                  </p>

                </div>

              </div>

              <button
                onClick={() => navigate("/user/profile")}
                className="text-blue-600 font-medium flex items-center gap-2"
              >

                Update Skills

                <ArrowRight size={18} />

              </button>

            </div>

            <div className="flex flex-wrap gap-3">

              {data.candidate_skills?.length ? (

                data.candidate_skills.map(skill => (

                  <span
                    key={skill}
                    className="bg-blue-50 border border-blue-100 text-blue-700 rounded-lg px-4 py-2"
                  >

                    {skill}

                  </span>

                ))

              ) : (

                <p className="text-slate-500">
                  No professional skills added yet.
                </p>

              )}

            </div>

          </section>


          {/* Fairness Information */}

          <section className="bg-blue-50 border border-blue-200 rounded-2xl p-5">

            <div className="flex items-start gap-3">

              <ShieldCheck
                size={28}
                className="text-blue-700 shrink-0"
              />

              <div>

                <h3 className="font-bold text-blue-900">
                  Inclusive and Skill-Based Recommendations
                </h3>

                <p className="text-sm text-blue-800 leading-relaxed mt-2">

                  Recommendations are calculated using your
                  professional skills. Disability information
                  and accessibility preferences are not used
                  in the matching score. The score indicates
                  skill similarity, not hiring probability
                  or overall employability.

                </p>

              </div>

            </div>

          </section>


          {/* Profile Required */}

          {data.profile_required ? (

            <section className="bg-white border border-slate-200 rounded-2xl p-10 text-center">

              <UserRound
                size={50}
                className="mx-auto text-blue-500 mb-4"
              />

              <h2 className="text-xl font-bold">
                Complete Your Skills Profile
              </h2>

              <p className="text-slate-500 mt-3">
                Add your professional skills to receive
                personalized recommendations.
              </p>

              <button
                onClick={() => navigate("/user/profile")}
                className="mt-6 bg-blue-600 hover:bg-blue-700 text-white rounded-xl px-6 py-3"
              >
                Update My Profile
              </button>

            </section>

          ) : (

            <>

              {/* Recommendation Filters */}

              <section className="bg-white border border-slate-200 rounded-2xl p-5">

                <div className="flex flex-wrap items-center justify-between gap-4">

                  <div>

                    <h2 className="text-xl font-bold">
                      Recommended Jobs
                    </h2>

                    <p
                      role="status"
                      className="text-sm text-slate-500 mt-1"
                    >

                      {filteredJobs.length} recommendations found

                    </p>

                  </div>

                  <div className="flex flex-wrap items-center gap-4">

                    <label className="flex items-center gap-2 text-sm text-slate-700">

                      <input
                        type="checkbox"
                        checked={hideApplied}
                        onChange={e =>
                          setHideApplied(e.target.checked)
                        }
                        className="w-4 h-4 accent-blue-600"
                      />

                      Hide applied jobs

                    </label>

                    <select
                      aria-label="Filter recommendations"
                      value={filter}
                      onChange={e => setFilter(e.target.value)}
                      className="border border-slate-300 rounded-xl px-4 py-3 bg-white"
                    >

                      <option value="all">
                        All Matches
                      </option>

                      <option value="strong">
                        Strong Matches
                      </option>

                      <option value="moderate">
                        Moderate Matches
                      </option>

                      <option value="partial">
                        Partial Matches
                      </option>

                      <option value="no-overlap">
                        No Skill Overlap
                      </option>

                    </select>

                  </div>

                </div>

              </section>


              {/* Recommendation Cards */}

              {filteredJobs.length === 0 ? (

                <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center">

                  <Search
                    size={48}
                    className="mx-auto text-slate-300 mb-4"
                  />

                  <h3 className="text-xl font-bold">
                    No Matching Results
                  </h3>

                  <p className="text-slate-500 mt-2">
                    Try changing your filters or updating
                    your professional skills.
                  </p>

                  <button
                    onClick={() => {

                      setFilter("all");
                      setHideApplied(false);

                    }}
                    className="mt-5 bg-blue-600 text-white rounded-xl px-5 py-3"
                  >

                    Clear Filters

                  </button>

                </div>

              ) : (

                <div className="grid xl:grid-cols-2 gap-6">

                  {filteredJobs.map(job => {

                    const score = Number(job.match_score) || 0;

                    const style = getMatchStyle(score);

                    return (

                      <article
                        key={job.id}
                        className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col hover:shadow-md transition-shadow"
                      >

                        {/* Job Header */}

                        <div className="flex flex-wrap items-start gap-4">

                          <div className="bg-blue-100 text-blue-700 rounded-xl p-4">

                            <Building2 size={30} />

                          </div>

                          <div className="flex-1 min-w-0">

                            <h3 className="text-xl font-bold text-slate-900 break-words">

                              {job.title}

                            </h3>

                            <p className="text-slate-500 mt-1">

                              {job.company_name}

                            </p>

                            <p className="text-xs text-green-700 flex items-center gap-1 mt-2">

                              <CheckCircle2 size={15} />

                              Verified Employer

                            </p>

                          </div>

                          <div className={`${style.background} ${style.text} rounded-xl px-4 py-3 text-center`}>

                            <p className="text-2xl font-bold">
                              {score}%
                            </p>

                            <p className="text-xs mt-1">
                              Skill Match
                            </p>

                          </div>

                        </div>


                        {/* Job Information */}

                        <div className="flex flex-wrap gap-3 mt-5 text-sm text-slate-600">

                          <span className="flex items-center gap-1">

                            <MapPin size={16} />

                            {job.location || "Not specified"}

                          </span>

                          <span className="flex items-center gap-1">

                            <BriefcaseBusiness size={16} />

                            {job.job_type || "Not specified"}

                          </span>

                          <span className="bg-slate-100 rounded-md px-2 py-1 text-xs">

                            {job.work_mode || "Not specified"}

                          </span>

                        </div>

                        <p className="flex items-center gap-2 text-green-700 font-semibold mt-4">

                          <IndianRupee size={19} />

                          {job.salary || "Salary not specified"}

                        </p>


                        {/* Match Progress */}

                        <div className={`${style.background} ${style.border} border rounded-xl p-4 mt-5`}>

                          <div className="flex justify-between items-center gap-3 mb-3">

                            <span className={`${style.text} font-semibold text-sm`}>

                              {job.match_level}

                            </span>

                            <span className={`${style.text} font-bold`}>

                              {score}%

                            </span>

                          </div>

                          <div
                            role="progressbar"
                            aria-label="Skill similarity"
                            aria-valuemin={0}
                            aria-valuemax={100}
                            aria-valuenow={score}
                            className="w-full bg-slate-200 rounded-full h-3"
                          >

                            <div
                              className={`${style.bar} h-3 rounded-full transition-all`}
                              style={{
                                width: `${Math.min(100, Math.max(0, score))}%`
                              }}
                            />

                          </div>

                          <p className="text-xs text-slate-600 mt-3">

                            Required skill coverage:{" "}

                            {job.skill_coverage === null
                              ? "Not available"
                              : `${job.skill_coverage}%`
                            }

                          </p>

                        </div>


                        {/* Matched Skills */}

                        <div className="mt-5">

                          <h4 className="flex items-center gap-2 text-sm font-semibold text-green-700 mb-3">

                            <CheckCircle2 size={18} />

                            Matched Skills

                          </h4>

                          <div className="flex flex-wrap gap-2">

                            {job.matched_skills?.length ? (

                              job.matched_skills.map(skill => (

                                <span
                                  key={skill}
                                  className="bg-green-50 border border-green-100 text-green-700 text-xs rounded-lg px-3 py-2"
                                >

                                  {skill}

                                </span>

                              ))

                            ) : (

                              <p className="text-sm text-slate-500">
                                No exact skill matches identified.
                              </p>

                            )}

                          </div>

                        </div>


                        {/* Missing Skills */}

                        <div className="mt-5">

                          <h4 className="flex items-center gap-2 text-sm font-semibold text-amber-700 mb-3">

                            <Target size={18} />

                            Skills to Develop

                          </h4>

                          <div className="flex flex-wrap gap-2">

                            {job.missing_skills?.length ? (

                              job.missing_skills.map(skill => (

                                <span
                                  key={skill}
                                  className="bg-amber-50 border border-amber-100 text-amber-700 text-xs rounded-lg px-3 py-2"
                                >

                                  {skill}

                                </span>

                              ))

                            ) : (

                              <p className="text-sm text-slate-500">

                                {job.skill_coverage === null
                                  ? "Required skills are not specified."
                                  : "All listed required skills are matched."
                                }

                              </p>

                            )}

                          </div>

                        </div>


                        {/* Accessibility Information */}

                        <div className="bg-purple-50 rounded-xl p-4 mt-5">

                          <h4 className="flex items-center gap-2 text-purple-800 font-semibold text-sm">

                            <Accessibility size={20} />

                            Workplace Accessibility

                          </h4>

                          <p className="text-sm text-slate-600 mt-2">

                            {job.accessibility_facilities ||
                              "Accessibility details not specified by the employer."}

                          </p>

                          {job.accommodations && (

                            <p className="text-sm text-slate-600 mt-3">

                              {job.accommodations}

                            </p>

                          )}

                        </div>


                        {/* Job Actions */}

                        <div className="mt-auto pt-5">

                          {job.already_applied && (

                            <div className="bg-green-50 text-green-700 rounded-lg p-3 mb-3 flex items-center gap-2 text-sm">

                              <CheckCircle2 size={18} />

                              Already Applied

                            </div>

                          )}

                          <button
                            onClick={() =>
                              navigate(`/user/jobs?job=${job.id}`)
                            }
                            className="w-full flex justify-center items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl py-3 font-medium"
                          >

                            {job.already_applied
                              ? "View Job Details"
                              : "View Details & Apply"
                            }

                            <ArrowRight size={18} />

                          </button>

                        </div>

                      </article>

                    );

                  })}

                </div>

              )}

            </>

          )}


          {/* Algorithm Information */}

          <section className="bg-white border border-slate-200 rounded-2xl p-6">

            <h2 className="text-xl font-bold flex items-center gap-3">

              <Sparkles
                size={25}
                className="text-purple-600"
              />

              How Recommendations Work

            </h2>

            <div className="grid md:grid-cols-3 gap-4 mt-5">

              {[
                {
                  number: "01",
                  title: "Skill Analysis",
                  description:
                    "Professional skills are normalized and compared with job requirements."
                },
                {
                  number: "02",
                  title: "TF-IDF Vectorization",
                  description:
                    "Skills are converted into numerical vectors using TF-IDF."
                },
                {
                  number: "03",
                  title: "Cosine Similarity",
                  description:
                    "Similarity scores are calculated and jobs are ranked accordingly."
                }
              ].map(item => (

                <div
                  key={item.number}
                  className="bg-slate-50 rounded-xl p-5"
                >

                  <span className="text-2xl font-bold text-blue-600">

                    {item.number}

                  </span>

                  <h3 className="font-semibold mt-3">

                    {item.title}

                  </h3>

                  <p className="text-sm text-slate-500 mt-2 leading-relaxed">

                    {item.description}

                  </p>

                </div>

              ))}

            </div>

            <p className="text-xs text-slate-500 mt-5">

              Recommendations are advisory. A low similarity
              score does not prevent you from applying for
              any available job.

            </p>

          </section>

        </>

      )}

    </div>

  );

}
