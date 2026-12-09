
import {
  Menu,
  UserRound,
  CheckCircle2
} from "lucide-react";


export default function UserHeader({
  user,
  onMenuClick,
  menuOpen
}) {

  return (

    <header className="sticky top-0 z-30 bg-white border-b border-slate-200 px-5 md:px-8 py-4">

      <div className="flex justify-between items-center gap-4">

        <div className="flex items-center gap-4">

          <button
            onClick={onMenuClick}
            aria-label="Open navigation menu"
            aria-expanded={menuOpen}
            className="lg:hidden p-2 rounded-lg hover:bg-slate-100"
          >
            <Menu size={25} />
          </button>

          <div>

            <h2 className="text-xl font-bold text-slate-900">
              Job Seeker Portal
            </h2>

            <p className="text-sm text-slate-500 hidden sm:block">
              Manage your career journey
            </p>

          </div>

        </div>

        <div className="flex items-center gap-3">

          <div className="text-right hidden sm:block">

            <p className="font-semibold text-sm text-slate-800">
              {user?.name || "Job Seeker"}
            </p>

            <p className="text-xs text-green-700 flex items-center justify-end gap-1">

              <CheckCircle2 size={13} />

              Active Account

            </p>

          </div>

          <div className="bg-blue-100 text-blue-700 rounded-full w-11 h-11 flex items-center justify-center">

            <UserRound size={23} />

          </div>

        </div>

      </div>

    </header>

  );

}
