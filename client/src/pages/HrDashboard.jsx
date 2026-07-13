import { useState, useEffect, useCallback } from "react";
import { api } from "../service/api.js";
import { socket } from "../service/socket.js";
import Navbar from "../components/Navbar.jsx";
import HeaderDashboard from "../components/HR/HeaderDashboard.jsx";
import SummaryCards from "../components/HR/SummaryCard.jsx";
import EmployeeSection from "../components/HR/EmployeeSection.jsx";
import AttendanceSection from "../components/HR/AttendanceSection.jsx";
import MonthlyLateReport from "../components/HR/MonthlyLateReport.jsx";
import AssignModal from "../components/HR/AssignModal.jsx";
import SiteModal from "../components/HR/SiteModal.jsx";
import ScheduleModal from "../components/HR/ScheduleModal.jsx";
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
  const [siteModalOpen, setSiteModalOpen] = useState(false);
  const [siteForm, setSiteForm] = useState({
    site_name: "",
    address: "",
    latitude: "",
    longitude: "",
    radius_meters: "100",
  });
  const [siteError, setSiteError] = useState("");
  const [isSavingSite, setIsSavingSite] = useState(false);

  const [scheduleModalOpen, setScheduleModalOpen] = useState(false);
  const [scheduleForm, setScheduleForm] = useState({
    schedule_name: "",
    start_time: "",
    end_time: "",
  });
  const [scheduleError, setScheduleError] = useState("");
  const [isSavingSchedule, setIsSavingSchedule] = useState(false);
  const [schedules, setSchedules] = useState([]);
  const [sites, setSites] = useState([]);
  const [assignTarget, setAssignTarget] = useState(null);
  const [assignForm, setAssignForm] = useState({
    schedule_id: "",
    default_site_id: "",
  });
  const [isAssigning, setIsAssigning] = useState(false);
  const [assignError, setAssignError] = useState("");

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

  useEffect(() => {
    const controller = new AbortController();
    const load = async () => {
      try {
        const [schedulesRes, sitesRes] = await Promise.all([
          api.get("/hr/schedules", { signal: controller.signal }),
          api.get("/hr/sites", { signal: controller.signal }),
        ]);
        setSchedules(schedulesRes.data.data);
        setSites(sitesRes.data.data);
      } catch (err) {
        if (err.name !== "CanceledError") console.error(err);
      }
    };

    load();
    return () => controller.abort();
  }, []);

  const refreshSchedulesAndSites = async () => {
    const [schedulesRes, sitesRes] = await Promise.all([
      api.get("/hr/schedules"),
      api.get("/hr/sites"),
    ]);
    setSchedules(schedulesRes.data.data);
    setSites(sitesRes.data.data);
  };

  const openAssignModal = (employee) => {
    setAssignTarget(employee);
    setAssignForm({
      schedule_id: employee.schedule_id || "",
      default_site_id: employee.default_site_id || "",
    });
    setAssignError("");
  };

  const closeAssignModal = () => setAssignTarget(null);

  const handleAssignSubmit = async (e) => {
    e.preventDefault();
    if (!assignForm.schedule_id || !assignForm.default_site_id) {
      setAssignError("Jadwal dan site wajib dipilih");
      return;
    }
    setIsAssigning(true);
    setAssignError("");
    try {
      await api.patch(`/hr/users/${assignTarget.id}/assign`, assignForm);
      closeAssignModal();
      const controller = new AbortController();
      fetchEmployees(controller.signal);
    } catch (err) {
      setAssignError(err.response?.data?.message || "Gagal menyimpan");
    } finally {
      setIsAssigning(false);
    }
  };

  const handleCreateSite = async (e) => {
    e.preventDefault();
    setSiteError("");
    if (!siteForm.site_name || !siteForm.latitude || !siteForm.longitude) {
      setSiteError("Nama site, latitude, dan longitude wajib diisi");
      return;
    }
    setIsSavingSite(true);
    try {
      await api.post("/hr/sites", {
        ...siteForm,
        latitude: parseFloat(siteForm.latitude),
        longitude: parseFloat(siteForm.longitude),
        radius_meters: parseInt(siteForm.radius_meters, 10) || 100,
      });
      setSiteModalOpen(false);
      setSiteForm({
        site_name: "",
        address: "",
        latitude: "",
        longitude: "",
        radius_meters: "100",
      });
      await refreshSchedulesAndSites();
    } catch (err) {
      setSiteError(err.response?.data?.message || "Gagal menyimpan site");
    } finally {
      setIsSavingSite(false);
    }
  };

  const handleCreateSchedule = async (e) => {
    e.preventDefault();
    setScheduleError("");
    if (
      !scheduleForm.schedule_name ||
      !scheduleForm.start_time ||
      !scheduleForm.end_time
    ) {
      setScheduleError("Semua field wajib diisi");
      return;
    }
    setIsSavingSchedule(true);
    try {
      await api.post("/hr/schedules", scheduleForm);
      setScheduleModalOpen(false);
      setScheduleForm({ schedule_name: "", start_time: "", end_time: "" });
      await refreshSchedulesAndSites();
    } catch (err) {
      setScheduleError(err.response?.data?.message || "Gagal menyimpan jadwal");
    } finally {
      setIsSavingSchedule(false);
    }
  };
  return (
    <div className="min-h-screen w-full bg-[#0B1120]">
      <Navbar />

      <main className="mx-auto max-w-5xl px-6 py-8">
        <HeaderDashboard
          selectedDate={selectedDate}
          setSelectedDate={setSelectedDate}
          today={today}
        />

        <SummaryCards summary={summary} />

        <EmployeeSection
          employees={employees}
          isLoadingEmployees={isLoadingEmployees}
          search={search}
          setSearch={setSearch}
          department={department}
          setDepartment={setDepartment}
          departments={departments}
          openAssignModal={openAssignModal}
          toggleActive={toggleActive}
          setScheduleModalOpen={setScheduleModalOpen}
          setSiteModalOpen={setSiteModalOpen}
        />

        <AttendanceSection summary={summary} />

        <MonthlyLateReport
          reportMonth={reportMonth}
          setReportMonth={setReportMonth}
          reportYear={reportYear}
          setReportYear={setReportYear}
          now={now}
          lateReport={lateReport}
          isLoadingReport={isLoadingReport}
        />

        <AssignModal
          assignTarget={assignTarget}
          assignForm={assignForm}
          setAssignForm={setAssignForm}
          schedules={schedules}
          sites={sites}
          assignError={assignError}
          isAssigning={isAssigning}
          handleAssignSubmit={handleAssignSubmit}
          closeAssignModal={closeAssignModal}
        />
      </main>

      <SiteModal
        siteModalOpen={siteModalOpen}
        setSiteModalOpen={setSiteModalOpen}
        siteForm={siteForm}
        setSiteForm={setSiteForm}
        siteError={siteError}
        isSavingSite={isSavingSite}
        handleCreateSite={handleCreateSite}
      />

      <ScheduleModal
        scheduleModalOpen={scheduleModalOpen}
        setScheduleModalOpen={setScheduleModalOpen}
        scheduleForm={scheduleForm}
        setScheduleForm={setScheduleForm}
        scheduleError={scheduleError}
        isSavingSchedule={isSavingSchedule}
        handleCreateSchedule={handleCreateSchedule}
      />
    </div>
  );
};

export default HRDashboardPage;
