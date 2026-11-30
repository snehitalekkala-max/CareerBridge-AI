import { useState, useEffect } from "react";

import {
  Outlet,
  useNavigate
} from "react-router-dom";

import {
  LoaderCircle,
  RefreshCw
} from "lucide-react";

import EmployerSidebar from "./EmployerSidebar";
import EmployerHeader from "./EmployerHeader";

import api from "../../services/api";


function EmployerLayout() {

  const navigate = useNavigate();

  const [employer, setEmployer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [error, setError] = useState("");
  const [refresh, setRefresh] = useState(0);


  useEffect(() => {

    const controller = new AbortController();

    const verifyEmployer = async () => {

      setLoading(true);
      setError("");

      const token = sessionStorage.getItem(
        "employerToken"
      );

      if (!token) {

        navigate("/login/employer", {
          replace: true
        });

        return;

      }

      try {

        const response = await api.get(
          "/employer/profile",
          {
            signal: controller.signal
          }
        );

        const data = response.data.employer;

        if (
          data.role !== "employer" ||
          !data.is_active ||
          data.verification_status !== "approved"
        ) {

          sessionStorage.removeItem("employerToken");
          sessionStorage.removeItem("employerData");

          navigate("/login/employer", {
            replace: true
          });

          return;

        }

        setEmployer(data);

        sessionStorage.setItem(
          "employerData",
          JSON.stringify(data)
        );

      } catch (err) {

        if (controller.signal.aborted) return;

        if ([401, 403, 404, 422].includes(
          err.response?.status
        )) {

          sessionStorage.removeItem("employerToken");
          sessionStorage.removeItem("employerData");

          navigate("/login/employer", {
            replace: true
          });

        } else {

          setError(
            "Unable to verify employer account. Please try again."
          );

        }

      } finally {

        if (!controller.signal.aborted) {
          setLoading(false);
        }

      }

    };

    verifyEmployer();

    return () => controller.abort();

  }, [navigate, refresh]);


  useEffect(() => {

    const handleKeyDown = (event) => {

      if (event.key === "Escape") {
        setSidebarOpen(false);
      }

    };

    window.addEventListener(
      "keydown",
      handleKeyDown
    );

    return () => window.removeEventListener(
      "keydown",
      handleKeyDown
    );

  }, []);


  const logout = () => {

    if (!window.confirm(
      "Are you sure you want to logout?"
    )) return;

    sessionStorage.removeItem("employerToken");
    sessionStorage.removeItem("employerData");

    navigate("/login/employer", {
      replace: true
    });

  };


  if (loading) {

    return (

      <div
        role="status"
        className="flex min-h-screen flex-col items-center justify-center bg-slate-100"
      >

        <LoaderCircle
          size={42}
          className="animate-spin text-blue-600"
        />

        <p className="mt-4 text-slate-600">
          Verifying employer account...
        </p>

      </div>

    );

  }


  if (error) {

    return (

      <div className="flex min-h-screen flex-col items-center justify-center bg-slate-100 p-6">

        <p role="alert" className="text-red-700">
          {error}
        </p>

        <button
          onClick={() =>
            setRefresh((previous) => previous + 1)
          }
          className="mt-5 flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-white"
        >

          <RefreshCw size={18} />

          Retry

        </button>

      </div>

    );

  }


  if (!employer) return null;


  return (

    <div className="min-h-screen bg-slate-100">

      <EmployerSidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onLogout={logout}
      />

      <div className="min-w-0 lg:ml-64">

        <EmployerHeader
          employer={employer}
          onMenuClick={() => setSidebarOpen(true)}
          isSidebarOpen={sidebarOpen}
        />

        <main
          id="main-content"
          className="p-5 sm:p-7"
        >

          <Outlet context={{ employer, setEmployer }} />

        </main>

      </div>

    </div>

  );

}

export default EmployerLayout;