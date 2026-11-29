import {
  ArrowRight,
  BrainCircuit,
  Accessibility,
  Briefcase,
  Users,
  CheckCircle,
  Sparkles,
  UserRound,
  FileText,
  Search,
  Target
} from "lucide-react";

import JobCard from "../components/JobCard";
import RoleSelection from "../components/RoleSelection";

const features = [
  {
    icon: BrainCircuit,
    title: "AI Job Matching",
    description:
      "Discover personalized job recommendations based on your skills and qualifications."
  },
  {
    icon: Accessibility,
    title: "Accessible Platform",
    description:
      "Navigate with adjustable text sizes, high contrast and text-to-speech support."
  },
  {
    icon: Briefcase,
    title: "Inclusive Employers",
    description:
      "Discover workplaces committed to diversity and equal employment opportunities."
  },
  {
    icon: Target,
    title: "Career Development",
    description:
      "Identify skill gaps and explore opportunities for professional growth."
  }
];

const jobs = [
  {
    id: 1,
    title: "Python Developer",
    company: "Tech Solutions",
    location: "Remote",
    type: "Full Time",
    skills: ["Python", "Flask", "SQL"],
    accessibility: "Flexible Working Hours"
  },
  {
    id: 2,
    title: "Frontend Developer",
    company: "Digital Innovations",
    location: "Hyderabad",
    type: "Full Time",
    skills: ["React", "JavaScript", "CSS"],
    accessibility: "Wheelchair Accessible Workplace"
  },
  {
    id: 3,
    title: "Data Analyst",
    company: "Smart Analytics",
    location: "Remote",
    type: "Part Time",
    skills: ["Python", "Excel", "SQL"],
    accessibility: "Remote Work Available"
  }
];

const steps = [
  {
    icon: UserRound,
    title: "Create Your Profile",
    description: "Add your skills, qualifications and career interests."
  },
  {
    icon: FileText,
    title: "Upload Your Resume",
    description: "Allow the AI system to analyze your professional skills."
  },
  {
    icon: Search,
    title: "Discover Matching Jobs",
    description: "Explore personalized employment recommendations."
  },
  {
    icon: Briefcase,
    title: "Start Your Career",
    description: "Apply for opportunities and connect with employers."
  }
];

function Home() {
  return (
    <main id="main-content" tabIndex={-1}>

      {/* HERO SECTION */}

      <section
        id="home"
        className="bg-linear-to-br from-blue-50 via-white to-violet-100"
      >
        <div className="mx-auto grid max-w-7xl items-center gap-14 px-6 py-20 lg:grid-cols-2 lg:py-28">

          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-blue-100 px-4 py-2 text-sm font-semibold text-blue-700">
              <Sparkles size={16} />
              AI Powered Inclusive Employment
            </span>

            <h1 className="mt-6 text-4xl leading-tight font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
              Bridging Talent
              <span className="block text-blue-600">
                and Opportunity.
              </span>
            </h1>

            <p className="mt-6 max-w-xl text-lg leading-relaxed text-slate-600">
              Discover meaningful career opportunities
              that match your skills, qualifications,
              interests and accessibility preferences.
              Together, we can build an inclusive
              future of work.
            </p>

            <div className="mt-8 flex flex-wrap gap-4">

              <a
                href="#jobs"
                className="inline-flex items-center gap-3 rounded-xl bg-blue-600 px-7 py-4 font-semibold text-white shadow-lg hover:bg-blue-700"
              >
                Find Your Dream Job
                <ArrowRight size={20} />
              </a>

              <a
                href="#about"
                className="rounded-xl border border-blue-600 bg-white px-7 py-4 font-semibold text-blue-600 hover:bg-blue-50"
              >
                Learn More
              </a>

            </div>

            <div className="mt-8 flex flex-wrap gap-5 text-sm text-slate-600">

              <span className="flex items-center gap-2">
                <CheckCircle size={18} className="text-green-700" />
                Inclusive Opportunities
              </span>

              <span className="flex items-center gap-2">
                <CheckCircle size={18} className="text-green-700" />
                AI Powered Matching
              </span>

            </div>
          </div>

          {/* HERO VISUAL */}

          <div className="rounded-3xl bg-linear-to-br from-blue-600 to-violet-700 p-8 text-center text-white shadow-2xl sm:p-12">

            <div className="mx-auto flex h-36 w-36 items-center justify-center rounded-full bg-white/15">
              <Accessibility size={90} />
            </div>

            <h2 className="mt-7 text-3xl font-bold">
              Every Talent Matters
            </h2>

            <p className="mt-4 leading-relaxed text-blue-100">
              Breaking barriers. Building careers.
              Creating opportunities.
            </p>

            <div className="mt-8 flex items-center justify-center gap-3 rounded-xl border border-white/30 bg-white/10 p-4">
              <Users size={24} />
              Employment for Everyone
            </div>

          </div>
        </div>
      </section>
      <RoleSelection />

      {/* FEATURES SECTION */}

      <section id="about" className="bg-white px-6 py-20">

        <div className="mx-auto max-w-7xl">

          <div className="mb-12 text-center">

            <p className="text-sm font-bold tracking-widest text-blue-600">
              OUR FEATURES
            </p>

            <h2 className="mt-3 text-3xl font-extrabold text-slate-900 sm:text-4xl">
              Why Choose CareerBridge AI?
            </h2>

            <p className="mx-auto mt-4 max-w-2xl text-slate-600">
              Technology that connects talented individuals
              with inclusive employment opportunities.
            </p>

          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">

            {features.map((feature) => {
              const Icon = feature.icon;

              return (
                <article
                  key={feature.title}
                  className="rounded-2xl border border-slate-200 p-7 transition hover:shadow-lg"
                >
                  <div className="mb-5 inline-flex rounded-xl bg-blue-50 p-4 text-blue-600">
                    <Icon size={32} />
                  </div>

                  <h3 className="text-xl font-bold text-slate-900">
                    {feature.title}
                  </h3>

                  <p className="mt-3 leading-relaxed text-slate-600">
                    {feature.description}
                  </p>
                </article>
              );
            })}

          </div>
        </div>
      </section>

      {/* FEATURED JOBS */}

      <section id="jobs" className="bg-slate-100 px-6 py-20">

        <div className="mx-auto max-w-7xl">

          <div className="mb-12 text-center">

            <p className="text-sm font-bold tracking-widest text-blue-600">
              CAREER OPPORTUNITIES
            </p>

            <h2 className="mt-3 text-4xl font-extrabold text-slate-900">
              Featured Jobs
            </h2>

            <p className="mt-4 text-slate-600">
              Explore sample inclusive employment opportunities.
            </p>

          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">

            {jobs.map((job) => (
              <JobCard key={job.id} job={job} />
            ))}

          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}

      <section id="how-it-works" className="bg-white px-6 py-20">

        <div className="mx-auto max-w-7xl">

          <div className="mb-12 text-center">

            <p className="text-sm font-bold tracking-widest text-blue-600">
              SIMPLE PROCESS
            </p>

            <h2 className="mt-3 text-4xl font-extrabold text-slate-900">
              How CareerBridge AI Works
            </h2>

            <p className="mt-4 text-slate-600">
              Your journey towards meaningful employment.
            </p>

          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">

            {steps.map((step, index) => {
              const Icon = step.icon;

              return (
                <article
                  key={step.title}
                  className="rounded-2xl border border-slate-200 p-7 text-center"
                >
                  <span className="text-3xl font-extrabold text-blue-600">
                    0{index + 1}
                  </span>

                  <Icon
                    size={38}
                    className="mx-auto my-5 text-violet-600"
                  />

                  <h3 className="text-lg font-bold text-slate-900">
                    {step.title}
                  </h3>

                  <p className="mt-3 text-slate-600">
                    {step.description}
                  </p>
                </article>
              );
            })}

          </div>
        </div>
      </section>

      {/* CALL TO ACTION */}

      <section className="bg-linear-to-r from-blue-700 to-violet-700 px-6 py-20 text-center text-white">

        <h2 className="text-4xl font-extrabold">
          Your Future Starts Here
        </h2>

        <p className="mt-4 text-lg text-blue-100">
          Your skills deserve recognition.
          Your talent deserves opportunities.
        </p>

        <a
          href="#jobs"
          className="mt-8 inline-flex items-center gap-3 rounded-xl bg-white px-8 py-4 font-bold text-blue-700 hover:bg-blue-50"
        >
          Explore Opportunities
          <ArrowRight size={20} />
        </a>

      </section>

    </main>
  );
}

export default Home;