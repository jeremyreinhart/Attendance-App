const AuthLayout = ({ children }) => {
  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-[#0B1120] flex items-center justify-center px-4">
      <div className="pointer-events-none absolute -top-40 -left-32 h-96 w-96 rounded-full bg-indigo-600/40 blur-3xl" />
      <div className="pointer-events-none absolute top-1/3 -right-32 h-96 w-96 rounded-full bg-violet-600/30 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-40 left-1/4 h-96 w-96 rounded-full bg-cyan-500/20 blur-3xl" />

      <div className="relative z-10 w-full max-w-sm">
        <div className="mb-8 flex items-center justify-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-linear-to-br from-indigo-400 to-violet-500">
            <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5 text-white">
              <path
                d="M12 7v5l3 3M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <span className="text-xl font-semibold tracking-tight text-white">
            Attendly
          </span>
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/6 p-7 shadow-2xl backdrop-blur-xl">
          {children}
        </div>
      </div>
    </div>
  );
};

export default AuthLayout;
