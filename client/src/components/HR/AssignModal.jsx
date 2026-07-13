const AssignModal = ({
  assignTarget,
  assignForm,
  setAssignForm,
  schedules,
  sites,
  assignError,
  isAssigning,
  handleAssignSubmit,
  closeAssignModal,
}) => {
  if (!assignTarget) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4">
      <div className="w-full max-w-sm rounded-2xl border border-white/10 bg-[#0B1120] p-6 shadow-2xl">
        <h3 className="mb-1 text-sm font-medium text-white">
          Assign {assignTarget.username}
        </h3>

        <p className="mb-4 text-xs text-white/40">
          Tentukan jadwal kerja & site kantor karyawan ini
        </p>

        {assignError && (
          <div className="mb-3 rounded-lg bg-red-500/10 px-3 py-2 text-xs text-red-300">
            {assignError}
          </div>
        )}

        <form onSubmit={handleAssignSubmit} className="space-y-3">
          <div>
            <label className="mb-1 block text-xs text-white/50">
              Jadwal Kerja
            </label>

            <select
              value={assignForm.schedule_id}
              onChange={(e) =>
                setAssignForm({
                  ...assignForm,
                  schedule_id: e.target.value,
                })
              }
              className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white outline-none"
            >
              <option value="" className="bg-[#0B1120]">
                Pilih jadwal...
              </option>

              {schedules.map((schedule) => (
                <option
                  key={schedule.id}
                  value={schedule.id}
                  className="bg-[#0B1120]"
                >
                  {schedule.schedule_name} ({schedule.start_time} -{" "}
                  {schedule.end_time})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs text-white/50">
              Site Kantor
            </label>

            <select
              value={assignForm.default_site_id}
              onChange={(e) =>
                setAssignForm({
                  ...assignForm,
                  default_site_id: e.target.value,
                })
              }
              className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white outline-none"
            >
              <option value="" className="bg-[#0B1120]">
                Pilih site...
              </option>

              {sites.map((site) => (
                <option key={site.id} value={site.id} className="bg-[#0B1120]">
                  {site.site_name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex gap-2 pt-2">
            <button
              type="button"
              onClick={closeAssignModal}
              className="flex-1 rounded-lg border border-white/10 py-2 text-sm text-white/70 hover:bg-white/5"
            >
              Batal
            </button>

            <button
              type="submit"
              disabled={isAssigning}
              className="flex-1 rounded-lg bg-linear-to-r from-indigo-500 to-violet-500 py-2 text-sm font-medium text-white hover:opacity-90 disabled:opacity-50"
            >
              {isAssigning ? "..." : "Simpan"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AssignModal;
