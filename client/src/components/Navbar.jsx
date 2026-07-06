import { useState } from "react";
import useAuthStore from "../store/authStore.js";
import { useNavigate } from "react-router-dom";
import { api } from "../service/api.js";

const Navbar = () => {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  const [openProfile, setOpenProfile] = useState(false);

  const [form, setForm] = useState({
    username: "",
    phone: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    try {
      const res = await api.patch("/auth/me", {
        username: form.username,
        phone: form.phone,
        password: form.password || undefined,
      });

      // update global auth store
      useAuthStore.setState({ user: res.data.user });

      setMessage({
        type: "success",
        text: "Profile berhasil diperbarui",
      });

      setForm((prev) => ({ ...prev, password: "" }));
    } catch (err) {
      setMessage({
        type: "error",
        text: err.response?.data?.message || "Gagal update profile",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <>
      <nav className="flex items-center justify-between border-b border-white/10 bg-[#0B1120] px-6 py-4">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-linear-to-br from-indigo-400 to-violet-500">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              className="h-4.5 w-4.5 text-white"
            >
              <path
                d="M12 7v5l3 3M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>

          <span className="text-lg font-semibold tracking-tight text-white">
            Attendly
          </span>
        </div>

        <div className="flex items-center gap-4">
          <button
            onClick={() => {
              setForm({
                username: user?.username || "",
                phone: user?.phone || "",
                password: "",
              });
              setOpenProfile(true);
            }}
            className="text-sm text-white/60 hover:text-white"
          >
            {user?.username}
          </button>

          <button
            onClick={handleLogout}
            className="rounded-lg border border-white/10 bg-white/5 px-3.5 py-1.5 text-sm text-white/80 transition hover:bg-white/10"
          >
            Keluar
          </button>
        </div>
      </nav>

      {openProfile && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60">
          <div className="w-full max-w-md rounded-xl border border-white/10 bg-[#0B1120] p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-white font-semibold">Update Profile</h2>
              <button
                onClick={() => setOpenProfile(false)}
                className="text-white/60 hover:text-white"
              >
                ✕
              </button>
            </div>

            {message && (
              <div
                className={`mb-3 rounded-lg px-3 py-2 text-sm ${
                  message.type === "success"
                    ? "bg-emerald-500/10 text-emerald-300"
                    : "bg-red-500/10 text-red-300"
                }`}
              >
                {message.text}
              </div>
            )}

            {/* FORM */}
            <form onSubmit={handleUpdateProfile} className="space-y-3">
              <input
                name="username"
                value={form.username}
                onChange={handleChange}
                placeholder="Username"
                className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white outline-none"
              />

              <input
                name="phone"
                value={form.phone}
                onChange={handleChange}
                placeholder="Phone"
                className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white outline-none"
              />

              <input
                name="password"
                type="password"
                value={form.password}
                onChange={handleChange}
                placeholder="Password baru (optional)"
                className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white outline-none"
              />

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-lg bg-indigo-500 py-2 text-sm font-medium text-white disabled:opacity-50"
              >
                {loading ? "Menyimpan..." : "Update Profile"}
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
};

export default Navbar;
