import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import useAuthStore from "../store/authStore";
import AuthLayout from "../components/AuthLayout";

const inputClass =
  "w-full rounded-lg border border-white/10 bg-white/5 px-3.5 py-2.5 text-sm text-white placeholder-white/40 outline-none transition focus:border-indigo-400/60 focus:bg-white/10";

const RegisterPage = () => {
  const [form, setForm] = useState({
    nip: "",
    username: "",
    email: "",
    password: "",
    department: "",
    position: "",
    phone: "",
  });
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const register = useAuthStore((state) => state.register);
  const navigate = useNavigate();

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setIsSubmitting(true);
    try {
      await register(form);
      navigate("/employee-dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Registrasi gagal");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthLayout>
      {error && (
        <div className="mb-4 rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-300">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <input
            name="nip"
            placeholder="NIP"
            value={form.nip}
            onChange={handleChange}
            required
            className={inputClass}
          />
          <input
            name="username"
            placeholder="Nama"
            value={form.username}
            onChange={handleChange}
            required
            className={inputClass}
          />
        </div>

        <input
          type="email"
          name="email"
          placeholder="Email"
          value={form.email}
          onChange={handleChange}
          required
          className={inputClass}
        />

        <input
          type="password"
          name="password"
          placeholder="Password"
          value={form.password}
          onChange={handleChange}
          required
          minLength={6}
          className={inputClass}
        />

        <div className="grid grid-cols-2 gap-3">
          <input
            name="department"
            placeholder="Departemen"
            value={form.department}
            onChange={handleChange}
            className={inputClass}
          />
          <input
            name="position"
            placeholder="Posisi"
            value={form.position}
            onChange={handleChange}
            className={inputClass}
          />
        </div>

        <input
          name="phone"
          placeholder="No. Telepon"
          value={form.phone}
          onChange={handleChange}
          className={inputClass}
        />

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full rounded-lg bg-linear-to-r from-indigo-500 to-violet-500 py-2.5 text-sm font-medium text-white transition hover:opacity-90 disabled:opacity-50"
        >
          {isSubmitting ? "..." : "Daftar"}
        </button>
      </form>

      <p className="mt-5 text-center text-xs text-white/40">
        Sudah punya akun?{" "}
        <Link to="/login" className="text-indigo-300 hover:text-indigo-200">
          Masuk
        </Link>
      </p>
    </AuthLayout>
  );
};

export default RegisterPage;
