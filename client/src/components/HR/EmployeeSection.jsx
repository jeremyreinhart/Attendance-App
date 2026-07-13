const EmployeeSection = ({
  employees,
  isLoadingEmployees,
  search,
  setSearch,
  department,
  setDepartment,
  departments,
  openAssignModal,
  toggleActive,
  setScheduleModalOpen,
  setSiteModalOpen,
}) => {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/6 p-6">
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 flex-col gap-3 sm:flex-row">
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

        <div className="flex gap-2">
          <button
            onClick={() => setScheduleModalOpen(true)}
            className="rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-white/70 hover:bg-white/10"
          >
            + Tambah Jadwal
          </button>

          <button
            onClick={() => setSiteModalOpen(true)}
            className="rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-white/70 hover:bg-white/10"
          >
            + Tambah Site
          </button>
        </div>
      </div>

      {/* Content */}

      {isLoadingEmployees ? (
        <p className="text-sm text-white/40">Memuat...</p>
      ) : employees.length === 0 ? (
        <p className="text-sm text-white/40">Tidak ada karyawan yang cocok</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-white/10 text-white/40">
                <th className="pb-2 font-normal">NIP</th>
                <th className="pb-2 font-normal">Nama</th>
                <th className="pb-2 font-normal">Department</th>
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

                  <td className="space-x-2 py-2.5 text-right">
                    <button
                      onClick={() => openAssignModal(emp)}
                      className="rounded-lg border border-white/10 px-3 py-1 text-xs text-white/70 transition hover:bg-white/10"
                    >
                      Assign
                    </button>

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
  );
};

export default EmployeeSection;
