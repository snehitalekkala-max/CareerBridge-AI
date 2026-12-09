
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  FileSearch,
  FileText,
  Sparkles,
  Target,
  Code2,
  CheckCircle2,
  AlertCircle,
  Lightbulb,
  RefreshCw,
  LoaderCircle,
  UploadCloud,
  ShieldCheck,
  Plus,
  ArrowRight,
  BookOpen,
  ListChecks
} from "lucide-react";

import api from "../../services/api";


export default function UserResumeAnalysis() {

  const navigate = useNavigate();

  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [resumeRequired, setResumeRequired] = useState(false);
  const [selectedSkills, setSelectedSkills] = useState([]);
  const [refresh, setRefresh] = useState(0);


  // Load resume analysis

  useEffect(() => {

    const controller = new AbortController();

    const loadAnalysis = async () => {

      setLoading(true);
      setError("");
      setResumeRequired(false);
      setSelectedSkills([]);
      setAnalysis(null);

      try {

        const response = await api.get(
          "/user/resume/analysis",
          {
            signal: controller.signal
          }
        );

        setAnalysis(response.data.analysis);

      } catch (err) {

        if (err.code === "ERR_CANCELED") return;

        if ([401, 403].includes(err.response?.status)) {

          sessionStorage.removeItem("userToken");
          sessionStorage.removeItem("userData");

          navigate("/login/user", {
            replace: true
          });

          return;

        }

        if (err.response?.data?.resume_required) {

          setResumeRequired(true);

        } else {

          setError(
            err.response?.data?.message ||
            "Unable to analyze your resume."
          );

        }

      } finally {

        if (!controller.signal.aborted) {

          setLoading(false);

        }

      }

    };

    loadAnalysis();

    return () => controller.abort();

  }, [refresh, navigate]);


  // Select individual skills

  const toggleSkill = (skill) => {

    setSelectedSkills(previous =>

      previous.includes(skill)

        ? previous.filter(item => item !== skill)

        : [...previous, skill]

    );

  };


  // Select all newly detected skills

  const selectAllSkills = () => {

    setSelectedSkills(
      analysis?.new_skills || []
    );

  };


  // Add selected skills to profile

  const addSkillsToProfile = async () => {

    if (!selectedSkills.length || saving) return;

    const confirmed = window.confirm(
      "Confirm that you genuinely possess the selected skills before adding them to your profile."
    );

    if (!confirmed) return;

    setSaving(true);
    setError("");
    setSuccess("");

    try {

      const response = await api.post(

        "/user/resume/analysis/add-skills",

        {
          skills: selectedSkills
        }

      );

      if (response.data.user) {

        sessionStorage.setItem(
          "userData",
          JSON.stringify(response.data.user)
        );

      }

      setSuccess(response.data.message);

      setSelectedSkills([]);

      setRefresh(value => value + 1);

    } catch (err) {

      if ([401, 403].includes(err.response?.status)) {

        sessionStorage.removeItem("userToken");
        sessionStorage.removeItem("userData");

        navigate("/login/user", {
          replace: true
        });

        return;

      }

      setError(
        err.response?.data?.message ||
        "Unable to add selected skills."
      );

    } finally {

      setSaving(false);

    }

  };


  // Completeness score

  const score = Math.min(
    100,
    Math.max(
      0,
      Number(analysis?.completeness_score) || 0
    )
  );


  const scoreColor =

    score >= 80

      ? "#16a34a"

      : score >= 50

        ? "#2563eb"

        : "#d97706";


  // Statistics

  const statistics = [

    {
      title: "Resume Completeness",
      value: `${score}%`,
      icon: Target,
      color: "bg-green-100 text-green-700",
      description: "Core resume information"
    },

    {
      title: "Detected Skills",
      value: analysis?.total_detected_skills || 0,
      icon: Code2,
      color: "bg-blue-100 text-blue-700",
      description: "Skills identified in your resume"
    },

    {
      title: "Sections Identified",
      value: `${analysis?.sections_detected || 0}/${analysis?.total_sections || 0}`,
      icon: FileText,
      color: "bg-purple-100 text-purple-700",
      description: "Recognized resume sections"
    },

    {
      title: "Improvement Suggestions",
      value: analysis?.total_suggestions || 0,
      icon: Lightbulb,
      color: "bg-amber-100 text-amber-700",
      description: "Personalized resume feedback"
    }

  ];


  return (

    <div className="space-y-7">

      {/* Page Header */}

      <div className="flex flex-wrap items-center justify-between gap-4">

        <div>

          <h1 className="text-3xl font-bold text-slate-900">
            AI Resume Analysis
          </h1>

          <p className="text-slate-500 mt-2">
            Understand and improve your professional resume
          </p>

        </div>

        <button

          disabled={loading || saving}

          onClick={() => {

            setSuccess("");
            setRefresh(value => value + 1);

          }}

          className="flex items-center gap-2 bg-white border border-slate-200 rounded-xl px-5 py-3 hover:bg-slate-50 disabled:opacity-50"

        >

          <RefreshCw
            size={19}
            className={loading ? "animate-spin" : ""}
          />

          Reanalyze Resume

        </button>

      </div>


      {/* AI Banner */}

      <section className="bg-gradient-to-r from-blue-900 via-blue-700 to-indigo-700 text-white rounded-3xl p-7 md:p-9">

        <div className="flex items-start gap-5">

          <div className="hidden sm:block bg-white/20 rounded-2xl p-4">

            <FileSearch size={42} />

          </div>

          <div>

            <div className="inline-flex items-center gap-2 bg-white/15 rounded-full px-4 py-2 text-sm mb-4">

              <Sparkles size={16} />

              Intelligent Resume Analysis

            </div>

            <h2 className="text-3xl font-bold">

              Unlock Your Resume's Potential

            </h2>

            <p className="text-blue-100 mt-3 leading-relaxed">

              Analyze your uploaded resume, discover professional
              skills, identify important sections and receive
              personalized improvement suggestions.

            </p>

            <div className="flex flex-wrap gap-3 mt-5">

              <span className="bg-white/15 rounded-lg px-4 py-2 text-sm">

                PDF Text Extraction

              </span>

              <span className="bg-white/15 rounded-lg px-4 py-2 text-sm">

                Rule-Based NLP

              </span>

              <span className="bg-white/15 rounded-lg px-4 py-2 text-sm">

                Skill Detection

              </span>

            </div>

          </div>

        </div>

      </section>


      {/* Success Message */}

      {success && (

        <div

          role="status"

          className="bg-green-50 border border-green-200 text-green-700 rounded-xl p-5 flex items-center gap-3"

        >

          <CheckCircle2 size={23} className="shrink-0" />

          {success}

        </div>

      )}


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


      {/* Loading State */}

      {loading ? (

        <section

          role="status"

          className="bg-white border border-slate-200 rounded-2xl p-12 text-center"

        >

          <LoaderCircle

            size={48}

            className="animate-spin text-blue-600 mx-auto mb-5"

          />

          <h2 className="text-xl font-bold">

            Analyzing Your Resume

          </h2>

          <p className="text-slate-500 mt-3">

            Extracting text, identifying skills and generating feedback...

          </p>

        </section>

      ) : resumeRequired ? (

        /* No Resume Uploaded */

        <section className="bg-white border border-slate-200 rounded-2xl p-10 text-center">

          <div className="bg-blue-50 rounded-full w-24 h-24 mx-auto flex items-center justify-center mb-5">

            <UploadCloud size={45} className="text-blue-600" />

          </div>

          <h2 className="text-2xl font-bold">

            Upload Your Resume First

          </h2>

          <p className="text-slate-500 mt-3">

            Upload a text-based PDF resume to receive your
            personalized analysis.

          </p>

          <button

            onClick={() => navigate("/user/resume")}

            className="mt-6 inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl px-6 py-3"

          >

            <UploadCloud size={20} />

            Upload Resume

          </button>

        </section>

      ) : analysis ? (

        <>

          {/* Statistics Cards */}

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


          {/* Resume Completeness */}

          <section className="bg-white border border-slate-200 rounded-2xl p-6">

            <div className="flex items-center gap-3 mb-6">

              <div className="bg-green-100 text-green-700 rounded-xl p-3">

                <Target size={26} />

              </div>

              <div>

                <h2 className="text-xl font-bold">

                  Resume Completeness

                </h2>

                <p className="text-sm text-slate-500 mt-1">

                  Evaluation of core resume information

                </p>

              </div>

            </div>

            <div className="grid md:grid-cols-2 gap-8 items-center">

              {/* Circular Progress Chart */}

              <div className="flex justify-center">

                <div

                  role="img"

                  aria-label={`Resume completeness ${score} percent`}

                  className="relative w-52 h-52"

                >

                  <svg

                    viewBox="0 0 120 120"

                    className="w-full h-full -rotate-90"

                    aria-hidden="true"

                  >

                    <circle

                      cx="60"

                      cy="60"

                      r="50"

                      fill="none"

                      stroke="#e2e8f0"

                      strokeWidth="10"

                    />

                    <circle

                      cx="60"

                      cy="60"

                      r="50"

                      fill="none"

                      stroke={scoreColor}

                      strokeWidth="10"

                      strokeLinecap="round"

                      strokeDasharray={2 * Math.PI * 50}

                      strokeDashoffset={
                        2 * Math.PI * 50 * (1 - score / 100)
                      }

                    />

                  </svg>

                  <div className="absolute inset-0 flex flex-col items-center justify-center">

                    <span

                      className="text-4xl font-bold"

                      style={{ color: scoreColor }}

                    >

                      {score}%

                    </span>

                    <span className="text-sm text-slate-500 mt-2">

                      Completeness

                    </span>

                  </div>

                </div>

              </div>


              {/* Document Information */}

              <div className="space-y-4">

                <h3 className="text-xl font-bold text-slate-900">

                  {

                    score === 100

                      ? "Core Information Detected"

                      : score >= 80

                        ? "Good Resume Completeness"

                        : score >= 50

                          ? "Room for Improvement"

                          : "Review Your Resume Content"

                  }

                </h3>

                <p className="text-sm text-slate-600 leading-relaxed">

                  This score measures detected core resume
                  information. Experience, projects and certifications
                  are optional and do not reduce your score.

                </p>

                <div className="grid grid-cols-2 gap-4">

                  <div className="bg-slate-50 rounded-xl p-4">

                    <p className="text-sm text-slate-500">

                      Total Pages

                    </p>

                    <p className="text-2xl font-bold mt-2">

                      {analysis.page_count}

                    </p>

                  </div>

                  <div className="bg-slate-50 rounded-xl p-4">

                    <p className="text-sm text-slate-500">

                      Word Count

                    </p>

                    <p className="text-2xl font-bold mt-2">

                      {analysis.word_count}

                    </p>

                  </div>

                </div>

              </div>

            </div>

          </section>


          {/* Detected Skills */}

          <section className="bg-white border border-slate-200 rounded-2xl p-6">

            <div className="flex items-center gap-3 mb-6">

              <div className="bg-blue-100 text-blue-700 rounded-xl p-3">

                <Code2 size={26} />

              </div>

              <div>

                <h2 className="text-xl font-bold">

                  Detected Professional Skills

                </h2>

                <p className="text-sm text-slate-500 mt-1">

                  Skills automatically identified from your resume

                </p>

              </div>

            </div>

            {analysis.total_detected_skills > 0 ? (

              <div className="grid md:grid-cols-2 gap-5">

                {Object.entries(

                  analysis.categorized_skills || {}

                ).map(([category, skills]) => (

                  <div

                    key={category}

                    className="bg-slate-50 border border-slate-100 rounded-xl p-5"

                  >

                    <h3 className="font-semibold text-slate-800 mb-4">

                      {category}

                      <span className="ml-2 text-xs bg-blue-100 text-blue-700 rounded-full px-2 py-1">

                        {skills.length}

                      </span>

                    </h3>

                    <div className="flex flex-wrap gap-2">

                      {skills.map(skill => (

                        <span

                          key={skill}

                          className="bg-white border border-blue-100 text-blue-700 rounded-lg px-3 py-2 text-sm"

                        >

                          {skill}

                        </span>

                      ))}

                    </div>

                  </div>

                ))}

              </div>

            ) : (

              <p className="text-slate-500">

                No skills from the current skill dictionary
                were detected in your resume.

              </p>

            )}

          </section>


          {/* Resume Section Analysis */}

          <section className="bg-white border border-slate-200 rounded-2xl p-6">

            <div className="flex items-center gap-3 mb-6">

              <div className="bg-purple-100 text-purple-700 rounded-xl p-3">

                <ListChecks size={26} />

              </div>

              <div>

                <h2 className="text-xl font-bold">

                  Resume Section Analysis

                </h2>

                <p className="text-sm text-slate-500 mt-1">

                  Important sections identified in your document

                </p>

              </div>

            </div>

            <div className="space-y-3">

              {(analysis.sections || []).map(section => (

                <div

                  key={section.name}

                  className="flex flex-wrap items-center justify-between gap-3 bg-slate-50 rounded-xl p-4"

                >

                  <div className="flex items-center gap-3">

                    {section.detected ? (

                      <CheckCircle2

                        size={23}

                        className="text-green-600 shrink-0"

                      />

                    ) : (

                      <AlertCircle

                        size={23}

                        className="text-amber-600 shrink-0"

                      />

                    )}

                    <div>

                      <p className="font-semibold text-slate-800">

                        {section.name}

                      </p>

                      <p className="text-xs text-slate-500 mt-1">

                        {section.optional

                          ? "Optional section"

                          : "Core resume section"}

                      </p>

                    </div>

                  </div>

                  <span

                    className={`text-xs font-semibold rounded-full px-3 py-2 ${

                      section.detected

                        ? "bg-green-100 text-green-700"

                        : "bg-amber-100 text-amber-700"

                    }`}

                  >

                    {section.detected

                      ? "Detected"

                      : "Not Detected"}

                  </span>

                </div>

              ))}

            </div>

          </section>


          {/* Profile Skill Comparison */}

          <section className="bg-white border border-slate-200 rounded-2xl p-6">

            <div className="flex items-center gap-3 mb-6">

              <div className="bg-indigo-100 text-indigo-700 rounded-xl p-3">

                <Target size={26} />

              </div>

              <div>

                <h2 className="text-xl font-bold">

                  Resume and Profile Skill Comparison

                </h2>

                <p className="text-sm text-slate-500 mt-1">

                  Compare your resume with your professional profile

                </p>

              </div>

            </div>


            {/* Matched Skills */}

            <div className="bg-green-50 border border-green-100 rounded-xl p-5 mb-5">

              <h3 className="font-semibold text-green-800 flex items-center gap-2">

                <CheckCircle2 size={20} />

                Skills Already in Your Profile

              </h3>

              <div className="flex flex-wrap gap-2 mt-4">

                {analysis.matched_skills?.length ? (

                  analysis.matched_skills.map(skill => (

                    <span

                      key={skill}

                      className="bg-white border border-green-200 text-green-700 rounded-lg px-3 py-2 text-sm"

                    >

                      {skill}

                    </span>

                  ))

                ) : (

                  <p className="text-sm text-slate-600">

                    No matching profile skills detected.

                  </p>

                )}

              </div>

            </div>


            {/* New Skills */}

            <div className="bg-blue-50 border border-blue-100 rounded-xl p-5 mb-5">

              <div className="flex flex-wrap items-center justify-between gap-3">

                <h3 className="font-semibold text-blue-800 flex items-center gap-2">

                  <Sparkles size={20} />

                  Newly Detected Skills

                </h3>

                {analysis.new_skills?.length > 0 && (

                  <div className="flex gap-4">

                    <button

                      disabled={saving}

                      onClick={selectAllSkills}

                      className="text-sm text-blue-700 font-medium disabled:opacity-50"

                    >

                      Select All

                    </button>

                    <button

                      disabled={saving}

                      onClick={() => setSelectedSkills([])}

                      className="text-sm text-slate-600 disabled:opacity-50"

                    >

                      Clear

                    </button>

                  </div>

                )}

              </div>

              <p className="text-sm text-slate-600 mt-3">

                Review these skills and select only those
                you genuinely possess.

              </p>

              {analysis.new_skills?.length ? (

                <>

                  <div className="flex flex-wrap gap-3 mt-5">

                    {analysis.new_skills.map(skill => (

                      <label

                        key={skill}

                        className={`flex items-center gap-2 border rounded-lg px-4 py-3 cursor-pointer ${

                          selectedSkills.includes(skill)

                            ? "bg-blue-100 border-blue-400 text-blue-800"

                            : "bg-white border-slate-200 text-slate-700"

                        }`}

                      >

                        <input

                          type="checkbox"

                          checked={selectedSkills.includes(skill)}

                          disabled={saving}

                          onChange={() => toggleSkill(skill)}

                          className="w-4 h-4 accent-blue-600"

                        />

                        {skill}

                      </label>

                    ))}

                  </div>

                  <button

                    disabled={!selectedSkills.length || saving}

                    onClick={addSkillsToProfile}

                    className="mt-5 flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl px-5 py-3 disabled:opacity-50"

                  >

                    {saving ? (

                      <LoaderCircle

                        size={20}

                        className="animate-spin"

                      />

                    ) : (

                      <Plus size={20} />

                    )}

                    {saving

                      ? "Adding Skills..."

                      : `Add Selected Skills (${selectedSkills.length})`}

                  </button>

                </>

              ) : (

                <p className="text-sm text-slate-600 mt-4">

                  No additional skills were detected.

                </p>

              )}

            </div>


            {/* Profile Only Skills */}

            <div className="bg-amber-50 border border-amber-100 rounded-xl p-5">

              <h3 className="font-semibold text-amber-800 flex items-center gap-2">

                <AlertCircle size={20} />

                Profile Skills Not Detected in Resume

              </h3>

              <div className="flex flex-wrap gap-2 mt-4">

                {analysis.profile_only_skills?.length ? (

                  analysis.profile_only_skills.map(skill => (

                    <span

                      key={skill}

                      className="bg-white border border-amber-200 text-amber-700 rounded-lg px-3 py-2 text-sm"

                    >

                      {skill}

                    </span>

                  ))

                ) : (

                  <p className="text-sm text-slate-600">

                    All listed profile skills were detected.

                  </p>

                )}

              </div>

              <p className="text-xs text-slate-500 mt-4">

                A skill not being detected does not mean you lack
                that skill. Automated detection may miss some terms.

              </p>

            </div>

          </section>


          {/* Improvement Suggestions */}

          <section className="bg-white border border-slate-200 rounded-2xl p-6">

            <div className="flex items-center gap-3 mb-6">

              <div className="bg-amber-100 text-amber-700 rounded-xl p-3">

                <Lightbulb size={26} />

              </div>

              <div>

                <h2 className="text-xl font-bold">

                  Resume Improvement Suggestions

                </h2>

                <p className="text-sm text-slate-500 mt-1">

                  Recommendations to strengthen your resume

                </p>

              </div>

            </div>

            <div className="space-y-4">

              {(analysis.suggestions || []).map((item, index) => (

                <div

                  key={`${item.category}-${index}`}

                  className="flex items-start gap-4 bg-slate-50 rounded-xl p-5"

                >

                  <div className="bg-amber-100 text-amber-700 rounded-lg p-2 shrink-0">

                    <Lightbulb size={21} />

                  </div>

                  <div className="flex-1">

                    <div className="flex flex-wrap items-center justify-between gap-2">

                      <h3 className="font-semibold text-slate-800">

                        {item.category}

                      </h3>

                      <span

                        className={`text-xs rounded-full px-3 py-1 ${

                          item.priority === "Recommended"

                            ? "bg-blue-100 text-blue-700"

                            : "bg-slate-200 text-slate-600"

                        }`}

                      >

                        {item.priority}

                      </span>

                    </div>

                    <p className="text-sm text-slate-600 mt-3 leading-relaxed">

                      {item.message}

                    </p>

                  </div>

                </div>

              ))}

            </div>

          </section>


          {/* Responsible AI Information */}

          <section className="bg-blue-50 border border-blue-200 rounded-2xl p-5">

            <div className="flex items-start gap-3">

              <ShieldCheck

                size={28}

                className="text-blue-700 shrink-0"

              />

              <div>

                <h3 className="font-bold text-blue-900">

                  Inclusive and Responsible Resume Analysis

                </h3>

                <p className="text-sm text-blue-800 leading-relaxed mt-2">

                  {analysis.disclaimer}

                </p>

                <p className="text-sm text-blue-800 leading-relaxed mt-3">

                  Disability information and accessibility preferences
                  are not used to calculate the completeness score.

                  Detected skills are added to your profile only
                  after your confirmation.

                </p>

              </div>

            </div>

          </section>


          {/* Algorithm Information */}

          <section className="bg-white border border-slate-200 rounded-2xl p-6">

            <h2 className="text-xl font-bold flex items-center gap-3">

              <BookOpen size={25} className="text-purple-600" />

              How Resume Analysis Works

            </h2>

            <div className="grid md:grid-cols-3 gap-4 mt-5">

              {[

                {
                  number: "01",
                  title: "PDF Text Extraction",
                  description:
                    "PyPDF extracts readable text from your uploaded resume."
                },

                {
                  number: "02",
                  title: "NLP Skill Detection",
                  description:
                    "Text normalization and keyword matching identify known professional skills."
                },

                {
                  number: "03",
                  title: "Resume Evaluation",
                  description:
                    "Detected sections and skills are used to generate completeness scores and feedback."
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

              Analysis method: {analysis.algorithm}

            </p>

          </section>


          {/* Quick Actions */}

          <section className="grid md:grid-cols-2 gap-5">

            <button

              onClick={() => navigate("/user/resume")}

              className="bg-white border border-slate-200 rounded-2xl p-5 flex items-center gap-4 text-left hover:shadow-md"

            >

              <div className="bg-blue-100 text-blue-700 rounded-xl p-3">

                <UploadCloud size={26} />

              </div>

              <div className="flex-1">

                <h3 className="font-semibold">

                  Manage Resume

                </h3>

                <p className="text-sm text-slate-500 mt-1">

                  Replace or download your resume

                </p>

              </div>

              <ArrowRight size={20} className="text-blue-600" />

            </button>

            <button

              onClick={() => navigate("/user/recommendations")}

              className="bg-white border border-slate-200 rounded-2xl p-5 flex items-center gap-4 text-left hover:shadow-md"

            >

              <div className="bg-purple-100 text-purple-700 rounded-xl p-3">

                <Sparkles size={26} />

              </div>

              <div className="flex-1">

                <h3 className="font-semibold">

                  AI Job Recommendations

                </h3>

                <p className="text-sm text-slate-500 mt-1">

                  Discover jobs matching your updated skills

                </p>

              </div>

              <ArrowRight size={20} className="text-purple-600" />

            </button>

          </section>

        </>

      ) : (

        <section className="bg-white border border-slate-200 rounded-2xl p-8 text-center">

          <h2 className="text-xl font-bold">

            Resume Analysis Unavailable

          </h2>

          <p className="text-slate-500 mt-3">

            Try again or upload a different text-based PDF resume.

          </p>

          <button

            onClick={() => navigate("/user/resume")}

            className="mt-5 bg-blue-600 text-white rounded-xl px-5 py-3"

          >

            Manage Resume

          </button>

        </section>

      )}

    </div>

  );

}
