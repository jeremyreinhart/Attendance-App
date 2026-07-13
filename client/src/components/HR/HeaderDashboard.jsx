const HeaderDashboard = ({ selectedDate, setSelectedDate, today }) => {
  return (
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
  );
};

export default HeaderDashboard;
