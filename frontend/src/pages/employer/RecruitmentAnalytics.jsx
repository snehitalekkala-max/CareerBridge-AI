
import { useEffect, useState } from "react";

import {
  Briefcase,
  Users,
  UserCheck,
  TrendingUp,
  Download,
  RefreshCw,
  LoaderCircle,
  CheckCircle,
  Clock,
  UserX
} from "lucide-react";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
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


const STATUS_COLORS = {
  Pending: "#f59e0b",
  Shortlisted: "#2563eb",
  Selected: "#16a34a",
  Rejected: "#ef4444",
  Approved: "#16a34a"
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

        <p className="text-sm text-slate-600">
          {title}
        </p>

        <div className={`rounded-xl p-3 ${color}`}>
          <Icon size={22} />
        </div>

      </div>

      <h2 className="mt-4 text-3xl font-bold text-slate-900">
        {value}
      </h2>

      <p className="mt-2 text-xs text-slate-500">
        {description}
      </p>

    </div>
  );
}


function DistributionChart({ title, data }) {

  const total = data.reduce(
    (sum, item) => sum + item.value,
    0
  );

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

      <h2 className="text-lg font-bold text-slate-900">
        {title}
      </h2>

      {total > 0 ? (

        <div className="mt-5 h-64">

          <ResponsiveContainer width="100%" height="100%">

            <PieChart>

              <Pie
                data={data.filter(item => item.value > 0)}
                dataKey="value"
                nameKey="name"
                innerRadius={55}
                outerRadius={90}
                paddingAngle={3}
              >

                {data
                  .filter(item => item.value > 0)
                  .map(item => (

                    <Cell
                      key={item.name}
                      fill={STATUS_COLORS[item.name] || "#64748b"}
                    />

                  ))}

              </Pie>

              <Tooltip />

            </PieChart>

          </ResponsiveContainer>

        </div>

      ) : (

        <div className="flex h-64 items-center justify-center text-slate-500">
          No records available
        </div>

      )}

      <div className="space-y-3">

        {data.map(item => (

          <div
            key={item.name}
            className="flex items-center justify-between text-sm"
          >

            <div className="flex items-center gap-2">

              <span
                className="h-3 w-3 rounded-full"
                style={{
                  backgroundColor: STATUS_COLORS[item.name] || "#64748b"
                }}
              />

              <span>{item.name}</span>

            </div>

            <span className="font-semibold">

              {item.value}

              <span className="ml-2 font-normal text-slate-500">

                ({total
                  ? ((item.value / total) * 100).toFixed(1)
                  : 0}%)

              </span>

            </span>

          </div>

        ))}

      </div>

    </section>
  );
}


function RecruitmentAnalytics() {

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState("");
  const [downloadError, setDownloadError] = useState("");
  const [refresh, setRefresh] = useState(0);


  useEffect(() => {

    const controller = new AbortController();

    async function fetchAnalytics() {

      setLoading(true);
      setError("");

      try {

        const response = await api.get(
          "/employer/analytics",
          { signal: controller.signal }
        );

        setData(response.data);

      } catch (err) {

        if (!controller.signal.aborted) {

          setError(
            err.response?.data?.message ||
            "Unable to load recruitment analytics."
          );

        }

      } finally {

        if (!controller.signal.aborted) {
          setLoading(false);
        }

      }

    }

    fetchAnalytics();

    return () => controller.abort();

  }, [refresh]);


  async function downloadReport() {

    setDownloading(true);
    setDownloadError("");

    try {

      const response = await api.get(
        "/employer/analytics/download",
        { responseType: "blob" }
      );

      const url = URL.createObjectURL(response.data);

      const link = document.createElement("a");

      link.href = url;
      link.download = "careerbridge_recruitment_report.csv";

      document.body.appendChild(link);

      link.click();
      link.remove();

      setTimeout(() => URL.revokeObjectURL(url), 1000);

    } catch {

      setDownloadError(
        "Unable to download the recruitment report."
      );

    } finally {

      setDownloading(false);

    }

  }


  const summary = data?.summary;


  return (

    <div className="space-y-6">

      {/* Page Header */}

      <div className="flex flex-wrap items-center justify-between gap-4">

        <div>

          <h1 className="text-3xl font-bold text-slate-900">
            Recruitment Analytics
          </h1>

          <p className="mt-2 text-slate-500">
            Monitor recruitment performance and application trends.
          </p>

        </div>

        <div className="flex flex-wrap gap-3">

          <button
            onClick={() => setRefresh(value => value + 1)}
            disabled={loading}
            className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >

            <RefreshCw
              size={17}
              className={loading ? "animate-spin" : ""}
            />

            Refresh

          </button>

          <button
            onClick={downloadReport}
            disabled={downloading || loading || !data || Boolean(error)}
            className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
          >

            {downloading
              ? <LoaderCircle size={18} className="animate-spin" />
              : <Download size={18} />
            }

            {downloading ? "Downloading..." : "Download Report"}

          </button>

        </div>

      </div>


      {/* Welcome Banner */}

      <div className="rounded-2xl bg-gradient-to-r from-blue-700 to-indigo-600 p-7 text-white">

        <TrendingUp size={34} />

        <h2 className="mt-4 text-2xl font-bold">
          Recruitment Performance Overview
        </h2>

        <p className="mt-2 max-w-2xl text-blue-100">
          Understand your hiring activities, track application
          outcomes and make informed recruitment decisions.
        </p>

      </div>


      {downloadError && (

        <div
          role="alert"
          className="rounded-xl bg-red-100 p-4 text-red-700"
        >
          {downloadError}
        </div>

      )}


      {loading ? (

        <div
          role="status"
          className="flex items-center justify-center gap-3 rounded-2xl bg-white p-16 text-slate-600"
        >

          <LoaderCircle className="animate-spin" />

          Loading recruitment analytics...

        </div>

      ) : error ? (

        <div
          role="alert"
          className="rounded-xl bg-red-100 p-5 text-red-700"
        >
          {error}
        </div>

      ) : summary && (

        <>

          {/* Summary Cards */}

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">

            <StatCard
              title="Total Jobs"
              value={summary.total_jobs}
              icon={Briefcase}
              color="bg-blue-100 text-blue-600"
              description="All recruitment postings"
            />

            <StatCard
              title="Active Jobs"
              value={summary.active_jobs}
              icon={CheckCircle}
              color="bg-green-100 text-green-600"
              description="Approved and open jobs"
            />

            <StatCard
              title="Total Applications"
              value={summary.total_applications}
              icon={Users}
              color="bg-purple-100 text-purple-600"
              description="Applications received"
            />

            <StatCard
              title="Selected Applications"
              value={summary.selected}
              icon={UserCheck}
              color="bg-emerald-100 text-emerald-600"
              description="Applications marked as selected"
            />

            <StatCard
              title="Pending Applications"
              value={summary.pending}
              icon={Clock}
              color="bg-amber-100 text-amber-600"
              description="Awaiting review"
            />

            <StatCard
              title="Shortlisted"
              value={summary.shortlisted}
              icon={UserCheck}
              color="bg-indigo-100 text-indigo-600"
              description="Currently shortlisted applications"
            />

            <StatCard
              title="Rejected"
              value={summary.rejected}
              icon={UserX}
              color="bg-red-100 text-red-600"
              description="Applications marked as rejected"
            />

            <StatCard
              title="Selection Rate"
              value={`${summary.selection_rate}%`}
              icon={TrendingUp}
              color="bg-teal-100 text-teal-600"
              description="Selected / total applications"
            />

          </div>


          {/* Recruitment Trends */}

          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

            <h2 className="text-xl font-bold text-slate-900">
              Monthly Recruitment Trends
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Job postings and applications over the last six months.
            </p>

            <div className="mt-6 h-80">

              <ResponsiveContainer width="100%" height="100%">

                <BarChart data={data.monthly_trends}>

                  <CartesianGrid strokeDasharray="3 3" />

                  <XAxis dataKey="month" fontSize={12} />

                  <YAxis allowDecimals={false} />

                  <Tooltip />

                  <Legend />

                  <Bar
                    dataKey="jobs"
                    name="Job Postings"
                    fill="#2563eb"
                    radius={[5, 5, 0, 0]}
                  />

                  <Bar
                    dataKey="applications"
                    name="Applications"
                    fill="#8b5cf6"
                    radius={[5, 5, 0, 0]}
                  />

                </BarChart>

              </ResponsiveContainer>

            </div>

            <details className="mt-4 text-sm">

              <summary className="cursor-pointer font-medium text-blue-600">
                View monthly data table
              </summary>

              <div className="mt-3 overflow-x-auto">

                <table className="w-full text-left">

                  <thead className="bg-slate-50">

                    <tr>
                      <th scope="col" className="p-3">Month</th>
                      <th scope="col" className="p-3">Jobs</th>
                      <th scope="col" className="p-3">Applications</th>
                    </tr>

                  </thead>

                  <tbody>

                    {data.monthly_trends.map(item => (

                      <tr key={item.month} className="border-t">

                        <td className="p-3">{item.month}</td>
                        <td className="p-3">{item.jobs}</td>
                        <td className="p-3">{item.applications}</td>

                      </tr>

                    ))}

                  </tbody>

                </table>

              </div>

            </details>

          </section>


          {/* Distribution Charts */}

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">

            <DistributionChart
              title="Application Status Distribution"
              data={data.application_status}
            />

            <DistributionChart
              title="Job Approval Distribution"
              data={data.job_status}
            />

          </div>


          {/* Recruitment Rates */}

          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

            <h2 className="text-xl font-bold text-slate-900">
              Recruitment Outcome Rates
            </h2>

            <div className="mt-6 space-y-6">

              <div>

                <div className="mb-2 flex justify-between">

                  <span className="text-slate-600">
                    Selection Rate
                  </span>

                  <span className="font-bold text-green-600">
                    {summary.selection_rate}%
                  </span>

                </div>

                <div
                  role="progressbar"
                  aria-label="Selection rate"
                  aria-valuenow={summary.selection_rate}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  className="h-3 overflow-hidden rounded-full bg-slate-200"
                >

                  <div
                    className="h-full rounded-full bg-green-500"
                    style={{ width: `${summary.selection_rate}%` }}
                  />

                </div>

              </div>

              <div>

                <div className="mb-2 flex justify-between">

                  <span className="text-slate-600">
                    Current Shortlist Rate
                  </span>

                  <span className="font-bold text-blue-600">
                    {summary.shortlist_rate}%
                  </span>

                </div>

                <div
                  role="progressbar"
                  aria-label="Current shortlist rate"
                  aria-valuenow={summary.shortlist_rate}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  className="h-3 overflow-hidden rounded-full bg-slate-200"
                >

                  <div
                    className="h-full rounded-full bg-blue-500"
                    style={{ width: `${summary.shortlist_rate}%` }}
                  />

                </div>

              </div>

            </div>

            <p className="mt-5 text-xs text-slate-500">
              Rates are calculated using current application statuses.
              Selected applications do not necessarily represent completed hires.
            </p>

          </section>


          {/* Job-wise Analysis */}

          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

            <div className="p-6">

              <h2 className="text-xl font-bold text-slate-900">
                Job-wise Recruitment Analysis
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Application performance for individual job postings.
              </p>

            </div>

            {data.job_analysis.length === 0 ? (

              <div className="p-12 text-center text-slate-500">
                No job postings available.
              </div>

            ) : (

              <div className="overflow-x-auto">

                <table className="w-full min-w-[850px] text-left text-sm">

                  <thead className="bg-slate-50 text-slate-600">

                    <tr>

                      {[
                        "Job Title",
                        "Vacancies",
                        "Applications",
                        "Pending",
                        "Shortlisted",
                        "Selected",
                        "Rejected",
                        "Selection Rate"
                      ].map(heading => (

                        <th
                          key={heading}
                          scope="col"
                          className="p-4 font-semibold"
                        >
                          {heading}
                        </th>

                      ))}

                    </tr>

                  </thead>

                  <tbody>

                    {data.job_analysis.map(job => (

                      <tr
                        key={job.id}
                        className="border-t border-slate-100 hover:bg-slate-50"
                      >

                        <td className="p-4">

                          <p className="font-semibold text-slate-900">
                            {job.title}
                          </p>

                          <p className="mt-1 capitalize text-xs text-slate-500">
                            {job.status}
                          </p>

                        </td>

                        <td className="p-4">{job.vacancies}</td>

                        <td className="p-4 font-semibold text-blue-600">
                          {job.applications}
                        </td>

                        <td className="p-4">{job.pending}</td>

                        <td className="p-4">{job.shortlisted}</td>

                        <td className="p-4 text-green-600">
                          {job.selected}
                        </td>

                        <td className="p-4 text-red-600">
                          {job.rejected}
                        </td>

                        <td className="p-4 font-semibold">
                          {job.selection_rate}%
                        </td>

                      </tr>

                    ))}

                  </tbody>

                </table>

              </div>

            )}

          </section>


          {/* Last Updated */}

          <div className="rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-500">

            Last updated:{" "}

            {new Date(data.generated_at).toLocaleString()}

          </div>

        </>

      )}

    </div>

  );

}

export default RecruitmentAnalytics;
