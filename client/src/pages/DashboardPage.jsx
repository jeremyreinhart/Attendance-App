import { useState, useEffect, useCallback } from "react";
import { api } from "../service/api.js";
import Navbar from "../components/Navbar.jsx";

const statusStyle = {
  present: "bg-emerald-500/15 text-emerald-300",
  late: "bg-amber-500/15 text-amber-300",
  absent: "bg-red-500/15 text-red-300",
  on_leave: "bg-sky-500/15 text-sky-300",
};

const getCurrentPosition = () => {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error("Browser tidak mendukung geolocation"));
      return;
    }
    navigator.geolocation.getCurrentPosition(resolve, reject, {
      enableHighAccuracy: true,
      timeout: 10000,
    });
  });
};

const EmployeeDashboardPage = () => {
  const [history, setHistory] = useState([]);
  const [isLoadingHistory, setIsLoadingHistory] = useState(true);
  const [actionLoading, setActionLoading] = useState(null);
  const [message, setMessage] = useState(null);

  const [report, setReport] = useState(null);
  const [isLoadingReport, setIsLoadingReport] = useState(true);
  const now = new Date();
  const [reportMonth, setReportMonth] = useState(now.getMonth() + 1);
  const [reportYear, setReportYear] = useState(now.getFullYear());

  const today = new Date().toISOString().split("T")[0];
  const todayRecord = history.find((h) => h.work_date.startsWith(today));

  const fetchHistory = useCallback(async (signal) => {
    setIsLoadingHistory(true);
    try {
      const res = await api.get("/attendance/history", { signal });
      setHistory(res.data.data);
    } catch (err) {
      if (err.name !== "CanceledError") console.error(err);
    } finally {
      setIsLoadingHistory(false);
    }
  }, []);

  const fetchReport = useCallback(
    async (signal) => {
      setIsLoadingReport(true);
      try {
        const res = await api.get("/attendance/report", {
          params: { month: reportMonth, year: reportYear },
          signal,
        });
        setReport(res.data);
      } catch (err) {
        if (err.name !== "CanceledError") console.error(err);
      } finally {
        setIsLoadingReport(false);
      }
    },
    [reportMonth, reportYear],
  );

  useEffect(() => {
    const controller = new AbortController();
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchReport(controller.signal);
    return () => controller.abort();
  }, [fetchReport]);

  // Fetch riwayat sekali saat komponen dimuat. Logic ditulis inline
  // (bukan sekadar memanggil fungsi luar) supaya jelas ini efek yang
  // "menyambungkan" komponen ke data eksternal (API), plus pakai
  // AbortController untuk cleanup kalau komponen unmount di tengah fetch.
  useEffect(() => {
    const controller = new AbortController();
    // Pola fetch-on-mount ini valid & direkomendasikan resmi oleh React docs;
    // rule di bawah terlalu ketat untuk kasus data fetching sederhana.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchHistory(controller.signal);
    return () => controller.abort();
  }, [fetchHistory]);

  const handleAttendance = async (type) => {
    setMessage(null);
    setActionLoading(type);
    try {
      const position = await getCurrentPosition();
      const { latitude, longitude } = position.coords;

      const res = await api.post(`/attendance/${type}`, {
        latitude,
        longitude,
      });
      setMessage({ type: "success", text: res.data.message });
      await fetchHistory();
    } catch (err) {
      const text =
        err.response?.data?.message ||
        err.message ||
        "Gagal memproses, coba lagi";
      setMessage({ type: "error", text });
    } finally {
      setActionLoading(null);
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#0B1120]">
      <Navbar />

      <main className="mx-auto max-w-3xl px-6 py-8">
        <div className="mb-6 rounded-2xl border border-white/10 bg-white/6 p-6">
          <div className="mb-4 flex items-center justify-between">
            <span className="text-sm text-white/50">Hari ini</span>
            {todayRecord && (
              <span
                className={`rounded-full px-3 py-1 text-xs font-medium capitalize ${statusStyle[todayRecord.status]}`}
              >
                {todayRecord.status}
              </span>
            )}
          </div>

          {message && (
            <div
              className={`mb-4 rounded-lg px-3 py-2 text-sm ${
                message.type === "success"
                  ? "bg-emerald-500/10 text-emerald-300"
                  : "bg-red-500/10 text-red-300"
              }`}
            >
              {message.text}
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => handleAttendance("check-in")}
              disabled={!!actionLoading || !!todayRecord?.check_in_time}
              className="rounded-lg bg-linear-to-r from-indigo-500 to-violet-500 py-2.5 text-sm font-medium text-white transition hover:opacity-90 disabled:opacity-40"
            >
              {actionLoading === "check-in" ? "..." : "Check-in"}
            </button>
            <button
              onClick={() => handleAttendance("check-out")}
              disabled={
                !!actionLoading ||
                !todayRecord?.check_in_time ||
                !!todayRecord?.check_out_time
              }
              className="rounded-lg border border-white/15 bg-white/5 py-2.5 text-sm font-medium text-white transition hover:bg-white/10 disabled:opacity-40"
            >
              {actionLoading === "check-out" ? "..." : "Check-out"}
            </button>
          </div>
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/6 p-6">
          <h2 className="mb-4 text-sm font-medium text-white/70">
            Riwayat Absensi
          </h2>

          {isLoadingHistory ? (
            <p className="text-sm text-white/40">Memuat...</p>
          ) : history.length === 0 ? (
            <p className="text-sm text-white/40">Belum ada riwayat absensi</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-white/10 text-white/40">
                    <th className="pb-2 font-normal">Tanggal</th>
                    <th className="pb-2 font-normal">Masuk</th>
                    <th className="pb-2 font-normal">Keluar</th>
                    <th className="pb-2 font-normal">Status</th>
                  </tr>
                </thead>
                <tbody className="text-white/80">
                  {history.map((row) => (
                    <tr key={row.id} className="border-b border-white/5">
                      <td className="py-2.5">{row.work_date.split("T")[0]}</td>
                      <td className="py-2.5">
                        {row.check_in_time
                          ? new Date(row.check_in_time).toLocaleTimeString(
                              "id-ID",
                              {
                                hour: "2-digit",
                                minute: "2-digit",
                              },
                            )
                          : "-"}
                      </td>
                      <td className="py-2.5">
                        {row.check_out_time
                          ? new Date(row.check_out_time).toLocaleTimeString(
                              "id-ID",
                              {
                                hour: "2-digit",
                                minute: "2-digit",
                              },
                            )
                          : "-"}
                      </td>
                      <td className="py-2.5">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs capitalize ${statusStyle[row.status]}`}
                        >
                          {row.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="mt-6 rounded-2xl border border-white/10 bg-white/6 p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-medium text-white/70">
              Laporan Bulanan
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
                ].map((y) => (
                  <option key={y} value={y} className="bg-[#0B1120]">
                    {y}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {isLoadingReport ? (
            <p className="text-sm text-white/40">Memuat...</p>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-xl bg-white/5 p-3">
                <p className="text-xs text-white/40">Hadir</p>
                <p className="mt-1 text-lg font-semibold text-emerald-400">
                  {report?.summary.total_present}
                </p>
              </div>
              <div className="rounded-xl bg-white/5 p-3">
                <p className="text-xs text-white/40">Telat</p>
                <p className="mt-1 text-lg font-semibold text-amber-400">
                  {report?.summary.total_late}
                </p>
              </div>
              <div className="rounded-xl bg-white/5 p-3">
                <p className="text-xs text-white/40">Cuti</p>
                <p className="mt-1 text-lg font-semibold text-sky-400">
                  {report?.summary.total_leave}
                </p>
              </div>
              <div className="rounded-xl bg-white/5 p-3">
                <p className="text-xs text-white/40">Total Menit Telat</p>
                <p className="mt-1 text-lg font-semibold text-white">
                  {report?.summary.total_late_minutes}
                </p>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default EmployeeDashboardPage;
