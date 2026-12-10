
import { useEffect, useState } from "react";

import {
  useNavigate,
  useOutletContext
} from "react-router-dom";

import {
  BriefcaseBusiness,
  ClipboardList,
  UserCheck,
  Trophy,
  UserRound,
  FileText,
  Sparkles,
  Search,
  MapPin,
  Building2,
  Clock,
  CheckCircle2,
  RefreshCw,
  LoaderCircle,
  AlertCircle,
  FileSearch
} from "lucide-react";

import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer
} from "recharts";

import api from "../../services/api";

import UserStatCard from "../../components/user/UserStatCard";


export default function UserDashboard() {

  const navigate = useNavigate();

  const { user } = useOutletContext();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refresh, setRefresh] = useState(0);

  useEffect(() => {

    const controller = new AbortController();

    const fetchDashboard = async () => {

      setLoading(true);
      setError("");

      try {

        const response = await api.get("/user/dashboard", {
          signal: controller.signal
        });

        setData(response.data);

      } catch (err) {

        if (err.code === "ERR_CANCELED") return;

        if ([401, 403, 404, 422].includes(err.response?.status)) {

          sessionStorage.removeItem("userToken");
          sessionStorage.removeItem("userData");

          navigate("/login/user", { replace: true });

        } else {

          setError(
            err.response?.data?.message ||
            "Unable to load dashboard information."
          );

        }

      } finally {

        if (!controller.signal.aborted) {
          setLoading(false);
        }

      }

    };

    fetchDashboard();

    return () => controller.abort();

  }, [refresh, navigate]);

  const statusColors = {
    pending: "bg-orange-100 text-orange-800",
    shortlisted: "bg-blue-100 text-blue-800",
    selected: "bg-green-100 text-green-800",
    rejected: "bg-red-100 text-red-800"
  };

  const formatDate = (value) => {

    if (!value) return "Not available";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
      return "Not available";
    }

    return date.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric"
    });

  };

  if (loading) {

    return (

      <div
        role="status"
        className="min-h-[60vh] flex flex-col justify-center items-center gap-4"
      >

        <LoaderCircle
          size={40}
          className="animate-spin text-blue-600"
        />

        <p className="text-slate-500">
          Loading your dashboard...
        </p>

      </div>

    );

  }

  if (error) {

    return (

      <div className="bg-white rounded-2xl p-10 text-center">

        <AlertCircle
          size={45}
          className="mx-auto text-red-500 mb-4"
        />

        <p role="alert" className="text-red-600">
          {error}
        </p>

        <button
          onClick={() => setRefresh(value => value + 1)}
          className="mt-5 bg-blue-600 text-white px-6 py-3 rounded-xl"
        >
          Try Again
        </button>

      </div>

    );

  }

  if (!data) return null;

  const stats = data.statistics;

  const chartData = [
    {
      name: "Pending",
      value: stats.pending_applications,
      color: "#f59e0b"
    },
    {
      name: "Shortlisted",
      value: stats.shortlisted_applications,
      color: "#2563eb"
    },
    {
      name: "Selected",
      value: stats.selected_applications,
      color: "#16a34a"
    },
    {
      name: "Rejected",
      value: stats.rejected_applications,
      color: "#dc2626"
    }
  ];

  const quickActions = [
    {
      title: "Update Profile",
      description: "Manage your personal information",
      icon: UserRound,
      color: "bg-blue-100 text-blue-700",
      path: "/user/profile"
    },
    {
      title: "Upload Resume",
      description: "Add your professional resume",
      icon: FileText,
      color: "bg-purple-100 text-purple-700",
      path: "/user/resume"
    },
    {
      title: "AI Job Recommendations",
      description: "Discover skill-based opportunities",
      icon: Sparkles,
      color: "bg-orange-100 text-orange-700",
      path: "/user/recommendations"
    },
    {
      title: "Find Jobs",
      description: "Explore inclusive job openings",
      icon: Search,
      color: "bg-green-100 text-green-700",
      path: "/user/jobs"
    },
    {
      title: "Resume Analysis",
      description: "Analyze and improve your professional resume",
      icon: FileSearch,
      color: "bg-purple-100 text-purple-700",
      path: "/user/resume-analysis"
   },
   {
  title: "My Applications",
  description: "Track your job applications and recruitment status",
  icon: ClipboardList,
  color: "bg-indigo-100 text-indigo-700",
  path: "/user/applications"
   }
    
  ];

  return (

    <div className="space-y-7">

      {/* Page Heading */}

      <div className="flex flex-wrap justify-between items-center gap-4">

        <div>

          <h1 className="text-2xl md:text-3xl font-bold text-slate-900">
            Dashboard
          </h1>

          <p className="text-slate-500 mt-1">
            Overview of your career activities
          </p>

        </div>

        <button
          onClick={() => setRefresh(value => value + 1)}
          className="flex items-center gap-2 bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-sm hover:bg-slate-50"
        >

          <RefreshCw size={17} />

          Refresh

        </button>

      </div>

      {/* Welcome Banner */}

      <section className="bg-gradient-to-r from-blue-900 via-blue-700 to-indigo-700 text-white rounded-3xl p-7 md:p-9">

        <p className="text-blue-100 text-sm font-medium mb-3">
          YOUR CAREER JOURNEY
        </p>

        <h2 className="text-3xl md:text-4xl font-bold">
          Welcome, {data.user?.name || user.name}!
        </h2>

        <p className="text-blue-100 mt-3 max-w-2xl leading-relaxed">
          Discover inclusive opportunities, showcase your
          abilities and build a successful career with
          CareerBridge AI.
        </p>

        <div className="flex flex-wrap gap-3 mt-6">

          <span className="bg-white/15 rounded-lg px-4 py-2 text-sm flex items-center gap-2">

            <CheckCircle2 size={16} />

            Active Job Seeker

          </span>

          <span className="bg-white/15 rounded-lg px-4 py-2 text-sm flex items-center gap-2">

            <BriefcaseBusiness size={16} />

            {stats.available_jobs} Available Jobs

          </span>

        </div>

      </section>

      {/* Statistics */}

      <section
        aria-label="Dashboard statistics"
        className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5"
      >

        <UserStatCard
          title="Available Jobs"
          value={stats.available_jobs}
          icon={BriefcaseBusiness}
          color="blue"
          description="Approved and open opportunities"
        />

        <UserStatCard
          title="My Applications"
          value={stats.total_applications}
          icon={ClipboardList}
          color="purple"
          description="Total submitted applications"
        />

        <UserStatCard
          title="Shortlisted"
          value={stats.shortlisted_applications}
          icon={UserCheck}
          color="orange"
          description="Currently shortlisted applications"
        />

        <UserStatCard
          title="Selected"
          value={stats.selected_applications}
          icon={Trophy}
          color="green"
          description="Successful job applications"
        />

      </section>

      {/* Profile and Resume Status */}

      <section className="grid grid-cols-1 xl:grid-cols-2 gap-6">

        <div className="bg-white rounded-2xl border border-slate-200 p-6">

          <div className="flex items-center justify-between mb-5">

            <div>

              <h3 className="font-bold text-lg text-slate-900">
                Profile Completion
              </h3>

              <p className="text-sm text-slate-500 mt-1">
                Track your profile information
              </p>

            </div>

            <UserRound
              size={28}
              className="text-blue-600"
            />

          </div>

          <div className="flex justify-between items-center mb-3">

            <span className="text-sm text-slate-600">
              Profile Progress
            </span>

            <span className="font-bold text-blue-700 text-xl">
              {stats.profile_completion}%
            </span>

          </div>

          <div
            role="progressbar"
            aria-label="Profile completion"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={stats.profile_completion}
            className="h-3 bg-slate-100 rounded-full overflow-hidden"
          >

            <div
              className="bg-blue-600 h-full rounded-full transition-all"
              style={{
                width: `${stats.profile_completion}%`
              }}
            />

          </div>

          <p className="text-sm text-slate-500 mt-4">
            Add your education, skills, experience and resume
            to complete your professional profile.
          </p>

        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-6">

          <div className="flex items-center justify-between mb-5">

            <div>

              <h3 className="font-bold text-lg text-slate-900">
                Resume Status
              </h3>

              <p className="text-sm text-slate-500 mt-1">
                Manage your professional resume
              </p>

            </div>

            <FileText
              size={28}
              className="text-purple-600"
            />

          </div>

          <div className={`rounded-xl p-4 flex items-center gap-3
            ${stats.resume_uploaded
              ? "bg-green-50 text-green-800"
              : "bg-orange-50 text-orange-800"
            }`}
          >

            {stats.resume_uploaded
              ? <CheckCircle2 size={24} />
              : <AlertCircle size={24} />
            }

            <div>

              <p className="font-semibold">

                {stats.resume_uploaded
                  ? "Resume Uploaded"
                  : "Resume Not Uploaded"
                }

              </p>

              <p className="text-sm mt-1">

                {stats.resume_uploaded
                  ? "Your professional resume is available."
                  : "Upload your resume to complete your profile."
                }

              </p>

            </div>

          </div>

          <button
            type="button"
            onClick={() => navigate("/user/resume")}
            className="mt-4 text-blue-600 font-medium text-sm hover:underline"
          >
            {stats.resume_uploaded ? "Manage Resume" : "Upload Resume"}
          </button>

        </div>

      </section>

      {/* Applications Overview */}

      <section className="grid grid-cols-1 xl:grid-cols-2 gap-6">

        <div className="bg-white rounded-2xl border border-slate-200 p-6">

          <h3 className="font-bold text-lg text-slate-900">
            Application Overview
          </h3>

          <p className="text-sm text-slate-500 mt-1">
            Distribution of your application statuses
          </p>

          {stats.total_applications > 0 ? (

            <div aria-hidden="true" className="h-56 mt-4">

              <ResponsiveContainer width="100%" height="100%">

                <PieChart>

                  <Pie
                    data={chartData}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={55}
                    outerRadius={85}
                    paddingAngle={3}
                  >

                    {chartData.map(item => (

                      <Cell
                        key={item.name}
                        fill={item.color}
                      />

                    ))}

                  </Pie>

                  <Tooltip />

                </PieChart>

              </ResponsiveContainer>

            </div>

          ) : (

            <div className="h-48 flex flex-col items-center justify-center text-slate-500 gap-3">

              <ClipboardList size={44} />

              <p>No applications submitted yet.</p>

            </div>

          )}

          <div className="grid grid-cols-2 gap-3">

            {chartData.map(item => (

              <div
                key={item.name}
                className="bg-slate-50 rounded-xl p-3 flex items-center justify-between"
              >

                <div className="flex items-center gap-2">

                  <span
                    aria-hidden="true"
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: item.color }}
                  />

                  <span className="text-sm text-slate-600">
                    {item.name}
                  </span>

                </div>

                <span className="font-bold">
                  {item.value}
                </span>

              </div>

            ))}

          </div>

        </div>

        {/* Quick Actions */}

        <div className="bg-white rounded-2xl border border-slate-200 p-6">

          <h3 className="font-bold text-lg text-slate-900">
            Quick Actions
          </h3>

          <p className="text-sm text-slate-500 mt-1 mb-5">
            Manage your career activities
          </p>

          <div className="space-y-4">
{quickActions.map(action => {

  const Icon = action.icon;

  return (

    <button
      key={action.title}
      type="button"
      disabled={!action.path}
      onClick={() => {
        if (action.path) {
          navigate(action.path);
        }
      }}
      className={`w-full text-left flex items-center gap-4 border border-slate-200 rounded-xl p-4
        ${action.path
          ? "hover:bg-blue-50 hover:border-blue-200"
          : "cursor-not-allowed"
        }`}
    >

      <div className={`p-3 rounded-xl ${action.color}`}>

        <Icon size={22} />

      </div>

      <div className="flex-1">

        <p className="font-semibold text-sm text-slate-800">
          {action.title}
        </p>

        <p className="text-xs text-slate-500 mt-1">
          {action.description}
        </p>

      </div>

      <span className="text-xs text-slate-500">

        {action.path ? "Open" : "Soon"}

      </span>

    </button>

  );

})}

          </div>

        </div>

      </section>

      {/* Recent Jobs */}

      <section className="bg-white rounded-2xl border border-slate-200 p-6">

        <h3 className="text-lg font-bold text-slate-900">
          Recent Job Opportunities
        </h3>

        <p className="text-sm text-slate-500 mt-1 mb-6">
          Latest openings from verified employers
        </p>

        {data.recent_jobs.length === 0 ? (

          <div className="text-center py-10 text-slate-500">

            <BriefcaseBusiness
              size={45}
              className="mx-auto mb-4"
            />

            No available jobs at the moment.

          </div>

        ) : (

          <div className="space-y-4">

            {data.recent_jobs.map(job => (

              <article
                key={job.id}
                className="border border-slate-200 rounded-xl p-5 flex flex-wrap items-start gap-4"
              >

                <div className="bg-blue-100 text-blue-700 p-3 rounded-xl">

                  <Building2 size={25} />

                </div>

                <div className="flex-1 min-w-[180px]">

                  <h4 className="font-bold text-slate-900">
                    {job.title}
                  </h4>

                  <p className="text-sm text-slate-600 mt-1">
                    {job.company_name}
                  </p>

                  <div className="flex flex-wrap gap-4 mt-3 text-sm text-slate-500">

                    <span className="flex items-center gap-1">

                      <MapPin size={15} />

                      {job.location || "Not specified"}

                    </span>

                    <span className="flex items-center gap-1">

                      <Clock size={15} />

                      {job.job_type || "Not specified"}

                    </span>

                    <span>
                      {job.work_mode}
                    </span>

                  </div>

                  <p className="text-sm text-green-700 font-medium mt-3">
                    {job.salary || "Salary not disclosed"}
                  </p>

                </div>

                <span className="bg-green-50 text-green-700 rounded-lg px-3 py-1.5 text-xs font-medium">

                  Open

                </span>

              </article>

            ))}

          </div>

        )}

      </section>

      {/* Recent Applications */}

      <section className="bg-white rounded-2xl border border-slate-200 p-6">

        <h3 className="text-lg font-bold text-slate-900">
          Recent Applications
        </h3>

        <p className="text-sm text-slate-500 mt-1 mb-6">
          Track your latest application activities
        </p>

        {data.recent_applications.length === 0 ? (

          <div className="text-center py-10 text-slate-500">

            <ClipboardList
              size={45}
              className="mx-auto mb-4"
            />

            <p className="font-medium">
              No applications yet
            </p>

            <p className="text-sm mt-2">
              Your submitted applications will appear here.
            </p>

          </div>

        ) : (

          <div className="overflow-x-auto">

            <table className="w-full text-sm text-left">

              <thead className="bg-slate-50 text-slate-600">

                <tr>

                  <th scope="col" className="p-4">Job Title</th>
                  <th scope="col" className="p-4">Company</th>
                  <th scope="col" className="p-4">Applied Date</th>
                  <th scope="col" className="p-4">Status</th>

                </tr>

              </thead>

              <tbody>

                {data.recent_applications.map(application => (

                  <tr
                    key={application.id}
                    className="border-b border-slate-100"
                  >

                    <td className="p-4 font-medium">
                      {application.job_title}
                    </td>

                    <td className="p-4">
                      {application.company_name}
                    </td>

                    <td className="p-4">
                      {formatDate(application.applied_at)}
                    </td>

                    <td className="p-4">

                      <span className={`px-3 py-1.5 rounded-full text-xs font-medium capitalize
                        ${statusColors[application.status] || "bg-slate-100 text-slate-700"}`}
                      >

                        {application.status}

                      </span>

                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

          </div>

        )}

      </section>

    </div>

  );

}
