import { useState, useEffect } from "react";

import {
  Link,
  useOutletContext,
  useNavigate
} from "react-router-dom";

import {
  Briefcase,
  CheckCircle,
  Users,
  UserCheck,
  Clock,
  PlusCircle,
  Building2,
  ArrowRight,
  RefreshCw,
  LoaderCircle,
  TrendingUp
} from "lucide-react";

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend
} from "recharts";

import api from "../../services/api";


const COLORS = {
  Pending: "#f59e0b",
  Shortlisted: "#2563eb",
  Selected: "#16a34a",
  Rejected: "#dc2626"
};


const statusStyles = {

  pending: "bg-amber-100 text-amber-800",

  approved: "bg-green-100 text-green-800",

  shortlisted: "bg-blue-100 text-blue-800",

  selected: "bg-green-100 text-green-800",

  rejected: "bg-red-100 text-red-800"

};


function StatCard({
  title,
  value,
  icon: Icon,
  color,
  description
}) {

  return (

    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">

      <div className="flex items-center justify-between gap-3">

        <p className="text-sm font-medium text-slate-600">
          {title}
        </p>

        <div className={`rounded-xl p-3 ${color}`}>
          <Icon size={23} />
        </div>

      </div>

      <h3 className="mt-3 text-3xl font-extrabold text-slate-900">
        {value}
      </h3>

      <p className="mt-2 text-xs text-slate-500">
        {description}
      </p>

    </div>

  );

}


function StatusBadge({ status }) {

  return (

    <span
      className={`inline-block rounded-full px-3 py-1 text-xs font-semibold capitalize ${
        statusStyles[status] ||
        "bg-slate-100 text-slate-700"
      }`}
    >

      {status}

    </span>

  );

}


function EmployerDashboard() {

  const { employer } = useOutletContext();

  const navigate = useNavigate();

  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refresh, setRefresh] = useState(0);


  useEffect(() => {

    const controller = new AbortController();

    const fetchDashboard = async () => {

      setLoading(true);
      setError("");

      try {

        const response = await api.get(
          "/employer/dashboard",
          {
            signal: controller.signal
          }
        );

        setDashboard(response.data);

      } catch (err) {

        if (controller.signal.aborted) return;

        if ([401, 403, 422].includes(
          err.response?.status
        )) {

          sessionStorage.removeItem("employerToken");
          sessionStorage.removeItem("employerData");

          navigate("/login/employer", {
            replace: true
          });

          return;

        }

        setError(
          err.response?.data?.message ||
          "Unable to load dashboard statistics."
        );

      } finally {

        if (!controller.signal.aborted) {
          setLoading(false);
        }

      }

    };

    fetchDashboard();

    return () => controller.abort();

  }, [refresh, navigate]);


  const summary = dashboard?.summary || {};


  const quickActions = [

    {
      title: "Create Job Posting",
      description: "Publish inclusive job opportunities after approval",
      icon: PlusCircle,
      path: "/employer/post-job",
      color: "bg-blue-100 text-blue-700"
    },
    {
      title: "Manage Applicants",
      description: "Review and shortlist candidates",
      icon: Users,
      path: "/employer/applicants",
      color: "bg-purple-100 text-purple-700"
    },
    {
      title: "Update Company Profile",
      description: "Manage company and accessibility information",
      icon: Building2,
      path: "/employer/profile",
      color: "bg-green-100 text-green-700"
    }

  ];


  return (

    <div className="space-y-7">

      {/* Heading */}

      <div className="flex flex-wrap items-center justify-between gap-4">

        <div>

          <h1 className="text-3xl font-extrabold text-slate-900">
            Employer Dashboard
          </h1>

          <p className="mt-2 text-slate-500">
            Monitor your job postings and recruitment activities.
          </p>

        </div>

        <button
          disabled={loading}
          onClick={() =>
            setRefresh((previous) => previous + 1)
          }
          className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
        >

          <RefreshCw size={18} />

          Refresh

        </button>

      </div>


      {/* Welcome Banner */}

      <section className="rounded-2xl bg-gradient-to-r from-blue-700 to-indigo-600 p-7 text-white">

        <h2 className="text-2xl font-bold sm:text-3xl">
          Welcome, {employer.company_name}
        </h2>

        <p className="mt-3 max-w-2xl leading-relaxed text-blue-100">
          Build an inclusive workforce, discover talented
          candidates and create meaningful employment opportunities.
        </p>

        <Link
          to="/employer/post-job"
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 font-semibold text-blue-700"
        >

          <PlusCircle size={19} />

          Post a New Job

        </Link>

      </section>


      {error && (

        <div
          role="alert"
          className="rounded-xl bg-red-100 p-4 text-red-800"
        >

          {error}

        </div>

      )}


      {loading ? (

        <div
          role="status"
          className="flex flex-col items-center py-24"
        >

          <LoaderCircle
            size={40}
            className="animate-spin text-blue-600"
          />

          <p className="mt-4 text-slate-500">
            Loading dashboard statistics...
          </p>

        </div>

      ) : dashboard && (

        <>

          {/* Main Statistics */}

          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">

            <StatCard
              title="Total Jobs"
              value={summary.total_jobs}
              icon={Briefcase}
              color="bg-blue-100 text-blue-700"
              description="All your job postings"
            />

            <StatCard
              title="Active Jobs"
              value={summary.active_jobs}
              icon={CheckCircle}
              color="bg-green-100 text-green-700"
              description="Approved and active jobs"
            />

            <StatCard
              title="Total Applications"
              value={summary.total_applications}
              icon={Users}
              color="bg-purple-100 text-purple-700"
              description="Applications received"
            />

            <StatCard
              title="Selected Applications"
              value={summary.selected}
              icon={UserCheck}
              color="bg-orange-100 text-orange-700"
              description="Applications marked as selected"
            />

          </div>


          {/* Recruitment Summary */}

          <div className="grid gap-5 md:grid-cols-3">

            <StatCard
              title="Pending Job Approvals"
              value={summary.pending_jobs}
              icon={Clock}
              color="bg-amber-100 text-amber-700"
              description="Awaiting administrator approval"
            />

            <StatCard
              title="Pending Applications"
              value={summary.pending_applications}
              icon={Users}
              color="bg-indigo-100 text-indigo-700"
              description="Applications awaiting review"
            />

            <StatCard
              title="Selection Rate"
              value={`${summary.selection_rate}%`}
              icon={TrendingUp}
              color="bg-green-100 text-green-700"
              description="Selected applications / Total applications"
            />

          </div>


          {/* Charts */}

          <div className="grid gap-6 xl:grid-cols-3">

            <section className="min-w-0 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm xl:col-span-2">

              <h2 className="mb-2 text-xl font-bold text-slate-900">
                Recruitment Overview
              </h2>

              <p className="mb-6 text-sm text-slate-500">
                Recruitment activity over the last six months
              </p>

              <div className="h-80">

                <ResponsiveContainer width="100%" height="100%">

                  <AreaChart data={dashboard.monthly_activity}>

                    <CartesianGrid
                      strokeDasharray="3 3"
                      vertical={false}
                    />

                    <XAxis dataKey="month" />

                    <YAxis allowDecimals={false} />

                    <Tooltip />

                    <Legend />

                    <Area
                      type="monotone"
                      dataKey="jobs"
                      name="Jobs"
                      stroke="#2563eb"
                      fill="#2563eb"
                      fillOpacity={0.08}
                      strokeWidth={2}
                    />

                    <Area
                      type="monotone"
                      dataKey="applications"
                      name="Applications"
                      stroke="#9333ea"
                      fill="#9333ea"
                      fillOpacity={0.08}
                      strokeWidth={2}
                    />

                    <Area
                      type="monotone"
                      dataKey="selected"
                      name="Selected"
                      stroke="#16a34a"
                      fill="#16a34a"
                      fillOpacity={0.08}
                      strokeWidth={2}
                    />

                  </AreaChart>

                </ResponsiveContainer>

              </div>


              {/* Accessible chart data */}

              <details className="mt-5">

                <summary className="cursor-pointer text-sm font-semibold text-blue-700">
                  View recruitment data table
                </summary>

                <div className="mt-4 overflow-x-auto">

                  <table className="w-full text-left text-sm">

                    <caption className="sr-only">
                      Monthly recruitment statistics
                    </caption>

                    <thead className="bg-slate-100">

                      <tr>

                        {["Month", "Jobs", "Applications", "Selected"].map(
                          (heading) => (

                            <th
                              key={heading}
                              scope="col"
                              className="p-3"
                            >
                              {heading}
                            </th>

                          )
                        )}

                      </tr>

                    </thead>

                    <tbody>

                      {dashboard.monthly_activity.map((item) => (

                        <tr
                          key={item.month}
                          className="border-b border-slate-100"
                        >

                          <td className="p-3">{item.month}</td>

                          <td className="p-3">{item.jobs}</td>

                          <td className="p-3">{item.applications}</td>

                          <td className="p-3">{item.selected}</td>

                        </tr>

                      ))}

                    </tbody>

                  </table>

                </div>

              </details>

            </section>


            {/* Application Distribution */}

            <section className="min-w-0 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

              <h2 className="text-xl font-bold text-slate-900">
                Application Status
              </h2>

              {summary.total_applications > 0 ? (

                <div className="h-64">

                  <ResponsiveContainer width="100%" height="100%">

                    <PieChart>

                      <Pie
                        data={dashboard.application_status}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        innerRadius={55}
                        outerRadius={85}
                        paddingAngle={3}
                      >

                        {dashboard.application_status.map((item) => (

                          <Cell
                            key={item.name}
                            fill={COLORS[item.name]}
                          />

                        ))}

                      </Pie>

                      <Tooltip />

                    </PieChart>

                  </ResponsiveContainer>

                </div>

              ) : (

                <div className="flex flex-col items-center py-16 text-slate-400">

                  <Users size={45} />

                  <p className="mt-3 text-sm">
                    No applications yet
                  </p>

                </div>

              )}


              <div className="mt-4 space-y-4">

                {dashboard.application_status.map((item) => (

                  <div
                    key={item.name}
                    className="flex items-center justify-between"
                  >

                    <div className="flex items-center gap-2">

                      <span
                        className="h-3 w-3 rounded-full"
                        style={{
                          backgroundColor: COLORS[item.name]
                        }}
                      />

                      <span className="text-sm text-slate-600">
                        {item.name}
                      </span>

                    </div>

                    <span className="font-semibold">
                      {item.value}
                    </span>

                  </div>

                ))}

              </div>

            </section>

          </div>


          {/* Recent Applications */}

          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">

              <h2 className="text-xl font-bold text-slate-900">
                Recent Applications
              </h2>

              <Link
                to="/employer/applicants"
                className="flex items-center gap-2 text-sm font-semibold text-blue-700"
              >

                View All

                <ArrowRight size={16} />

              </Link>

            </div>


            {dashboard.recent_applications.length === 0 ? (

              <div className="py-12 text-center">

                <Users
                  size={48}
                  className="mx-auto text-slate-300"
                />

                <h3 className="mt-4 font-semibold text-slate-700">
                  No applications received yet
                </h3>

                <p className="mt-2 text-sm text-slate-500">
                  Applications will appear here when candidates apply to your jobs.
                </p>

              </div>

            ) : (

              <div className="overflow-x-auto">

                <table className="w-full text-left text-sm">

                  <thead className="bg-slate-50">

                    <tr>

                      {["Candidate", "Job Title", "Applied Date", "Status"].map(
                        (heading) => (

                          <th
                            key={heading}
                            scope="col"
                            className="p-4 font-semibold text-slate-600"
                          >
                            {heading}
                          </th>

                        )
                      )}

                    </tr>

                  </thead>

                  <tbody>

                    {dashboard.recent_applications.map((application) => (

                      <tr
                        key={application.id}
                        className="border-b border-slate-100"
                      >

                        <td className="p-4 font-semibold">
                          {application.candidate_name}
                        </td>

                        <td className="p-4">
                          {application.job_title}
                        </td>

                        <td className="p-4">
                          {new Date(
                            application.applied_at
                          ).toLocaleDateString("en-IN")}
                        </td>

                        <td className="p-4">
                          <StatusBadge status={application.status} />
                        </td>

                      </tr>

                    ))}

                  </tbody>

                </table>

              </div>

            )}

          </section>


          {/* Recent Jobs and Quick Actions */}

          <div className="grid gap-6 xl:grid-cols-2">

            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

              <div className="mb-6 flex items-center justify-between">

                <h2 className="text-xl font-bold text-slate-900">
                  Recent Job Postings
                </h2>

                <Link
                  to="/employer/jobs"
                  className="text-sm font-semibold text-blue-700"
                >
                  View All
                </Link>

              </div>


              {dashboard.recent_jobs.length === 0 ? (

                <div className="py-10 text-center">

                  <Briefcase
                    size={45}
                    className="mx-auto text-slate-300"
                  />

                  <p className="mt-4 text-sm text-slate-500">
                    You have not created any jobs yet.
                  </p>

                  <Link
                    to="/employer/post-job"
                    className="mt-5 inline-block rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white"
                  >
                    Create Your First Job
                  </Link>

                </div>

              ) : (

                <div className="space-y-4">

                  {dashboard.recent_jobs.map((job) => (

                    <div
                      key={job.id}
                      className="flex items-center gap-3 rounded-xl border border-slate-200 p-4"
                    >

                      <div className="rounded-xl bg-blue-100 p-3 text-blue-700">

                        <Briefcase size={22} />

                      </div>

                      <div className="min-w-0 flex-1">

                        <h3 className="font-semibold text-slate-900">
                          {job.title}
                        </h3>

                        <p className="mt-1 text-sm text-slate-500">
                          {job.location}
                        </p>

                        <p className="mt-1 text-xs text-slate-500">
                          {job.is_active ? "Open" : "Closed"}
                        </p>

                      </div>

                      <StatusBadge status={job.status} />

                    </div>

                  ))}

                </div>

              )}

            </section>


            {/* Quick Actions */}

            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

              <h2 className="mb-6 text-xl font-bold text-slate-900">
                Quick Actions
              </h2>

              <div className="space-y-4">

                {quickActions.map((action) => {

                  const Icon = action.icon;

                  return (

                    <Link
                      key={action.title}
                      to={action.path}
                      className="flex items-center gap-4 rounded-xl border border-slate-200 p-4 hover:bg-slate-50"
                    >

                      <div className={`rounded-xl p-3 ${action.color}`}>

                        <Icon size={23} />

                      </div>

                      <div className="flex-1">

                        <h3 className="font-semibold text-slate-900">
                          {action.title}
                        </h3>

                        <p className="mt-1 text-sm text-slate-500">
                          {action.description}
                        </p>

                      </div>

                      <ArrowRight
                        size={18}
                        className="text-slate-400"
                      />

                    </Link>

                  );

                })}

              </div>

            </section>

          </div>


          <p className="rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-500">

            Last updated:{" "}

            {new Date(
              dashboard.generated_at
            ).toLocaleString("en-IN")}

          </p>

        </>

      )}

    </div>

  );

}

export default EmployerDashboard;