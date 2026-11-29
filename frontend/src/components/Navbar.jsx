import { Accessibility, Menu, X } from "lucide-react";
import { useState } from "react";

function Navbar() {
  const [open, setOpen] = useState(false);

 const links = [
  ["Home", "#home"],
  ["Portals", "#portals"],
  ["Find Jobs", "#jobs"],
  ["About Us", "#about"],
  ["How It Works", "#how-it-works"],
  ["Contact", "#contact"],
];

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-6 px-6 py-5">

        <a href="#home" className="flex items-center gap-2">
          <div className="rounded-xl bg-blue-600 p-2 text-white">
            <Accessibility size={28} />
          </div>

          <span className="text-xl font-extrabold text-slate-900">
            CareerBridge <span className="text-blue-600">AI</span>
          </span>
        </a>

        <nav aria-label="Main navigation"
          className="hidden items-center gap-7 lg:flex">
          {links.map(([name, href]) => (
            <a
              key={name}
              href={href}
              className="font-medium text-slate-600 hover:text-blue-600"
            >
              {name}
            </a>
          ))}
        </nav>

        <a
          href="#portals"
          className="hidden rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700 lg:block"
>
             Get Started
        </a>

        <button
          className="rounded-lg p-2 lg:hidden"
          aria-label="Toggle navigation"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>

      </div>

      {open && (
        <nav aria-label="Mobile navigation"
          className="flex flex-col gap-4 border-t border-slate-200 p-6 lg:hidden">
          {links.map(([name, href]) => (
            <a
              key={name}
              href={href}
              onClick={() => setOpen(false)}
              className="font-medium text-slate-700"
            >
              {name}
            </a>
          ))}
        </nav>
      )}
    </header>
  );
}

export default Navbar;