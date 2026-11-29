import {
  UserRound,
  Building2,
  ShieldCheck,
  ArrowRight,
  CheckCircle
} from "lucide-react";

import { Link } from "react-router-dom";

const roles = [
  {
    id: "user",
    title: "User",
    subtitle: "Job Seeker Portal",
    icon: UserRound,
    description:
      "Discover meaningful career opportunities that match your skills and accessibility preferences.",
    features: [
      "AI Job Recommendations",
      "Resume Analysis",
      "Job Search and Applications",
      "Application Tracking"
    ],
    iconStyle: "bg-blue-100 text-blue-600",
    buttonStyle: "bg-blue-600 hover:bg-blue-700",
    button: "User Login"
  },
  {
    id: "employer",
    title: "Employer",
    subtitle: "Recruitment Portal",
    icon: Building2,
    description:
      "Build an inclusive workplace by connecting with skilled and qualified candidates.",
    features: [
      "Post Job Opportunities",
      "Manage Applications",
      "Candidate Management",
      "Recruitment Dashboard"
    ],
    iconStyle: "bg-violet-100 text-violet-600",
    buttonStyle: "bg-violet-600 hover:bg-violet-700",
    button: "Employer Login"
  },
  {
    id: "admin",
    title: "Admin",
    subtitle: "Administration Portal",
    icon: ShieldCheck,
    description:
      "Manage and monitor platform activities to ensure a secure and inclusive environment.",
    features: [
      "Manage Users",
      "Verify Employers",
      "Monitor Job Postings",
      "Platform Analytics"
    ],
    iconStyle: "bg-teal-100 text-teal-700",
    buttonStyle: "bg-teal-700 hover:bg-teal-800",
    button: "Admin Login"
  }
];

function RoleSelection() {
  return (
    <section
      id="portals"
      className="bg-slate-50 px-6 py-20"
    >
      <div className="mx-auto max-w-7xl">

        <div className="mb-12 text-center">

          <p className="text-sm font-bold tracking-widest text-blue-600">
            GET STARTED
          </p>

          <h2 className="mt-3 text-4xl font-extrabold text-slate-900">
            Choose Your Portal
          </h2>

          <p className="mx-auto mt-4 max-w-2xl text-slate-600">
            Select your role to explore the features
            and services available on CareerBridge AI.
          </p>

        </div>

        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">

          {roles.map((role) => {
            const Icon = role.icon;

            return (
              <article
                key={role.id}
                className="flex flex-col rounded-3xl border border-slate-200 bg-white p-8 shadow-sm transition hover:shadow-xl"
              >

                <div
                  className={`mb-6 flex h-20 w-20 items-center justify-center rounded-2xl ${role.iconStyle}`}
                >
                  <Icon size={40} />
                </div>

                <h3 className="text-2xl font-extrabold text-slate-900">
                  {role.title}
                </h3>

                <p className="mt-1 font-semibold text-slate-600">
                  {role.subtitle}
                </p>

                <p className="mt-4 leading-relaxed text-slate-600">
                  {role.description}
                </p>

                <ul className="my-7 space-y-4">

                  {role.features.map((feature) => (
                    <li
                      key={feature}
                      className="flex items-center gap-3 text-sm text-slate-700"
                    >
                      <CheckCircle
                        size={19}
                        className="shrink-0 text-green-700"
                        aria-hidden="true"
                      />

                      {feature}

                    </li>
                  ))}

                </ul>

                <Link
                  to={`/login/${role.id}`}
                  className={`mt-auto flex items-center justify-center gap-3 rounded-xl px-6 py-4 font-semibold text-white transition ${role.buttonStyle}`}
                >
                  {role.button}
                  <ArrowRight size={20} />
                </Link>

              </article>
            );
          })}

        </div>
      </div>
    </section>
  );
}

export default RoleSelection;