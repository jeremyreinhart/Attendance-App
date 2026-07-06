const StatCard = ({ label, value, accent }) => {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/6 p-5">
      <p className="text-xs text-white/50">{label}</p>
      <p className={`mt-1 text-2xl font-semibold ${accent || "text-white"}`}>
        {value}
      </p>
    </div>
  );
};

export default StatCard;
