import {
  Menu,
  Building2,
  ShieldCheck
} from "lucide-react";


function EmployerHeader({
  employer,
  onMenuClick,
  isSidebarOpen
}) {

  return (

    <header className="sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-slate-200 bg-white px-5 py-4 sm:px-7">

      <div className="flex items-center gap-4">

        <button
          onClick={onMenuClick}
          aria-label="Open navigation menu"
          aria-expanded={isSidebarOpen}
          aria-controls="employer-sidebar"
          className="rounded-lg p-2 text-slate-700 hover:bg-slate-100 lg:hidden"
        >

          <Menu size={24} />

        </button>

        <div>

          <h2 className="font-bold text-slate-900">
            Employer Portal
          </h2>

          <p className="hidden text-xs text-slate-500 sm:block">
            Bridging Talent and Opportunity
          </p>

        </div>

      </div>


      <div className="flex min-w-0 items-center gap-3">

        <div className="hidden text-right sm:block">

          <p className="font-semibold text-slate-900">
            {employer.company_name}
          </p>

          <div className="flex items-center justify-end gap-1 text-xs font-medium text-green-700">

            <ShieldCheck size={14} />

            Verified Employer

          </div>

        </div>

        <div className="rounded-xl bg-blue-100 p-3 text-blue-700">

          <Building2 size={24} />

        </div>

      </div>

    </header>

  );

}

export default EmployerHeader;