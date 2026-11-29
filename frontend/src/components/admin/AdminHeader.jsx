import { Menu, ShieldCheck } from "lucide-react";

function AdminHeader({ onMenuClick, admin }) {
  return (
    <header className="sticky top-0 z-20 flex items-center justify-between gap-4 border-b border-slate-200 bg-white px-6 py-4">

      <div className="flex items-center gap-4">

        <button
          aria-label="Open navigation menu"
          onClick={onMenuClick}
          className="rounded-lg p-2 hover:bg-slate-100 lg:hidden"
        >
          <Menu size={24} />
        </button>

        <h2 className="text-xl font-bold text-slate-900">
          Admin Portal
        </h2>

      </div>

      <div className="flex items-center gap-3">

        <div className="flex h-11 w-11 items-center justify-center rounded-full bg-blue-100 text-blue-700">
          <ShieldCheck size={24} />
        </div>

        <div className="hidden sm:block">

          <p className="text-sm font-semibold text-slate-900">
            {admin?.name || "Administrator"}
          </p>

          <p className="text-xs text-slate-500">
            {admin?.email}
          </p>

        </div>

      </div>

    </header>
  );
}

export default AdminHeader;