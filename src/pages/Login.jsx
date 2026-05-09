import { useMemo, useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import AuthShell from "../components/auth/AuthShell";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";

function isValidEmail(email) {
  return /\S+@\S+\.\S+/.test(email);
}

export default function Login() {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();
  const { login, demoCredentials, isAuthenticated } = useAuth();
  const redirectPath = useMemo(
    () => location.state?.from?.pathname || "/",
    [location.state],
  );

  const [formData, setFormData] = useState({
    email: demoCredentials.email,
    password: demoCredentials.password,
    remember: true,
  });
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (isAuthenticated) {
    return <Navigate to={redirectPath} replace />;
  }

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;
    setFormData((currentData) => ({
      ...currentData,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (!formData.email.trim() || !formData.password.trim()) {
      setError("Please enter both your email address and password.");
      return;
    }

    if (!isValidEmail(formData.email)) {
      setError("Please enter a valid email address.");
      return;
    }

    try {
      setIsSubmitting(true);
      await login(formData);
      navigate(redirectPath, { replace: true });
    } catch (submissionError) {
      setError(submissionError.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthShell
      badge="Login"
      title="Welcome back to your premium shopper account."
      description="Sign in to continue shopping, keep your saved details ready for checkout, and manage your account with a more realistic storefront flow."
      footerText="Don't have an account yet?"
      footerLinkLabel="Create one now"
      footerLinkTo="/register"
    >
      <div className="max-w-xl">
        <p className="text-xs font-semibold uppercase tracking-[0.35em] text-bronze">{t("login", "Login")}</p>
        <h2 className="mt-3 text-4xl font-semibold text-ink sm:text-5xl">{t("signIn", "Sign in")}</h2>
        <p className="mt-4 text-sm leading-7 text-stone-500">
          Use your email and password to access faster checkout and a saved shopping session.
        </p>

        {location.state?.from ? (
          <div className="mt-6 rounded-3xl border border-bronze/20 bg-bronze/10 px-5 py-4 text-sm leading-7 text-stone-700">
            Please log in first to continue to checkout.
          </div>
        ) : null}

        <div className="mt-6 rounded-3xl bg-pearl px-5 py-5 text-sm leading-7 text-stone-600">
          Demo account: <span className="font-semibold text-ink">{demoCredentials.email}</span>
          {" / "}
          <span className="font-semibold text-ink">{demoCredentials.password}</span>
        </div>

        <form onSubmit={handleSubmit} className="mt-8 space-y-5">
          <div>
            <label className="mb-2 block text-sm font-semibold text-ink" htmlFor="login-email">
              {t("emailAddress", "Email Address")}
            </label>
            <input
              id="login-email"
              name="email"
              type="email"
              value={formData.email}
              onChange={handleChange}
              className="input-field"
              placeholder="you@example.com"
              autoComplete="email"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-ink" htmlFor="login-password">
              {t("password", "Password")}
            </label>
            <input
              id="login-password"
              name="password"
              type="password"
              value={formData.password}
              onChange={handleChange}
              className="input-field"
              placeholder="Enter your password"
              autoComplete="current-password"
            />
          </div>

          <label className="flex items-center gap-3 text-sm text-stone-500">
            <input
              type="checkbox"
              name="remember"
              checked={formData.remember}
              onChange={handleChange}
              className="h-4 w-4 rounded border-stone-300 text-bronze focus:ring-bronze"
            />
            Keep me signed in on this device
          </label>

          {error ? (
            <div className="rounded-3xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-600">
              {error}
            </div>
          ) : null}

          <button
            type="submit"
            disabled={isSubmitting}
            className="pill-button w-full bg-ink text-pearl hover:bg-bronze disabled:cursor-not-allowed disabled:bg-stone-300"
          >
            {isSubmitting ? t("signingIn", "Signing in...") : t("login", "Login")}
          </button>
        </form>

        <p className="mt-5 text-sm text-stone-500">
          Need a new account?{" "}
          <Link to="/register" className="font-semibold text-bronze hover:text-ink">
            Register here
          </Link>
        </p>
      </div>
    </AuthShell>
  );
}
