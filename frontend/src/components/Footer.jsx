import { Accessibility } from "lucide-react";

function Footer() {
  return (
    <footer id="contact" className="bg-slate-950 px-6 pt-16 pb-6 text-white">

      <div className="mx-auto max-w-7xl">

        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">

          <div>
            <h2 className="flex items-center gap-2 text-xl font-bold">
              <Accessibility size={30} />
              CareerBridge AI
            </h2>

            <p className="mt-5 leading-relaxed text-slate-300">
              Bridging talent and opportunity through
              artificial intelligence and inclusive employment.
            </p>
          </div>

          <div>
            <h3 className="mb-5 text-lg font-semibold">
              Quick Links
            </h3>

            <div className="flex flex-col gap-3 text-slate-300">
              <a href="#home" className="hover:text-white">Home</a>
              <a href="#jobs" className="hover:text-white">Find Jobs</a>
              <a href="#about" className="hover:text-white">About Us</a>
              <a href="#how-it-works" className="hover:text-white">How It Works</a>
            </div>
          </div>

          <div>
            <h3 className="mb-5 text-lg font-semibold">
              Our Services
            </h3>

            <div className="space-y-3 text-slate-300">
              <p>AI Job Recommendations</p>
              <p>Resume Analysis</p>
              <p>Career Development</p>
              <p>Inclusive Recruitment</p>
            </div>
          </div>

          <div>
            <h3 className="mb-5 text-lg font-semibold">
              Our Mission
            </h3>

            <p className="leading-relaxed text-slate-300">
              Creating a future where everyone has
              equal access to meaningful employment.
            </p>
          </div>

        </div>

        <div className="mt-12 flex flex-wrap justify-between gap-4 border-t border-slate-700 pt-6 text-sm text-slate-400">

          <p>
            © {new Date().getFullYear()} CareerBridge AI.
            All rights reserved.
          </p>

          <p>Designed for Everyone.</p>

        </div>

      </div>
    </footer>
  );
}

export default Footer;