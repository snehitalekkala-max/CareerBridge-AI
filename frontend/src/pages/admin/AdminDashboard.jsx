import { useState, useEffect } from "react";
import { Link } from "react-router-dom";

import {
  Users,
  Building2,
  Briefcase,
  FileText,
  Clock,
  ShieldCheck,
  TrendingUp,
  ArrowRight,
  RefreshCw,
  LoaderCircle,
  CheckCircle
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
import StatCard from "../../components/admin/StatCard";


const STATUS_COLORS = {
  pending: "#f59e0b",
  shortlisted: "#2563eb",
  selected: "#16a34a",
  rejected: "#dc2626"
};


const ACTIVITY_ICONS = {
  user: Users,
  employer: Building2,
  job: Briefcase,
  application: FileText
};


const ACTIVITY_COLORS = {
  user: "bg-blue-100 text-blue-700",
  employer: "bg-purple-100 text-purple-700",
  job: "bg-green-100 text-green-700",
  application: "bg-indigo-100 text-indigo-700"
};


function AdminDashboard() {

  const [report, setReport] = useState(null);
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
          "/admin/reports",
          {
            signal: controller.signal
          }
        );

        setReport(response.data);

      } catch (err) {

        if (!controller.signal.aborted) {

          setError(
            err.response?.data?.message ||
            "Unable to load dashboard statistics."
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

  }, [refresh]);


  const summary = report?.summary || {};


  const pendingEmployers =
    report?.employer_status?.find(
      (item) => item.name === "pending"
    )?.value || 0;


  const pendingJobs =
    report?.job_status?.find(
      (item) => item.name === "pending"
    )?.value || 0;


  const pendingApplications =
    report?.application_status?.find(
      (item) => item.name === "pending"
    )?.value || 0;


  const quickActions = [

    {
      title: "Manage Users",
      description: "View and manage job seekers",
      icon: Users,
      path: "/admin/users",
      color: "bg-blue-100 text-blue-700"
    },

    {
      title: "Manage Employers",
      description: "Verify employer accounts",
      icon: Building2,
      path: "/admin/employers",
      color: "bg-purple-100 text-purple-700"
    },

    {
      title: "Manage Jobs",
      description: "Review employment opportunities",
      icon: Briefcase,
      path: "/admin/jobs",
      color: "bg-green-100 text-green-700"
    },

    {
      title: "Manage Applications",
      description: "Monitor recruitment progress",
      icon: FileText,
      path: "/admin/applications",
      color: "bg-indigo-100 text-indigo-700"
    }

  ];


  return (

    <div className="space-y-7">

      {/* Dashboard Heading */}

      <div className="flex flex-wrap items-center justify-between gap-4">

        <div>

          <h1 className="text-3xl font-extrabold text-slate-900">
            Admin Dashboard
          </h1>

          <p className="mt-2 text-slate-500">
            Welcome to CareerBridge AI.
            Monitor and manage your inclusive employment platform.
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

        <h2 className="text-2xl font-bold">
          Bridging Talent and Opportunity
        </h2>

        <p className="mt-3 max-w-2xl text-blue-100">
          Empowering persons with disabilities through
          accessible employment opportunities and
          inclusive recruitment.
        </p>

        <Link
          to="/admin/reports"
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 font-semibold text-blue-700"
        >

          View Analytics
          <ArrowRight size={18} />

        </Link>

      </section>


      {/* Error Message */}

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
            Loading dashboard...
          </p>

        </div>

      ) : report && (

        <>

          {/* Dynamic Statistics */}

          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">

            <StatCard
              title="Total Users"
              value={summary.total_users}
              icon={Users}
              color="bg-blue-100 text-blue-700"
              description={`${summary.active_users} active users`}
            />

            <StatCard
              title="Total Employers"
              value={summary.total_employers}
              icon={Building2}
              color="bg-purple-100 text-purple-700"
              description={`${summary.approved_employers} approved employers`}
            />

            <StatCard
              title="Total Jobs"
              value={summary.total_jobs}
              icon={Briefcase}
              color="bg-green-100 text-green-700"
              description={`${summary.approved_jobs} approved jobs`}
            />

            <StatCard
              title="Total Applications"
              value={summary.total_applications}
              icon={FileText}
              color="bg-indigo-100 text-indigo-700"
              description="Submitted applications"
            />

          </div>


          {/* Pending Actions */}

          <section>

            <h2 className="mb-4 text-xl font-bold text-slate-900">
              Pending Actions
            </h2>

            <div className="grid gap-5 md:grid-cols-3">

              <Link
                to="/admin/employers"
                className="rounded-2xl border border-amber-200 bg-amber-50 p-5 hover:shadow-md"
              >

                <div className="flex items-center justify-between">

                  <Clock className="text-amber-600" />

                  <ArrowRight
                    size={18}
                    className="text-amber-600"
                  />

                </div>

                <h3 className="mt-4 text-3xl font-bold text-amber-900">
                  {pendingEmployers}
                </h3>

                <p className="mt-2 font-semibold text-amber-800">
                  Pending Employer Verifications
                </p>

              </Link>


              <Link
                to="/admin/jobs"
                className="rounded-2xl border border-blue-200 bg-blue-50 p-5 hover:shadow-md"
              >

                <div className="flex items-center justify-between">

                  <ShieldCheck className="text-blue-600" />

                  <ArrowRight
                    size={18}
                    className="text-blue-600"
                  />

                </div>

                <h3 className="mt-4 text-3xl font-bold text-blue-900">
                  {pendingJobs}
                </h3>

                <p className="mt-2 font-semibold text-blue-800">
                  Pending Job Approvals
                </p>

              </Link>


              <Link
                to="/admin/applications"
                className="rounded-2xl border border-purple-200 bg-purple-50 p-5 hover:shadow-md"
              >

                <div className="flex items-center justify-between">

                  <FileText className="text-purple-600" />

                  <ArrowRight
                    size={18}
                    className="text-purple-600"
                  />

                </div>

                <h3 className="mt-4 text-3xl font-bold text-purple-900">
                  {pendingApplications}
                </h3>

                <p className="mt-2 font-semibold text-purple-800">
                  Pending Applications
                </p>

              </Link>

            </div>

          </section>


          {/* Charts */}

          <div className="grid gap-6 xl:grid-cols-3">

            {/* Monthly Growth */}

            <section className="min-w-0 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm xl:col-span-2">

              <h2 className="mb-6 text-lg font-bold text-slate-900">
                Monthly Platform Growth
              </h2>

              <div className="h-80">

                <ResponsiveContainer width="100%" height="100%">

                  <AreaChart data={report.monthly_growth}>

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
                      dataKey="users"
                      name="Users"
                      stroke="#2563eb"
                      fill="#2563eb"
                      fillOpacity={0.08}
                      strokeWidth={2}
                    />

                    <Area
                      type="monotone"
                      dataKey="employers"
                      name="Employers"
                      stroke="#8b5cf6"
                      fill="#8b5cf6"
                      fillOpacity={0.08}
                      strokeWidth={2}
                    />

                    <Area
                      type="monotone"
                      dataKey="jobs"
                      name="Jobs"
                      stroke="#16a34a"
                      fill="#16a34a"
                      fillOpacity={0.08}
                      strokeWidth={2}
                    />

                    <Area
                      type="monotone"
                      dataKey="applications"
                      name="Applications"
                      stroke="#f59e0b"
                      fill="#f59e0b"
                      fillOpacity={0.08}
                      strokeWidth={2}
                    />

                  </AreaChart>

                </ResponsiveContainer>

              </div>

              <Link
                to="/admin/reports"
                className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-blue-700"
              >
                View detailed analytics and data table
                <ArrowRight size={16} />
              </Link>

            </section>


            {/* Application Status */}

            <section className="min-w-0 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

              <h2 className="mb-5 text-lg font-bold text-slate-900">
                Application Status
              </h2>

              {report.application_status.length > 0 ? (

                <div className="h-64">

                  <ResponsiveContainer width="100%" height="100%">

                    <PieChart>

                      <Pie
                        data={report.application_status}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        innerRadius={55}
                        outerRadius={85}
                        paddingAngle={3}
                      >

                        {report.application_status.map((item) => (

                          <Cell
                            key={item.name}
                            fill={
                              STATUS_COLORS[item.name] ||
                              "#64748b"
                            }
                          />

                        ))}

                      </Pie>

                      <Tooltip />

                    </PieChart>

                  </ResponsiveContainer>

                </div>

              ) : (

                <p className="py-16 text-center text-slate-500">
                  No applications available
                </p>

              )}

              <div className="space-y-3">

                {[
                  "pending",
                  "shortlisted",
                  "selected",
                  "rejected"
                ].map((status) => (

                  <div
                    key={status}
                    className="flex items-center justify-between"
                  >

                    <div className="flex items-center gap-2">

                      <span
                        className="h-3 w-3 rounded-full"
                        style={{
                          backgroundColor:
                            STATUS_COLORS[status]
                        }}
                      />

                      <span className="capitalize text-sm text-slate-600">
                        {status}
                      </span>

                    </div>

                    <span className="font-semibold">

                      {report.application_status.find(
                        (item) => item.name === status
                      )?.value || 0}

                    </span>

                  </div>

                ))}

              </div>

            </section>

          </div>


          {/* Recruitment Performance */}

          <div className="grid gap-5 md:grid-cols-2">

            <StatCard
              title="Selected Applications"
              value={summary.selected_candidates}
              icon={CheckCircle}
              color="bg-green-100 text-green-700"
              description="Applications marked as selected"
            />

            <StatCard
              title="Application Selection Rate"
              value={`${summary.selection_rate}%`}
              icon={TrendingUp}
              color="bg-blue-100 text-blue-700"
              description="Selected applications / Total applications"
            />

          </div>


          {/* Recent Activities and Quick Actions */}

          <div className="grid gap-6 xl:grid-cols-2">

            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

              <h2 className="mb-6 text-xl font-bold text-slate-900">
                Recent Activities
              </h2>

              <div className="space-y-4">

                {(report.recent_activities || []).map(
                  (activity, index) => {

                    const Icon =
                      ACTIVITY_ICONS[activity.type] ||
                      Clock;

                    return (

                      <div
                        key={`${activity.type}-${index}`}
                        className="flex items-start gap-4 border-b border-slate-100 pb-4"
                      >

                        <div
                          className={`rounded-xl p-3 ${
                            ACTIVITY_COLORS[activity.type] ||
                            "bg-slate-100 text-slate-700"
                          }`}
                        >

                          <Icon size={20} />

                        </div>

                        <div className="min-w-0 flex-1">

                          <p className="font-semibold text-slate-900">
                            {activity.title}
                          </p>

                          <p className="mt-1 break-words text-sm text-slate-600">
                            {activity.description}
                          </p>

                          <p className="mt-2 text-xs text-slate-400">

                            {new Date(
                              activity.date
                            ).toLocaleDateString("en-IN")}

                          </p>

                        </div>

                      </div>

                    );

                  }
                )}

                {!report.recent_activities?.length && (

                  <p className="py-10 text-center text-slate-500">
                    No recent activities available.
                  </p>

                )}

              </div>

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


          {/* Last Updated */}

          <div className="rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-500">

            Last updated:{" "}

            {new Date(
              report.generated_at
            ).toLocaleString("en-IN")}

          </div>

        </>

      )}

    </div>

  );

}

export default AdminDashboard;