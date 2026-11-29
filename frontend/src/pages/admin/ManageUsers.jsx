import { useState, useEffect } from "react";

import {
  Users,
  UserCheck,
  UserX,
  Search,
  Eye,
  X,
  RefreshCw,
  LoaderCircle
} from "lucide-react";

import api from "../../services/api";
import StatCard from "../../components/admin/StatCard";

function ManageUsers() {

  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [selectedUser, setSelectedUser] = useState(null);
  const [updating, setUpdating] = useState(null);
  const [refresh, setRefresh] = useState(0);

  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    inactive: 0
  });

  useEffect(() => {

    const controller = new AbortController();

    const fetchUsers = async () => {

      setLoading(true);
      setError("");

      try {

        const response = await api.get("/admin/users", {
          params: {
            search,
            status
          },
          signal: controller.signal
        });

        setUsers(response.data.users);

        setStats({
          total: response.data.total,
          active: response.data.active,
          inactive: response.data.inactive
        });

      } catch (err) {

        if (!controller.signal.aborted) {
          setError(
            err.response?.data?.message ||
            "Unable to load users."
          );
        }

      } finally {

        if (!controller.signal.aborted) {
          setLoading(false);
        }

      }

    };

    const timer = setTimeout(fetchUsers, 300);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };

  }, [search, status, refresh]);


  const updateStatus = async (user) => {

    const action = user.is_active
      ? "deactivate"
      : "activate";

    const confirmed = window.confirm(
      `Are you sure you want to ${action} ${user.name}?`
    );

    if (!confirmed) return;

    setUpdating(user.id);
    setError("");
    setMessage("");

    try {

      const response = await api.patch(
        `/admin/users/${user.id}/status`,
        {
          is_active: !user.is_active
        }
      );

      setMessage(response.data.message);
      setRefresh((previous) => previous + 1);

    } catch (err) {

      setError(
        err.response?.data?.message ||
        "Unable to update user status."
      );

    } finally {

      setUpdating(null);

    }

  };


  const viewUser = async (id) => {

    setError("");

    try {

      const response = await api.get(
        `/admin/users/${id}`
      );

      setSelectedUser(response.data.user);

    } catch (err) {

      setError(
        err.response?.data?.message ||
        "Unable to load user profile."
      );

    }

  };


  const formatDate = (date) => {

    if (!date) return "Not available";

    return new Date(date).toLocaleDateString("en-IN");

  };


  return (

    <div className="space-y-7">

      {/* Page Heading */}

      <div className="flex flex-wrap items-center justify-between gap-4">

        <div>

          <h1 className="text-3xl font-extrabold text-slate-900">
            Manage Users
          </h1>

          <p className="mt-2 text-slate-500">
            View and manage registered job seekers.
          </p>

        </div>

        <button
          onClick={() => setRefresh((previous) => previous + 1)}
          className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 font-medium text-slate-700 hover:bg-slate-50"
        >
          <RefreshCw size={18} />
          Refresh
        </button>

      </div>


      {/* Statistics */}

      <div className="grid gap-6 md:grid-cols-3">

        <StatCard
          title="Total Users"
          value={stats.total}
          icon={Users}
          color="bg-blue-100 text-blue-700"
          description="Registered job seekers"
        />

        <StatCard
          title="Active Users"
          value={stats.active}
          icon={UserCheck}
          color="bg-green-100 text-green-700"
          description="Active user accounts"
        />

        <StatCard
          title="Inactive Users"
          value={stats.inactive}
          icon={UserX}
          color="bg-red-100 text-red-700"
          description="Deactivated accounts"
        />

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


      {/* User Table */}

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

        <h2 className="text-xl font-bold text-slate-900">
          Registered Users
        </h2>

        <div className="my-6 flex flex-col gap-4 md:flex-row">

          <div className="flex flex-1 items-center gap-3 rounded-xl border border-slate-300 px-4">

            <Search
              size={20}
              className="text-slate-400"
            />

            <input
              type="search"
              aria-label="Search users"
              placeholder="Search by name, email or skills..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-transparent py-3 outline-none"
            />

          </div>

          <select
            aria-label="Filter account status"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="rounded-xl border border-slate-300 bg-white px-5 py-3"
          >

            <option value="all">All Users</option>
            <option value="active">Active Users</option>
            <option value="inactive">Inactive Users</option>

          </select>

        </div>


        {loading ? (

          <div
            role="status"
            className="flex flex-col items-center py-16"
          >

            <LoaderCircle
              size={35}
              className="animate-spin text-blue-600"
            />

            <p className="mt-3 text-slate-500">
              Loading users...
            </p>

          </div>

        ) : users.length === 0 ? (

          <div className="py-16 text-center">

            <Users
              size={45}
              className="mx-auto text-slate-300"
            />

            <p className="mt-4 font-semibold text-slate-700">
              No users found
            </p>

          </div>

        ) : (

          <div className="overflow-x-auto">

            <table className="w-full whitespace-nowrap text-left text-sm">

              <thead className="bg-slate-100 text-slate-600">

                <tr>
                  <th className="p-4">User</th>
                  <th className="p-4">Location</th>
                  <th className="p-4">Joined Date</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Actions</th>
                </tr>

              </thead>

              <tbody>

                {users.map((user) => (

                  <tr
                    key={user.id}
                    className="border-b border-slate-100 hover:bg-slate-50"
                  >

                    <td className="p-4">

                      <div className="flex items-center gap-3">

                        <div className="flex h-11 w-11 items-center justify-center rounded-full bg-blue-100 font-bold text-blue-700">
                          {user.name.charAt(0).toUpperCase()}
                        </div>

                        <div>

                          <p className="font-semibold text-slate-900">
                            {user.name}
                          </p>

                          <p className="text-xs text-slate-500">
                            {user.email}
                          </p>

                        </div>

                      </div>

                    </td>

                    <td className="p-4 text-slate-600">
                      {user.location || "Not provided"}
                    </td>

                    <td className="p-4 text-slate-600">
                      {formatDate(user.created_at)}
                    </td>

                    <td className="p-4">

                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          user.is_active
                            ? "bg-green-100 text-green-800"
                            : "bg-red-100 text-red-800"
                        }`}
                      >
                        {user.is_active ? "Active" : "Inactive"}
                      </span>

                    </td>

                    <td className="p-4">

                      <div className="flex items-center gap-2">

                        <button
                          onClick={() => viewUser(user.id)}
                          aria-label={`View ${user.name}`}
                          className="rounded-lg bg-blue-50 p-2 text-blue-700 hover:bg-blue-100"
                        >
                          <Eye size={19} />
                        </button>

                        <button
                          disabled={updating !== null}
                          onClick={() => updateStatus(user)}
                          className={`rounded-lg px-3 py-2 text-xs font-semibold disabled:opacity-50 ${
                            user.is_active
                              ? "bg-red-50 text-red-700 hover:bg-red-100"
                              : "bg-green-50 text-green-700 hover:bg-green-100"
                          }`}
                        >

                          {updating === user.id
                            ? "Updating..."
                            : user.is_active
                              ? "Deactivate"
                              : "Activate"}

                        </button>

                      </div>

                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

          </div>

        )}

      </section>


      {/* User Profile */}

      {selectedUser && (

        <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">

          <div className="mb-6 flex items-center justify-between">

            <h2 className="text-2xl font-bold text-slate-900">
              User Profile
            </h2>

            <button
              onClick={() => setSelectedUser(null)}
              aria-label="Close user profile"
              className="rounded-lg p-2 hover:bg-slate-100"
            >
              <X size={23} />
            </button>

          </div>

          <div className="mb-7 flex items-center gap-4">

            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-blue-100 text-2xl font-bold text-blue-700">
              {selectedUser.name.charAt(0).toUpperCase()}
            </div>

            <div>

              <h3 className="text-xl font-bold">
                {selectedUser.name}
              </h3>

              <p className="text-slate-500">
                {selectedUser.email}
              </p>

            </div>

          </div>

          <div className="grid gap-4 sm:grid-cols-2">

            {[
              ["Phone", selectedUser.phone],
              ["Location", selectedUser.location],
              ["Education", selectedUser.education],
              ["Experience", selectedUser.experience],
              ["Skills", selectedUser.skills],
              ["Joined Date", formatDate(selectedUser.created_at)],
              ["Status", selectedUser.is_active ? "Active" : "Inactive"]
            ].map(([label, value]) => (

              <div
                key={label}
                className="rounded-xl bg-slate-50 p-4"
              >

                <p className="text-sm font-medium text-slate-500">
                  {label}
                </p>

                <p className="mt-2 font-semibold text-slate-800">
                  {value || "Not provided"}
                </p>

              </div>

            ))}

          </div>

        </div>

      )}

    </div>

  );

}

export default ManageUsers;