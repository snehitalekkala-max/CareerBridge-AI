import {
  Briefcase,
  MapPin,
  Clock,
  Accessibility
} from "lucide-react";

function JobCard({ job }) {
  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:shadow-lg">

      <div className="mb-5 flex items-center justify-between gap-3">
        <div className="rounded-xl bg-blue-50 p-4 text-blue-600">
          <Briefcase size={26} />
        </div>

        <span className="rounded-full bg-green-50 px-3 py-1 text-sm font-medium text-green-800">
          Sample Job
        </span>
      </div>

      <h3 className="text-xl font-bold text-slate-900">
        {job.title}
      </h3>

      <p className="mt-1 text-slate-600">
        {job.company}
      </p>

      <div className="mt-5 flex flex-wrap gap-4 text-sm text-slate-600">

        <span className="flex items-center gap-2">
          <MapPin size={16} />
          {job.location}
        </span>

        <span className="flex items-center gap-2">
          <Clock size={16} />
          {job.type}
        </span>

      </div>

      <div className="my-5 flex flex-wrap gap-2">
        {job.skills.map((skill) => (
          <span
            key={skill}
            className="rounded-lg bg-slate-100 px-3 py-1 text-sm text-slate-700"
          >
            {skill}
          </span>
        ))}
      </div>

      <div className="flex items-center gap-2 rounded-lg bg-green-50 p-3 text-sm text-green-800">
        <Accessibility size={20} />
        {job.accessibility}
      </div>

    </article>
  );
}

export default JobCard;