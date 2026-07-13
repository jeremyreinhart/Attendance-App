const ScheduleModal = ({
  scheduleModalOpen,
  setScheduleModalOpen,
  scheduleForm,
  setScheduleForm,
  scheduleError,
  isSavingSchedule,
  handleCreateSchedule,
}) => {
  if (!scheduleModalOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4">
      <div className="w-full max-w-sm rounded-2xl border border-white/10 bg-[#0B1120] p-6 shadow-2xl">
        <h3 className="mb-4 text-sm font-medium text-white">
          Tambah Jadwal Kerja
        </h3>

        {scheduleError && (
          <div className="mb-3 rounded-lg bg-red-500/10 px-3 py-2 text-xs text-red-300">
            {scheduleError}
          </div>
        )}

        <form onSubmit={handleCreateSchedule} className="space-y-3">
          <input
            placeholder="Nama jadwal (mis. Shift Pagi)"
            value={scheduleForm.schedule_name}
            onChange={(e) =>
              setScheduleForm({
                ...scheduleForm,
                schedule_name: e.target.value,
              })
            }
            className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder-white/40 outline-none"
          />

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="mb-1 block text-xs text-white/50">
                Jam Masuk
              </label>

              <input
                type="time"
                value={scheduleForm.start_time}
                onChange={(e) =>
                  setScheduleForm({
                    ...scheduleForm,
                    start_time: e.target.value,
                  })
                }
                className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs text-white/50">
                Jam Pulang
              </label>

              <input
                type="time"
                value={scheduleForm.end_time}
                onChange={(e) =>
                  setScheduleForm({
                    ...scheduleForm,
                    end_time: e.target.value,
                  })
                }
                className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white outline-none"
              />
            </div>
          </div>

          <div className="flex gap-2 pt-2">
            <button
              type="button"
              onClick={() => setScheduleModalOpen(false)}
              className="flex-1 rounded-lg border border-white/10 py-2 text-sm text-white/70 hover:bg-white/5"
            >
              Batal
            </button>

            <button
              type="submit"
              disabled={isSavingSchedule}
              className="flex-1 rounded-lg bg-linear-to-r from-indigo-500 to-violet-500 py-2 text-sm font-medium text-white hover:opacity-90 disabled:opacity-50"
            >
              {isSavingSchedule ? "..." : "Simpan"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ScheduleModal;
