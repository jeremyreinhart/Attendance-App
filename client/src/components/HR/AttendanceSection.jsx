const AttendanceSection = ({ summary }) => {
  return (
    <div className="mt-6 grid gap-4 sm:grid-cols-2">
      <div className="rounded-2xl border border-white/10 bg-white/6 p-5">
        <h2 className="mb-3 text-sm font-medium text-white/70">Terlambat</h2>

        {summary?.late_employees.length === 0 ? (
          <p className="text-xs text-white/40">Tidak ada</p>
        ) : (
          <ul className="space-y-2 text-sm text-white/80">
            {summary?.late_employees.map((emp) => (
              <li key={emp.nip} className="flex justify-between">
                <span>{emp.username}</span>

                <span className="text-amber-400">{emp.late_minutes} menit</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="rounded-2xl border border-white/10 bg-white/6 p-5">
        <h2 className="mb-3 text-sm font-medium text-white/70">Belum Absen</h2>

        {summary?.not_checked_in_employees.length === 0 ? (
          <p className="text-xs text-white/40">Semua sudah absen</p>
        ) : (
          <ul className="space-y-2 text-sm text-white/80">
            {summary?.not_checked_in_employees.map((emp) => (
              <li key={emp.nip}>{emp.username}</li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

export default AttendanceSection;
