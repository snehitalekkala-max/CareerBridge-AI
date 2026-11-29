import { useState, useEffect } from "react";
import { Outlet, Navigate } from "react-router-dom";
import { LoaderCircle } from "lucide-react";

import AdminSidebar from "./AdminSidebar";
import AdminHeader from "./AdminHeader";
import api from "../../services/api";

function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [authorized, setAuthorized] = useState(false);
  const [admin, setAdmin] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {

    const verifyAdmin = async () => {

      const token = sessionStorage.getItem("adminToken");

      if (!token) {
        setLoading(false);
        return;
      }

      try {

        const response = await api.get("/admin/profile");

        const adminData = response.data.admin;

        if (
          adminData.role === "admin" &&
          adminData.is_active
        ) {

          setAdmin(adminData);
          setAuthorized(true);

        } else {

          sessionStorage.removeItem("adminToken");
          sessionStorage.removeItem("adminData");
          setAuthorized(false);

        }

      } catch (err) {

        if ([401, 403, 422].includes(err.response?.status)) {

          sessionStorage.removeItem("adminToken");
          sessionStorage.removeItem("adminData");
          setAuthorized(false);

        } else {

          setError("Unable to verify your session. Please check the backend connection.");

        }

      } finally {

        setLoading(false);

      }

    };

    verifyAdmin();

  }, []);

  if (loading) {
    return (
      <div
        role="status"
        className="flex min-h-screen flex-col items-center justify-center bg-slate-100"
      >
        <LoaderCircle
          size={45}
          className="animate-spin text-blue-600"
        />

        <p className="mt-4 font-medium text-slate-600">
          Verifying administrator access...
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <main id="main-content" className="p-10 text-center">
        <p role="alert" className="text-red-700">
          {error}
        </p>

        <button
          onClick={() => window.location.reload()}
          className="mt-5 rounded-xl bg-blue-600 px-6 py-3 text-white"
        >
          Try Again
        </button>
      </main>
    );
  }

  if (!authorized) {
    return <Navigate to="/login/admin" replace />;
  }

  return (
    <div className="min-h-screen bg-slate-100">

      <AdminSidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="min-w-0 lg:ml-64">

        <AdminHeader
          admin={admin}
          onMenuClick={() => setSidebarOpen(true)}
        />

        <main
          id="main-content"
          tabIndex={-1}
          className="p-5 sm:p-8"
        >
          <Outlet />
        </main>

      </div>

    </div>
  );
}

export default AdminLayout;