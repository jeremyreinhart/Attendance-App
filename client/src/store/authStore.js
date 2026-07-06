import { create } from "zustand";
import { api } from "../service/api.js";

const useAuthStore = create((set) => ({
  user: null, // data user yang login: { id, nip, username, email, role, ... }
  isAuthenticated: false,
  isLoading: true, // true selagi cek status login pertama kali (saat app di-refresh)

  // Dipanggil sekali saat app pertama kali dimuat (lihat App.jsx nanti),
  // untuk cek apakah cookie jwt yang ada di browser masih valid.
  checkAuth: async () => {
    try {
      const res = await api.get("/auth/me");
      set({ user: res.data.user, isAuthenticated: true, isLoading: false });
    } catch (error) {
      set({ user: null, isAuthenticated: false, isLoading: false });
    }
  },

  login: async (email, password) => {
    const res = await api.post("/auth/login", { email, password });
    set({ user: res.data.user, isAuthenticated: true });
    return res.data.user;
  },

  register: async (payload) => {
    const res = await api.post("/auth/register", payload);
    set({ user: res.data.user, isAuthenticated: true });
    return res.data.user;
  },

  logout: async () => {
    try {
      await api.post("/auth/logout");
    } catch (error) {
      console.error("Logout error:", error.message);
    } finally {
      set({ user: null, isAuthenticated: false });
    }
  },
}));

export default useAuthStore;
