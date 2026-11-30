import { NavLink } from "react-router-dom";

import {
  LayoutDashboard,
  Building2,
  PlusCircle,
  Briefcase,
  Users,
  Brain,
  BarChart3,
  Settings,
  LogOut,
  X
} from "lucide-react";


const menuItems = [

  {
    title: "Dashboard",
    path: "/employer/dashboard",
    icon: LayoutDashboard
  },
  {
    title: "Company Profile",
    path: "/employer/profile",
    icon: Building2
  },
  {
    title: "Post a Job",
    path: "/employer/post-job",
    icon: PlusCircle
  },
  {
    title: "Manage Jobs",
    path: "/employer/jobs",
    icon: Briefcase
  },
  {
    title: "Applicants",
    path: "/employer/applicants",
    icon: Users
  },
  {
    title: "AI Skill Matching",
    path: "/employer/skill-matching",
    icon: Brain
  },
  {
    title: "Analytics",
    path: "/employer/analytics",
    icon: BarChart3
  },
  {
    title: "Settings",
    path: "/employer/settings",
    icon: Settings
  }

];


function EmployerSidebar({
  isOpen,
  onClose,
  onLogout
}) {

  return (

    <>

      {isOpen && (

        <button
          type="button"
          aria-label="Close navigation"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
        />

      )}


      <aside
        id="employer-sidebar"
        className={`fixed inset-y-0 left-0 z-50 flex
          w-64 flex-col bg-slate-900 text-white
          transition-transform lg:translate-x-0
          ${isOpen ? "translate-x-0" : "-translate-x-full"}
          ${isOpen ? "visible" : "invisible lg:visible"}`}
      >

        {/* Branding */}

        <div className="border-b border-slate-700 p-6">

          <div className="flex items-center gap-3">

            <div className="rounded-xl bg-blue-600 p-3">
              <Building2 size={25} />
            </div>

            <div>

              <h2 className="text-lg font-bold">
                CareerBridge AI
              </h2>

              <p className="text-xs text-slate-400">
                Employer Portal
              </p>

            </div>

            <button
              onClick={onClose}
              aria-label="Close sidebar"
              className="ml-auto lg:hidden"
            >
              <X size={20} />
            </button>

          </div>

        </div>


        {/* Navigation */}

        <nav
          aria-label="Employer navigation"
          className="flex-1 space-y-2 overflow-y-auto p-4"
        >

          <p className="mb-4 px-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
            Recruitment Management
          </p>

          {menuItems.map((item) => {

            const Icon = item.icon;

            return (

              <NavLink
                key={item.path}
                to={item.path}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl
                  px-4 py-3 text-sm font-medium
                  transition-colors ${
                    isActive
                      ? "bg-blue-600 text-white"
                      : "text-slate-300 hover:bg-slate-800 hover:text-white"
                  }`
                }
              >

                <Icon size={20} />

                {item.title}

              </NavLink>

            );

          })}

        </nav>


        {/* Logout */}

        <div className="border-t border-slate-700 p-4">

          <button
            onClick={onLogout}
            className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-red-300 hover:bg-red-500/10"
          >

            <LogOut size={20} />

            Logout

          </button>

          <p className="mt-4 text-center text-xs text-slate-500">
            CareerBridge AI v1.0
          </p>

        </div>

      </aside>

    </>

  );

}

export default EmployerSidebar;