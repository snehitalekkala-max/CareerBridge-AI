
export default function UserStatCard({
  title,
  value,
  icon: Icon,
  color = "blue",
  description
}) {

  const colors = {
    blue: "bg-blue-100 text-blue-700",
    purple: "bg-purple-100 text-purple-700",
    orange: "bg-orange-100 text-orange-700",
    green: "bg-green-100 text-green-700",
    red: "bg-red-100 text-red-700"
  };

  return (

    <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm hover:shadow-md transition">

      <div className="flex justify-between items-start gap-3">

        <div>

          <p className="text-sm text-slate-500 font-medium">
            {title}
          </p>

          <h3 className="text-3xl font-bold text-slate-900 mt-3">
            {value}
          </h3>

        </div>

        <div className={`p-3 rounded-xl ${colors[color] || colors.blue}`}>

          <Icon size={24} />

        </div>

      </div>

      <p className="text-xs text-slate-500 mt-4">
        {description}
      </p>

    </div>

  );

}
