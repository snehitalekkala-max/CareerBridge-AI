
import { useEffect, useState } from "react";

import {
  Outlet,
  useNavigate
} from "react-router-dom";

import { LoaderCircle } from "lucide-react";

import api from "../../services/api";

import UserSidebar from "./UserSidebar";
import UserHeader from "./UserHeader";


export default function UserLayout() {

  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [retry, setRetry] = useState(0);

  useEffect(() => {

    const controller = new AbortController();

    const verifyUser = async () => {

      const token = sessionStorage.getItem("userToken");

      if (!token) {

        navigate("/login/user", { replace: true });

        return;

      }

      setLoading(true);
      setError("");

      try {

        const response = await api.get("/user/profile", {
          signal: controller.signal
        });

        setUser(response.data.user);

        sessionStorage.setItem(
          "userData",
          JSON.stringify(response.data.user)
        );

      } catch (err) {

        if (err.code === "ERR_CANCELED") return;

        if ([401, 403, 404, 422].includes(err.response?.status)) {

          sessionStorage.removeItem("userToken");
          sessionStorage.removeItem("userData");

          navigate("/login/user", { replace: true });

        } else {

          setError("Unable to connect to the server.");

        }

      } finally {

        if (!controller.signal.aborted) {
          setLoading(false);
        }

      }

    };

    verifyUser();

    return () => controller.abort();

  }, [navigate, retry]);

  useEffect(() => {

    const handleEscape = (event) => {

      if (event.key === "Escape") {
        setSidebarOpen(false);
      }

    };

    window.addEventListener("keydown", handleEscape);

    return () => {
      window.removeEventListener("keydown", handleEscape);
    };

  }, []);

  const handleLogout = () => {

    if (!window.confirm("Are you sure you want to logout?")) {
      return;
    }

    sessionStorage.removeItem("userToken");
    sessionStorage.removeItem("userData");

    navigate("/login/user", { replace: true });

  };

  if (loading) {

    return (

      <main
        id="main-content"
        role="status"
        className="min-h-screen flex flex-col items-center justify-center gap-4 bg-slate-100"
      >

        <LoaderCircle
          size={38}
          className="animate-spin text-blue-600"
        />

        <p className="text-slate-600">
          Loading Job Seeker Portal...
        </p>

      </main>

    );

  }

  if (error) {

    return (

      <main
        id="main-content"
        className="min-h-screen flex flex-col items-center justify-center gap-4 bg-slate-100"
      >

        <p role="alert" className="text-red-600">
          {error}
        </p>

        <button
          onClick={() => setRetry(value => value + 1)}
          className="bg-blue-600 text-white px-6 py-3 rounded-xl"
        >
          Retry
        </button>

      </main>

    );

  }

  if (!user) return null;

  return (

    <div className="min-h-screen bg-slate-100">

      <UserSidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onLogout={handleLogout}
      />

      <div className="lg:ml-64 min-h-screen">

        <UserHeader
          user={user}
          menuOpen={sidebarOpen}
          onMenuClick={() => setSidebarOpen(true)}
        />

        <main
          id="main-content"
          className="p-4 md:p-7"
        >

          <Outlet context={{ user, setUser }} />

        </main>

      </div>

    </div>

  );

}
