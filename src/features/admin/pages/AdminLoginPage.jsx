import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { clearAdminError, loginAdmin } from "@/features/admin/store/adminSlice";
import { MOCK_CREDENTIALS, USE_MOCK } from "@/features/admin/api/config";
import { AdminIcon } from "@/features/admin/components/AdminIcon";
import { Field, Input } from "@/features/admin/components/Field";
import { btnPrimary } from "@/features/admin/utils/styles";

export function AdminLoginPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated, loading, error } = useSelector((state) => state.admin);
  const [email, setEmail] = useState(USE_MOCK ? MOCK_CREDENTIALS.email : "");
  const [password, setPassword] = useState(USE_MOCK ? MOCK_CREDENTIALS.password : "");
  const [showPassword, setShowPassword] = useState(false);
  const message = location.state?.message;

  useEffect(() => {
    if (isAuthenticated) navigate("/admin", { replace: true });
  }, [isAuthenticated, navigate]);

  const submit = async (event) => {
    event.preventDefault();
    const result = await dispatch(loginAdmin({ email, password }));
    if (loginAdmin.fulfilled.match(result)) {
      const from = location.state?.from;
      navigate(from && from !== "/admin/login" ? from : "/admin", { replace: true });
    }
  };

  return (
    <div className="grid min-h-screen bg-ivory font-sans text-ink lg:grid-cols-[1.02fr_.98fr]">
      <section className="relative hidden overflow-hidden bg-red px-12 py-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full border-[24px] border-white/10" />
        <div className="absolute -bottom-24 -left-16 h-80 w-80 rounded-full border-[30px] border-black/10" />
        <div className="absolute right-16 top-1/3 rotate-12 font-pixel text-[10px] uppercase tracking-[.3em] text-white/40">
          cute finds · happy minds
        </div>

        <Link to="/" className="relative flex w-fit items-center gap-3">
          <span className="flex h-12 w-12 items-center justify-center rounded-full border border-white bg-yellow text-ink shadow-[3px_3px_0_#5B0F1B]">
            <AdminIcon name="sparkle" className="h-6 w-6" />
          </span>
          <span>
            <span className="block font-display text-3xl leading-none">craftestic creator</span>
            <span className="mt-1 block font-pixel text-[8px] uppercase tracking-[.24em] text-white/60">
              happy back office
            </span>
          </span>
        </Link>

        <div className="relative max-w-lg">
          <p className="font-pixel text-[9px] uppercase tracking-[.22em] text-yellow">
            the admin side of happy
          </p>
          <h1 className="mt-4 font-display text-5xl leading-[1.02] xl:text-6xl">
            tiny shop.
            <br />
            big happy.
          </h1>
          <p className="mt-5 max-w-md text-sm leading-7 text-white/75">
            Keep the products cute, the orders moving and the little details feeling like craftestic creator.
            Everything you need, in one calm corner.
          </p>
          <div className="mt-8 grid gap-3 sm:grid-cols-3">
            {[
              ["box", "products"],
              ["bag", "orders"],
              ["users", "customers"],
            ].map(([icon, label]) => (
              <div
                key={label}
                className="rounded-2xl border border-white/20 bg-white/10 px-4 py-3 backdrop-blur-sm"
              >
                <AdminIcon name={icon} className="h-5 w-5 text-yellow" />
                <p className="mt-2 text-xs font-semibold capitalize">{label}</p>
              </div>
            ))}
          </div>
        </div>

        <p className="relative font-pixel text-[8px] uppercase tracking-[.18em] text-white/40">
          handmade with love · packed with care
        </p>
      </section>

      <section className="flex items-center justify-center px-5 py-10 sm:px-8">
        <div className="w-full max-w-[400px]">
          <Link to="/" className="mb-8 flex w-fit items-center gap-3 lg:hidden">
            <span className="flex h-10 w-10 items-center justify-center rounded-full border border-ink bg-red text-white">
              <AdminIcon name="sparkle" className="h-5 w-5" />
            </span>
            <span className="font-display text-2xl text-ink">craftestic creator</span>
          </Link>

          <p className="font-pixel text-[9px] uppercase tracking-[.2em] text-red">welcome back</p>
          <h2 className="mt-3 font-display text-4xl leading-none text-ink">hey, boss.</h2>
          <p className="mt-2 text-sm leading-6 text-ink/55">
            Sign in to manage products, orders and the little world behind craftestic creator.
          </p>

          {message && (
            <p className="mt-5 rounded-xl border border-[#e8c56b] bg-butter px-4 py-3 text-xs font-medium leading-5 text-ink/70">
              {message}
            </p>
          )}

          {error && (
            <p
              role="alert"
              className="mt-5 flex items-start gap-2 rounded-xl border border-red bg-red/5 px-4 py-3 text-xs font-medium leading-5 text-red"
            >
              <AdminIcon name="warning" className="mt-0.5 h-4 w-4 shrink-0" />
              {error}
            </p>
          )}

          <form onSubmit={submit} className="mt-6 space-y-4">
            <Field label="email address" required>
              <Input
                type="email"
                autoComplete="username"
                required
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value);
                  if (error) dispatch(clearAdminError());
                }}
                placeholder="you@craftestic creator.in"
              />
            </Field>

            <Field label="password" required>
              <div className="relative">
                <Input
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(event) => {
                    setPassword(event.target.value);
                    if (error) dispatch(clearAdminError());
                  }}
                  placeholder="your secret password"
                  className="pr-11"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((value) => !value)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-1 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-ink/40 transition hover:text-red"
                >
                  <AdminIcon name={showPassword ? "eyeOff" : "eye"} className="h-4 w-4" />
                </button>
              </div>
            </Field>

            <button type="submit" disabled={loading} className={`${btnPrimary} w-full`}>
              {loading ? "opening the back office…" : "let me in"}
              {!loading && <AdminIcon name="arrow" className="h-4 w-4" />}
            </button>
          </form>

          {USE_MOCK && (
            <div className="mt-6 rounded-2xl border border-ink/10 bg-butter/70 p-4">
              <div className="flex items-center gap-2">
                <AdminIcon name="sparkle" className="h-4 w-4 text-red" />
                <p className="font-pixel text-[8px] uppercase tracking-[.16em] text-ink/55">
                  demo mode
                </p>
              </div>
              <p className="mt-2 text-xs leading-5 text-ink/55">
                This build uses sample data saved in your browser. No real orders or accounts are
                connected.
              </p>
              <div className="mt-3 grid gap-1 font-mono text-[11px] text-ink/70">
                <span>email: {MOCK_CREDENTIALS.email}</span>
                <span>password: {MOCK_CREDENTIALS.password}</span>
              </div>
            </div>
          )}

          <p className="mt-8 text-center text-xs text-ink/40">
            <Link to="/" className="font-semibold text-ink/60 underline decoration-red/40 underline-offset-4 hover:text-red">
              back to the shop
            </Link>
          </p>
        </div>
      </section>
    </div>
  );
}
