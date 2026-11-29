import { useParams, Link } from "react-router-dom";

import {
  UserRound,
  Building2,
  ShieldCheck,
  ArrowLeft
} from "lucide-react";

const roles = {
  user: {
    title: "User Login",
    icon: UserRound,
    color: "bg-blue-600"
  },
  employer: {
    title: "Employer Login",
    icon: Building2,
    color: "bg-violet-600"
  },
  admin: {
    title: "Admin Login",
    icon: ShieldCheck,
    color: "bg-teal-700"
  }
};

function Login() {
  const { role } = useParams();

  const selectedRole = roles[role];

  if (!selectedRole) {
    return (
      <main id="main-content" className="p-10 text-center">
        <h1 className="text-2xl font-bold">
          Invalid Portal
        </h1>

        <Link to="/" className="mt-4 inline-block text-blue-600">
          Return to Homepage
        </Link>
      </main>
    );
  }

  const Icon = selectedRole.icon;

  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="flex min-h-screen items-center justify-center bg-slate-100 px-6 py-12"
    >

      <div className="w-full max-w-md rounded-3xl bg-white p-8 shadow-xl">

        <Link
          to="/"
          className="mb-8 flex items-center gap-2 text-sm font-medium text-blue-600"
        >
          <ArrowLeft size={18} />
          Back to Home
        </Link>

        <div className="text-center">

          <div
            className={`mx-auto flex h-20 w-20 items-center justify-center rounded-2xl text-white ${selectedRole.color}`}
          >
            <Icon size={40} />
          </div>

          <h1 className="mt-6 text-3xl font-extrabold text-slate-900">
            {selectedRole.title}
          </h1>

          <p className="mt-3 text-slate-600">
            Welcome to CareerBridge AI
          </p>

          <p className="mt-6 rounded-xl bg-slate-100 p-4 text-sm text-slate-700">
            Login functionality will be available after
            backend integration.
          </p>

        </div>

      </div>

    </main>
  );
}

export default Login;