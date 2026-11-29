function StatCard({
  title,
  value,
  icon: Icon,
  color,
  description
}) {
  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:shadow-md">

      <div className="flex items-center justify-between gap-3">

        <p className="font-medium text-slate-600">
          {title}
        </p>

        <div className={`rounded-xl p-3 ${color}`}>
          <Icon size={24} />
        </div>

      </div>

      <h3 className="mt-4 text-3xl font-extrabold text-slate-900">
        {value}
      </h3>

      <p className="mt-3 text-sm text-slate-500">
        {description}
      </p>

    </article>
  );
}

export default StatCard;