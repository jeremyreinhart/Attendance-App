import { useState, useEffect, useCallback } from "react";
import { api } from "../service/api.js";
import { socket } from "../service/socket.js";
import Navbar from "../components/Navbar.jsx";
import StatCard from "../components/StatCard.jsx";
const POLL_INTERVAL_MS = 60000;

const HRDashboardPage = () => {
  const [summary, setSummary] = useState(null);
  const [employees, setEmployees] = useState([]);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [department, setDepartment] = useState("");
  const [isLoadingEmployees, setIsLoadingEmployees] = useState(true);
  const [lateReport, setLateReport] = useState([]);
  const [isLoadingReport, setIsLoadingReport] = useState(true);
  const now = new Date();
  const today = new Date().toISOString().split("T")[0];
  const [selectedDate, setSelectedDate] = useState(today);
  const [reportMonth, setReportMonth] = useState(now.getMonth() + 1);
  const [reportYear, setReportYear] = useState(now.getFullYear());

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 400);
    return () => clearTimeout(timer);
  }, [search]);

  const fetchSummary = useCallback(
    async (signal) => {
      try {
        const res = await api.get("/hr/dashboard-summary", {
          params: {
            date: selectedDate,
          },
          signal,
        });
        setSummary(res.data);
      } catch (err) {
        if (err.name !== "CanceledError") console.error(err);
      }
    },
    [selectedDate],
  );

  const fetchEmployees = useCallback(
    async (signal) => {
      setIsLoadingEmployees(true);
      try {
        const params = {};
        if (debouncedSearch) params.search = debouncedSearch;
        if (department) params.department = department;

        const res = await api.get("/hr/employees", { params, signal });
        console.log(res.data.data);
        setEmployees(res.data.data);
      } catch (err) {
        if (err.name !== "CanceledError") console.error(err);
      } finally {
        setIsLoadingEmployees(false);
      }
    },
    [debouncedSearch, department],
  );

  const fetchLateReport = useCallback(
    async (signal) => {
      setIsLoadingReport(true);
      try {
        const res = await api.get("/hr/reports/late-accumulation", {
          params: { month: reportMonth, year: reportYear },
          signal,
        });
        setLateReport(res.data.data);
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
    fetchLateReport(controller.signal);
    return () => controller.abort();
  }, [fetchLateReport]);

  const toggleActive = async (employeeId, currentlyActive) => {
    const action = currentlyActive ? "deactivate" : "activate";
    try {
      await api.patch(`/hr/employees/${employeeId}/${action}`);
      const controller = new AbortController();
      fetchEmployees(controller.signal);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    const controller = new AbortController();
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchSummary(controller.signal);

    const interval = setInterval(() => {
      fetchSummary();
    }, POLL_INTERVAL_MS);

    return () => {
      controller.abort();
      clearInterval(interval);
    };
  }, [fetchSummary]);

  const isToday = selectedDate === today;
  useEffect(() => {
    if (!isToday) return;

    const handleUpdate = () => {
      fetchSummary();
      fetchEmployees();
    };

    socket.on("attendance:updated", handleUpdate);

    return () => {
      socket.off("attendance:updated", handleUpdate);
    };
  }, [isToday, fetchSummary, fetchEmployees]);

  // Fetch daftar employee
  useEffect(() => {
    const controller = new AbortController();
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchEmployees(controller.signal);
    return () => controller.abort();
  }, [fetchEmployees]);

  const departments = [
    "",
    "IT",
    "Finance",
    "Marketing",
    "Sales",
    "Research and Development",
  ];

  return (
    <div className="min-h-screen w-full bg-[#0B1120]">
      <Navbar />

      <main className="mx-auto max-w-5xl px-6 py-8">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h1 className="text-lg font-medium text-white/80">
              Ringkasan Dashboard
            </h1>

            <div className="mt-2 flex items-center gap-3">
              <label className="text-sm text-white/60">Pilih Tanggal</label>

              <input
                type="date"
                value={selectedDate}
                max={today}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white outline-none"
              />
            </div>
          </div>
        </div>

        <div className="mb-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
          <StatCard
            label="Total Karyawan"
            value={summary?.summary.total_employees ?? "-"}
          />
          <StatCard
            label="Hadir Hari Ini"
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

        <div className="rounded-2xl border border-white/10 bg-white/6 p-6">
          <div className="mb-4 flex flex-col gap-3 sm:flex-row">
            <input
              placeholder="Cari nama/NIP..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="flex-1 rounded-lg border border-white/10 bg-white/5 px-3.5 py-2 text-sm text-white placeholder-white/40 outline-none focus:border-indigo-400/60"
            />
            <select
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              className="rounded-lg border border-white/10 bg-white/5 px-3.5 py-2 text-sm text-white outline-none focus:border-indigo-400/60 sm:w-60"
            >
              {departments.map((dept) => (
                <option key={dept} value={dept} className="bg-[#0B1120]">
                  {dept || "Semua Department"}
                </option>
              ))}
            </select>
          </div>

          {isLoadingEmployees ? (
            <p className="text-sm text-white/40">Memuat...</p>
          ) : employees.length === 0 ? (
            <p className="text-sm text-white/40">
              Tidak ada karyawan yang cocok
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-white/10 text-white/40">
                    <th className="pb-2 font-normal">NIP</th>
                    <th className="pb-2 font-normal">Nama</th>
                    <th className="pb-2 font-normal">Departement</th>
                    <th className="pb-2 font-normal">Status</th>
                    <th className="pb-2 font-normal text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="text-white/80">
                  {employees.map((emp) => (
                    <tr key={emp.id} className="border-b border-white/5">
                      <td className="py-2.5">{emp.nip}</td>
                      <td className="py-2.5">{emp.username}</td>
                      <td className="py-2.5">{emp.department || "-"}</td>
                      <td className="py-2.5">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs ${
                            emp.is_active
                              ? "bg-emerald-500/15 text-emerald-300"
                              : "bg-white/10 text-white/40"
                          }`}
                        >
                          {emp.is_active ? "Aktif" : "Nonaktif"}
                        </span>
                      </td>
                      <td className="py-2.5 text-right">
                        <button
                          onClick={() => toggleActive(emp.id, emp.is_active)}
                          className="rounded-lg border border-white/10 px-3 py-1 text-xs text-white/70 transition hover:bg-white/10"
                        >
                          {emp.is_active ? "Nonaktifkan" : "Aktifkan"}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-white/10 bg-white/6 p-5">
            <h2 className="mb-3 text-sm font-medium text-white/70">
              Terlambat Hari Ini
            </h2>
            {summary?.late_employees.length === 0 ? (
              <p className="text-xs text-white/40">Tidak ada</p>
            ) : (
              <ul className="space-y-2 text-sm text-white/80">
                {summary?.late_employees.map((emp) => (
                  <li key={emp.nip} className="flex justify-between">
                    <span>{emp.username}</span>
                    <span className="text-amber-400">
                      {emp.late_minutes} menit
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/6 p-5">
            <h2 className="mb-3 text-sm font-medium text-white/70">
              Belum Absen
            </h2>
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
          ) : lateReport.length === 0 ? (
            <p className="text-sm text-white/40">
              Tidak ada keterlambatan bulan ini
            </p>
          ) : (
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-white/10 text-white/40">
                  <th className="pb-2 font-normal">Nama</th>
                  <th className="pb-2 font-normal">Departement</th>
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
      </main>
    </div>
  );
};

export default HRDashboardPage;
