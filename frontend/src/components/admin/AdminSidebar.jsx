import {
  LayoutDashboard,
  Users,
  Building2,
  Briefcase,
  FileText,
  ChartNoAxesCombined,
  Settings,
  LogOut,
  ShieldCheck,
  X
} from "lucide-react";

import {
  NavLink,
  useNavigate
} from "react-router-dom";

const menuItems = [
  {
    name: "Dashboard",
    icon: LayoutDashboard,
    path: "/admin/dashboard"
  },
  {
    name: "Manage Users",
    icon: Users,
    path: "/admin/users"
  },
  {
    name: "Manage Employers",
    icon: Building2,
    path: "/admin/employers"
  },
  {
    name: "Manage Jobs",
    icon: Briefcase,
    path: "/admin/jobs"
  },
  {
    name: "Applications",
    icon: FileText,
    path: "/admin/applications"
  },
  {
    name: "Reports & Analytics",
    icon: ChartNoAxesCombined,
    path: "/admin/reports"
  },
  {
    name: "Settings",
    icon: Settings,
    path: "/admin/settings"
  }
];

function AdminSidebar({ open, onClose }) {
  const navigate = useNavigate();

  const logout = () => {

  sessionStorage.removeItem("adminToken");
  sessionStorage.removeItem("adminData");
  sessionStorage.removeItem("adminDemo");

  navigate("/login/admin", { replace: true });

};

  return (
    <>
      {open && (
        <button
          aria-label="Close sidebar"
          onClick={onClose}
          className="fixed inset-0 z-30 bg-black/50 lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col overflow-y-auto bg-slate-950 text-white transition-transform lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full max-lg:invisible"
        }`}
      >

        <div className="border-b border-slate-800 p-6">

          <div className="flex items-center gap-3">

            <div className="rounded-xl bg-blue-600 p-2">
              <ShieldCheck size={28} />
            </div>

            <div>
              <h2 className="font-bold">
                CareerBridge AI
              </h2>

              <p className="text-xs text-slate-400">
                Admin Portal
              </p>
            </div>

            <button
              onClick={onClose}
              aria-label="Close menu"
              className="ml-auto lg:hidden"
            >
              <X size={20} />
            </button>

          </div>

        </div>

        <nav
          aria-label="Admin navigation"
          className="flex-1 space-y-2 p-4"
        >

          <p className="mb-5 px-3 text-xs font-semibold tracking-widest text-slate-400">
            MAIN MENU
          </p>

          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.name}
                to={item.path}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
                    isActive
                      ? "bg-blue-600 text-white"
                      : "text-slate-300 hover:bg-slate-800 hover:text-white"
                  }`
                }
              >
                <Icon size={20} />
                {item.name}
              </NavLink>
            );
          })}

        </nav>

        <div className="border-t border-slate-800 p-4">

          <button
            onClick={logout}
            className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-red-300 hover:bg-red-500/10"
          >
            <LogOut size={20} />
            Logout
          </button>

        </div>

      </aside>
    </>
  );
}

export default AdminSidebar;