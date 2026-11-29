import { useState, useEffect } from "react";

import {
  Users,
  Building2,
  Briefcase,
  FileText,
  TrendingUp,
  Download,
  RefreshCw,
  LoaderCircle,
  CheckCircle
} from "lucide-react";

import {
  ResponsiveContainer,
  AreaChart,
  Area,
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
import StatCard from "../../components/admin/StatCard";


const COLORS = [
  "#2563eb",
  "#16a34a",
  "#f59e0b",
  "#dc2626",
  "#8b5cf6",
  "#06b6d4"
];


const STATUS_COLORS = {
  pending: "#f59e0b",
  approved: "#16a34a",
  rejected: "#dc2626",
  shortlisted: "#2563eb",
  selected: "#16a34a"
};


// Reusable chart container

function ChartCard({ title, children }) {

  return (

    <section className="min-w-0 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

      <h2 className="mb-6 text-lg font-bold text-slate-900">
        {title}
      </h2>

      {children}

    </section>

  );

}


// Reusable pie chart

function DistributionChart({ data }) {

  if (!data || data.length === 0) {

    return (

      <div className="flex h-72 items-center justify-center text-slate-500">
        No data available
      </div>

    );

  }

  return (

    <>

      <div
        role="img"
        aria-label="Category distribution chart"
        className="h-72"
      >

        <ResponsiveContainer width="100%" height="100%">

          <PieChart>

            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="45%"
              innerRadius={55}
              outerRadius={90}
              paddingAngle={3}
            >

              {data.map((entry, index) => (

                <Cell
                  key={entry.name}
                  fill={
                    STATUS_COLORS[entry.name] ||
                    COLORS[index % COLORS.length]
                  }
                />

              ))}

            </Pie>

            <Tooltip />

            <Legend />

          </PieChart>

        </ResponsiveContainer>

      </div>

      <div className="space-y-2">

        {data.map((entry, index) => (

          <div
            key={entry.name}
            className="flex items-center justify-between rounded-lg bg-slate-50 px-4 py-2"
          >

            <div className="flex items-center gap-2">

              <span
                className="h-3 w-3 rounded-full"
                style={{
                  backgroundColor:
                    STATUS_COLORS[entry.name] ||
                    COLORS[index % COLORS.length]
                }}
              />

              <span className="capitalize text-sm text-slate-700">
                {entry.name}
              </span>

            </div>

            <span className="font-semibold">
              {entry.value}
            </span>

          </div>

        ))}

      </div>

    </>

  );

}


function Reports() {

  const [report, setReport] = useState(null);

  const [loading, setLoading] = useState(true);

  const [downloading, setDownloading] =
    useState(false);

  const [error, setError] = useState("");

  const [message, setMessage] = useState("");

  const [refresh, setRefresh] = useState(0);


  // Fetch analytics

  useEffect(() => {

    const controller = new AbortController();

    const fetchReports = async () => {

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
            "Unable to load analytics."
          );

        }

      } finally {

        if (!controller.signal.aborted) {
          setLoading(false);
        }

      }

    };

    fetchReports();

    return () => controller.abort();

  }, [refresh]);


  // Download CSV report

  const downloadReport = async () => {

    setDownloading(true);
    setError("");
    setMessage("");

    try {

      const response = await api.get(
        "/admin/reports/download",
        {
          responseType: "blob"
        }
      );

      const url = window.URL.createObjectURL(
        new Blob(
          [response.data],
          { type: "text/csv;charset=utf-8;" }
        )
      );

      const link = document.createElement("a");

      link.href = url;

      link.download = "careerbridge_report.csv";

      document.body.appendChild(link);

      link.click();

      link.remove();

      setTimeout(() => {
        window.URL.revokeObjectURL(url);
      }, 1000);

      setMessage("Report download started.");

    } catch {

      setError("Unable to download report.");

    } finally {

      setDownloading(false);

    }

  };


  const summary = report?.summary || {};


  return (

    <div className="space-y-7">

      {/* Page Heading */}

      <div className="flex flex-wrap items-center justify-between gap-4">

        <div>

          <h1 className="text-3xl font-extrabold text-slate-900">
            Reports & Analytics
          </h1>

          <p className="mt-2 text-slate-500">
            Monitor platform performance and recruitment statistics.
          </p>

        </div>

        <div className="flex flex-wrap gap-3">

          <button
            onClick={() =>
              setRefresh((previous) => previous + 1)
            }
            disabled={loading}
            className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >

            <RefreshCw size={18} />
            Refresh

          </button>

          <button
            onClick={downloadReport}
            disabled={downloading || loading || !report}
            className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
          >

            <Download size={18} />

            {downloading
              ? "Downloading..."
              : "Download Report"}

          </button>

        </div>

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
            Loading analytics...
          </p>

        </div>

      ) : report && (

        <>

          {/* Summary Statistics */}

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


          {/* Recruitment Performance */}

          <div className="grid gap-5 md:grid-cols-2">

            <div className="rounded-2xl border border-green-200 bg-green-50 p-6">

              <div className="flex items-center justify-between">

                <p className="font-semibold text-green-800">
                  Selected Applications
                </p>

                <CheckCircle
                  size={28}
                  className="text-green-600"
                />

              </div>

              <h2 className="mt-4 text-4xl font-extrabold text-green-900">

                {summary.selected_candidates}

              </h2>

              <p className="mt-2 text-sm text-green-700">
                Applications marked as selected
              </p>

            </div>


            <div className="rounded-2xl border border-blue-200 bg-blue-50 p-6">

              <div className="flex items-center justify-between">

                <p className="font-semibold text-blue-800">
                  Application Selection Rate
                </p>

                <TrendingUp
                  size={28}
                  className="text-blue-600"
                />

              </div>

              <h2 className="mt-4 text-4xl font-extrabold text-blue-900">

                {summary.selection_rate}%

              </h2>

              <div className="mt-4 h-3 overflow-hidden rounded-full bg-blue-200">

                <div
                  className="h-full rounded-full bg-blue-600"
                  style={{
                    width: `${summary.selection_rate}%`
                  }}
                />

              </div>

              <p className="mt-3 text-sm text-blue-700">
                Selected applications / Total applications
              </p>

            </div>

          </div>


          {/* Monthly Growth */}

          <ChartCard title="Monthly Platform Growth">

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

            <div className="mt-5 overflow-x-auto">

              <table className="w-full text-left text-sm">

                <thead className="bg-slate-100">

                  <tr>

                    {[
                      "Month",
                      "Users",
                      "Employers",
                      "Jobs",
                      "Applications"
                    ].map((heading) => (

                      <th
                        key={heading}
                        className="p-3"
                      >
                        {heading}
                      </th>

                    ))}

                  </tr>

                </thead>

                <tbody>

                  {report.monthly_growth.map((row) => (

                    <tr
                      key={row.month}
                      className="border-b border-slate-100"
                    >

                      <td className="p-3">{row.month}</td>

                      <td className="p-3">{row.users}</td>

                      <td className="p-3">{row.employers}</td>

                      <td className="p-3">{row.jobs}</td>

                      <td className="p-3">{row.applications}</td>

                    </tr>

                  ))}

                </tbody>

              </table>

            </div>

          </ChartCard>


          {/* Distribution Charts */}

          <div className="grid gap-6 xl:grid-cols-2">

            <ChartCard title="Application Status Distribution">

              <DistributionChart
                data={report.application_status}
              />

            </ChartCard>


            <ChartCard title="Employer Verification Status">

              <DistributionChart
                data={report.employer_status}
              />

            </ChartCard>


            <ChartCard title="Job Approval Status">

              <DistributionChart
                data={report.job_status}
              />

            </ChartCard>


            <ChartCard title="Work Mode Distribution">

              <DistributionChart
                data={report.work_modes}
              />

            </ChartCard>

          </div>


          {/* Job Types */}

          <ChartCard title="Employment Type Distribution">

            {report.job_types.length === 0 ? (

              <p className="py-10 text-center text-slate-500">
                No job data available
              </p>

            ) : (

              <>

                <div className="h-72">

                  <ResponsiveContainer width="100%" height="100%">

                    <BarChart data={report.job_types}>

                      <CartesianGrid
                        strokeDasharray="3 3"
                        vertical={false}
                      />

                      <XAxis dataKey="name" />

                      <YAxis allowDecimals={false} />

                      <Tooltip />

                      <Bar
                        dataKey="value"
                        name="Jobs"
                        fill="#2563eb"
                        radius={[8, 8, 0, 0]}
                        maxBarSize={70}
                      />

                    </BarChart>

                  </ResponsiveContainer>

                </div>

                <div className="space-y-2">

                  {report.job_types.map((item) => (

                    <div
                      key={item.name}
                      className="flex justify-between rounded-lg bg-slate-50 p-3"
                    >

                      <span>{item.name}</span>

                      <strong>{item.value}</strong>

                    </div>

                  ))}

                </div>

              </>

            )}

          </ChartCard>


          {/* Report Footer */}

          <div className="rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-500">

            Report generated on:{" "}

            {new Date(
              report.generated_at
            ).toLocaleString("en-IN")}

            <p className="mt-2">
              Statistics are calculated from current database records.
              Refresh to retrieve the latest information.
            </p>

          </div>

        </>

      )}

    </div>

  );

}

export default Reports;