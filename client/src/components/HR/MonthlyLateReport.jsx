const MonthlyLateReport = ({
  reportMonth,
  setReportMonth,
  reportYear,
  setReportYear,
  now,
  lateReport,
  isLoadingReport,
}) => {
  return (
    <div className="mt-6 rounded-2xl border border-white/10 bg-white/6 p-5">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-sm font-medium text-white/70">
          Akumulasi Keterlambatan
        </h2>

        <div className="flex gap-2">
          <select
            value={reportMonth}
            onChange={(e) => setReportMonth(Number(e.target.value))}
            className="rounded-lg border border-white/10 bg-white/5 px-2 py-1 text-xs text-white outline-none"
          >
            {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
              <option key={m} value={m} className="bg-[#0B1120]">
                {new Date(2000, m - 1).toLocaleString("id-ID", {
                  month: "long",
                })}
              </option>
            ))}
          </select>

          <select
            value={reportYear}
            onChange={(e) => setReportYear(Number(e.target.value))}
            className="rounded-lg border border-white/10 bg-white/5 px-2 py-1 text-xs text-white outline-none"
          >
            {[
              now.getFullYear() - 1,
              now.getFullYear(),
              now.getFullYear() + 1,
            ].map((year) => (
              <option key={year} value={year} className="bg-[#0B1120]">
                {year}
              </option>
            ))}
          </select>
        </div>
      </div>

      {isLoadingReport ? (
        <p className="text-sm text-white/40">Memuat...</p>
      ) : lateReport.length === 0 ? (
        <p className="text-sm text-white/40">
          Tidak ada keterlambatan bulan ini
        </p>
      ) : (
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-white/10 text-white/40">
              <th className="pb-2 font-normal">Nama</th>

              <th className="pb-2 font-normal">Department</th>

              <th className="pb-2 font-normal text-right">Jumlah Telat</th>

              <th className="pb-2 font-normal text-right">Total Menit</th>
            </tr>
          </thead>

          <tbody className="text-white/80">
            {lateReport.map((row) => (
              <tr key={row.nip} className="border-b border-white/5">
                <td className="py-2.5">{row.username}</td>

                <td className="py-2.5">{row.department || "-"}</td>

                <td className="py-2.5 text-right">{row.late_count}x</td>

                <td className="py-2.5 text-right text-amber-400">
                  {row.total_late_minutes} menit
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default MonthlyLateReport;
