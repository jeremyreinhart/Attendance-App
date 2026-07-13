const SiteModal = ({
  siteModalOpen,
  setSiteModalOpen,
  siteForm,
  setSiteForm,
  siteError,
  isSavingSite,
  handleCreateSite,
}) => {
  if (!siteModalOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4">
      <div className="w-full max-w-sm rounded-2xl border border-white/10 bg-[#0B1120] p-6 shadow-2xl">
        <h3 className="mb-4 text-sm font-medium text-white">
          Tambah Site Baru
        </h3>

        {siteError && (
          <div className="mb-3 rounded-lg bg-red-500/10 px-3 py-2 text-xs text-red-300">
            {siteError}
          </div>
        )}

        <form onSubmit={handleCreateSite} className="space-y-3">
          <input
            placeholder="Nama site"
            value={siteForm.site_name}
            onChange={(e) =>
              setSiteForm({
                ...siteForm,
                site_name: e.target.value,
              })
            }
            className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder-white/40 outline-none"
          />

          <input
            placeholder="Alamat (opsional)"
            value={siteForm.address}
            onChange={(e) =>
              setSiteForm({
                ...siteForm,
                address: e.target.value,
              })
            }
            className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder-white/40 outline-none"
          />

          <div className="grid grid-cols-2 gap-2">
            <input
              placeholder="Latitude"
              value={siteForm.latitude}
              onChange={(e) =>
                setSiteForm({
                  ...siteForm,
                  latitude: e.target.value,
                })
              }
              className="rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder-white/40 outline-none"
            />

            <input
              placeholder="Longitude"
              value={siteForm.longitude}
              onChange={(e) =>
                setSiteForm({
                  ...siteForm,
                  longitude: e.target.value,
                })
              }
              className="rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder-white/40 outline-none"
            />
          </div>

          <input
            placeholder="Radius (meter)"
            value={siteForm.radius_meters}
            onChange={(e) =>
              setSiteForm({
                ...siteForm,
                radius_meters: e.target.value,
              })
            }
            className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder-white/40 outline-none"
          />

          <div className="flex gap-2 pt-2">
            <button
              type="button"
              onClick={() => setSiteModalOpen(false)}
              className="flex-1 rounded-lg border border-white/10 py-2 text-sm text-white/70 hover:bg-white/5"
            >
              Batal
            </button>

            <button
              type="submit"
              disabled={isSavingSite}
              className="flex-1 rounded-lg bg-linear-to-r from-indigo-500 to-violet-500 py-2 text-sm font-medium text-white hover:opacity-90 disabled:opacity-50"
            >
              {isSavingSite ? "..." : "Simpan"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default SiteModal;
