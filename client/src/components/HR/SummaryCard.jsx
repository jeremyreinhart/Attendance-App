import StatCard from "../StatCard.jsx";

const SummaryCards = ({ summary }) => {
  return (
    <div className="mb-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
      <StatCard
        label="Total Karyawan"
        value={summary?.summary.total_employees ?? "-"}
      />

      <StatCard
        label="Hadir"
        value={summary?.summary.present_today ?? "-"}
        accent="text-emerald-400"
      />

      <StatCard
        label="Terlambat"
        value={summary?.summary.late_today ?? "-"}
        accent="text-amber-400"
      />

      <StatCard
        label="Belum Absen"
        value={summary?.summary.not_checked_in_today ?? "-"}
        accent="text-red-400"
      />
    </div>
  );
};

export default SummaryCards;
