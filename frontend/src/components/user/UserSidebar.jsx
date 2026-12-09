
import { NavLink } from "react-router-dom";

import {
  BriefcaseBusiness,
  LayoutDashboard,
  UserRound,
  Search,
  Sparkles,
  FileSearch,
  ClipboardList,
  Settings,
  LogOut,
  X
} from "lucide-react";


export default function UserSidebar({
  open,
  onClose,
  onLogout
}) {

  const menuItems = [
    {
      name: "Dashboard",
      path: "/user/dashboard",
      icon: LayoutDashboard,
      ready: true
    },
    {
      name: "My Profile",
      path: "/user/profile",
      icon: UserRound,
      ready: true
    },
    {
      name: "Find Jobs",
      path: "/user/jobs",
      icon: Search,
      ready: true
    },
    {
      name: "AI Recommendations",
      path: "/user/recommendations",
      icon: Sparkles,
      ready: true
    },
    {
      name: "Resume Analysis",
      path: "/user/resume-analysis",
      icon: FileSearch,
      ready: true
    },
    {
      name: "My Applications",
      path: "/user/applications",
      icon: ClipboardList,
      ready: true
    },
    {
      name: "Settings",
      path: "/user/settings",
      icon: Settings,
      ready: true
    }
  ];

  return (

    <>

      {open && (
        <button
          type="button"
          aria-label="Close navigation"
          onClick={onClose}
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
        />
      )}

      <aside
        className={`
          fixed top-0 left-0 h-dvh w-64
          bg-slate-950 text-white z-50
          flex flex-col
          transition-transform duration-300
          ${open ? "translate-x-0" : "-translate-x-full"}
          lg:translate-x-0
          ${open ? "visible" : "invisible lg:visible"}
        `}
      >

        {/* Branding */}

        <div className="p-6 border-b border-slate-800">

          <div className="flex items-center justify-between">

            <div className="flex items-center gap-3">

              <div className="bg-blue-600 rounded-xl p-2">
                <BriefcaseBusiness size={24} />
              </div>

              <div>

                <h1 className="font-bold text-lg">
                  CareerBridge AI
                </h1>

                <p className="text-xs text-slate-400">
                  Job Seeker Portal
                </p>

              </div>

            </div>

            <button
              onClick={onClose}
              aria-label="Close sidebar"
              className="lg:hidden"
            >
              <X size={22} />
            </button>

          </div>

        </div>

        {/* Navigation */}

        <nav
          aria-label="Job seeker navigation"
          className="flex-1 overflow-y-auto p-4 space-y-2"
        >

          <p className="text-xs text-slate-400 uppercase tracking-wider px-3 py-3">
            Main Menu
          </p>

          {menuItems.map(item => {

            const Icon = item.icon;

            if (!item.ready) {

              return (
                <div
                  key={item.path}
                  className="flex items-center gap-3 px-4 py-3 text-slate-400 rounded-xl"
                >
                  <Icon size={20} className="shrink-0" />

                  <span className="text-sm flex-1">
                    {item.name}
                  </span>

                  <span className="text-[10px]">
                    Soon
                  </span>
                </div>
              );

            }

            return (

              <NavLink
                key={item.path}
                to={item.path}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-4 py-3 rounded-xl
                  text-sm font-medium transition
                  ${isActive
                    ? "bg-blue-600 text-white"
                    : "text-slate-300 hover:bg-slate-800"
                  }`
                }
              >

                <Icon size={20} className="shrink-0" />

                {item.name}

              </NavLink>

            );

          })}

        </nav>

        {/* Logout */}

        <div className="p-4 border-t border-slate-800">

          <button
            onClick={onLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-red-300 hover:bg-red-950"
          >

            <LogOut size={20} />

            Logout

          </button>

          <p className="text-xs text-slate-400 text-center mt-4">
            Bridging Talent and Opportunity
          </p>

        </div>

      </aside>

    </>

  );

}
