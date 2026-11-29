import {
  Users,
  Building2,
  Briefcase,
  FileText
} from "lucide-react";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from "recharts";

import StatCard from "../../components/admin/StatCard";

const growthData = [
  { month: "Jan", users: 120, applications: 80 },
  { month: "Feb", users: 180, applications: 110 },
  { month: "Mar", users: 160, applications: 140 },
  { month: "Apr", users: 240, applications: 180 },
  { month: "May", users: 290, applications: 210 },
  { month: "Jun", users: 350, applications: 236 }
];

const applicationData = [
  { name: "Pending", value: 420 },
  { name: "Shortlisted", value: 250 },
  { name: "Selected", value: 186 },
  { name: "Rejected", value: 100 }
];

const COLORS = [
  "#f59e0b",
  "#2563eb",
  "#16a34a",
  "#ef4444"
];

const activities = [
  {
    id: 1,
    activity: "New employer registration",
    name: "Tech Solutions",
    type: "Employer",
    status: "Pending"
  },
  {
    id: 2,
    activity: "New job posted",
    name: "Python Developer",
    type: "Job",
    status: "Approved"
  },
  {
    id: 3,
    activity: "New user registration",
    name: "Sample User",
    type: "User",
    status: "Active"
  },
  {
    id: 4,
    activity: "New job application",
    name: "Data Analyst",
    type: "Application",
    status: "Pending"
  }
];

const statusStyles = {
  Pending: "bg-amber-100 text-amber-800",
  Approved: "bg-green-100 text-green-800",
  Active: "bg-blue-100 text-blue-800"
};

function AdminDashboard() {
  return (
    <div className="space-y-8">

      {/* Welcome Section */}

      <section className="rounded-2xl bg-linear-to-r from-blue-700 to-indigo-700 p-8 text-white">

        <h1 className="text-3xl font-extrabold">
          Welcome, Admin!
        </h1>

        <p className="mt-3 text-blue-100">
          Monitor and manage your inclusive
          employment platform from one place.
        </p>

        <p className="mt-4 text-sm text-blue-100">
          Dashboard preview — sample data
        </p>

      </section>

      {/* Statistics */}

      <section
        aria-label="Platform statistics"
        className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4"
      >

        <StatCard
          title="Total Users"
          value="1,248"
          icon={Users}
          color="bg-blue-100 text-blue-700"
          description="Registered job seekers"
        />

        <StatCard
          title="Total Employers"
          value="86"
          icon={Building2}
          color="bg-violet-100 text-violet-700"
          description="Registered employers"
        />

        <StatCard
          title="Active Jobs"
          value="324"
          icon={Briefcase}
          color="bg-green-100 text-green-700"
          description="Available opportunities"
        />

        <StatCard
          title="Applications"
          value="956"
          icon={FileText}
          color="bg-orange-100 text-orange-700"
          description="Total job applications"
        />

      </section>

      {/* Charts */}

      <section className="grid gap-6 xl:grid-cols-3">

        <article className="min-w-0 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm xl:col-span-2">

          <h2 className="text-xl font-bold text-slate-900">
            Platform Growth
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            Monthly user registrations and applications
          </p>

          <div className="mt-6 h-80">

            <ResponsiveContainer
              width="100%"
              height="100%"
            >

              <BarChart data={growthData}>

                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                />

                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Legend />

                <Bar
                  dataKey="users"
                  name="Users"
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

          <details className="mt-4 text-sm text-slate-700">
            <summary className="cursor-pointer font-medium">
              View chart data
            </summary>

            <table className="mt-3 w-full text-left">
              <thead>
                <tr>
                  <th>Month</th>
                  <th>Users</th>
                  <th>Applications</th>
                </tr>
              </thead>

              <tbody>
                {growthData.map((row) => (
                  <tr key={row.month}>
                    <td>{row.month}</td>
                    <td>{row.users}</td>
                    <td>{row.applications}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </details>

        </article>

        {/* Application Status */}

        <article className="min-w-0 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

          <h2 className="text-xl font-bold text-slate-900">
            Application Status
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            Distribution of job applications
          </p>

          <div className="mt-5 h-64">

            <ResponsiveContainer
              width="100%"
              height="100%"
            >

              <PieChart>

                <Pie
                  data={applicationData}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={55}
                  outerRadius={85}
                  paddingAngle={4}
                >

                  {applicationData.map((entry, index) => (
                    <Cell
                      key={entry.name}
                      fill={COLORS[index]}
                    />
                  ))}

                </Pie>

                <Tooltip />

              </PieChart>

            </ResponsiveContainer>

          </div>

          <div className="space-y-3">

            {applicationData.map((item, index) => (
              <div
                key={item.name}
                className="flex items-center justify-between"
              >

                <span className="flex items-center gap-2 text-sm text-slate-600">

                  <span
                    className="h-3 w-3 rounded-full"
                    style={{
                      backgroundColor: COLORS[index]
                    }}
                  />

                  {item.name}

                </span>

                <span className="font-semibold">
                  {item.value}
                </span>

              </div>
            ))}

          </div>

        </article>

      </section>

      {/* Recent Activities */}

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

        <h2 className="text-xl font-bold text-slate-900">
          Recent Activities
        </h2>

        <p className="mt-2 text-sm text-slate-500">
          Latest sample platform activities
        </p>

        <div className="mt-6 overflow-x-auto">

          <table className="w-full text-left text-sm">

            <thead className="bg-slate-100 text-slate-600">

              <tr>
                <th className="p-4">Activity</th>
                <th className="p-4">Name</th>
                <th className="p-4">Type</th>
                <th className="p-4">Status</th>
              </tr>

            </thead>

            <tbody>

              {activities.map((item) => (
                <tr
                  key={item.id}
                  className="border-b border-slate-100 hover:bg-slate-50"
                >

                  <td className="p-4 font-medium text-slate-800">
                    {item.activity}
                  </td>

                  <td className="p-4 text-slate-600">
                    {item.name}
                  </td>

                  <td className="p-4 text-slate-600">
                    {item.type}
                  </td>

                  <td className="p-4">

                    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[item.status]}`}>
                      {item.status}
                    </span>

                  </td>

                </tr>
              ))}

            </tbody>

          </table>

        </div>

      </section>

    </div>
  );
}

export default AdminDashboard;