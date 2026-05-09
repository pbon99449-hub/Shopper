import { useMemo, useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import AuthShell from "../components/auth/AuthShell";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";

function isValidEmail(email) {
  return /\S+@\S+\.\S+/.test(email);
}

function getPasswordStrength(password) {
  let score = 0;

  if (password.length >= 8) {
    score += 1;
  }

  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) {
    score += 1;
  }

  if (/\d/.test(password)) {
    score += 1;
  }

  if (/[^A-Za-z0-9]/.test(password)) {
    score += 1;
  }

  if (score <= 1) {
    return { label: "Weak", color: "bg-red-400" };
  }

  if (score <= 3) {
    return { label: "Good", color: "bg-amber-400" };
  }

  return { label: "Strong", color: "bg-emerald-500" };
}

export default function Register() {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();
  const { register, isAuthenticated } = useAuth();
  const redirectPath = useMemo(
    () => location.state?.from?.pathname || "/",
    [location.state],
  );

  const [formData, setFormData] = useState({
    fullName: "",
    phone: "",
    email: "",
    password: "",
    confirmPassword: "",
    acceptTerms: false,
  });
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (isAuthenticated) {
    return <Navigate to={redirectPath} replace />;
  }

  const passwordStrength = getPasswordStrength(formData.password);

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

    if (!formData.fullName.trim() || !formData.phone.trim()) {
      setError("Please complete your full name and phone number.");
      return;
    }

    if (!isValidEmail(formData.email)) {
      setError("Please enter a valid email address.");
      return;
    }

    if (formData.password.length < 8) {
      setError("Password must be at least 8 characters long.");
      return;
    }

    if (!/[A-Z]/.test(formData.password) || !/\d/.test(formData.password)) {
      setError("Use at least one uppercase letter and one number in your password.");
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (!formData.acceptTerms) {
      setError("Please accept the terms to create your account.");
      return;
    }

    try {
      setIsSubmitting(true);
      await register(formData);
      navigate(redirectPath, { replace: true });
    } catch (submissionError) {
      setError(submissionError.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthShell
      badge="Register"
      title="Create an account that feels ready for real checkout."
      description="Register with your name, email, phone number, and password. Your account stays saved locally so the storefront behaves like a realistic auth flow."
      footerText="Already have an account?"
      footerLinkLabel="Sign in instead"
      footerLinkTo="/login"
    >
      <div className="max-w-xl">
        <p className="text-xs font-semibold uppercase tracking-[0.35em] text-bronze">
          {t("register", "Register")}
        </p>
        <h2 className="mt-3 text-4xl font-semibold text-ink sm:text-5xl">
          Create your account
        </h2>
        <p className="mt-4 text-sm leading-7 text-stone-500">
          Save your profile and move through checkout with fewer steps next time.
        </p>

        <form onSubmit={handleSubmit} className="mt-8 space-y-5">
          <div>
            <label className="mb-2 block text-sm font-semibold text-ink" htmlFor="register-name">
              {t("fullName", "Full Name")}
            </label>
            <input
              id="register-name"
              name="fullName"
              value={formData.fullName}
              onChange={handleChange}
              className="input-field"
              placeholder="Ariana Blake"
              autoComplete="name"
            />
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-semibold text-ink" htmlFor="register-email">
                {t("emailAddress", "Email Address")}
              </label>
              <input
                id="register-email"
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
              <label className="mb-2 block text-sm font-semibold text-ink" htmlFor="register-phone">
                {t("phoneNumber", "Phone Number")}
              </label>
              <input
                id="register-phone"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                className="input-field"
                placeholder="+1 555 010 2026"
                autoComplete="tel"
              />
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label
                className="mb-2 block text-sm font-semibold text-ink"
                htmlFor="register-password"
              >
                {t("password", "Password")}
              </label>
              <input
                id="register-password"
                name="password"
                type="password"
                value={formData.password}
                onChange={handleChange}
                className="input-field"
                placeholder="Minimum 8 characters"
                autoComplete="new-password"
              />
            </div>

            <div>
              <label
                className="mb-2 block text-sm font-semibold text-ink"
                htmlFor="register-confirm-password"
              >
                Confirm Password
              </label>
              <input
                id="register-confirm-password"
                name="confirmPassword"
                type="password"
                value={formData.confirmPassword}
                onChange={handleChange}
                className="input-field"
                placeholder="Repeat your password"
                autoComplete="new-password"
              />
            </div>
          </div>

          <div className="rounded-3xl bg-pearl px-5 py-5 text-sm leading-7 text-stone-600">
            <div className="flex items-center justify-between gap-4">
              <span>Password strength</span>
              <span className="font-semibold text-ink">{passwordStrength.label}</span>
            </div>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-white">
              <div
                className={`h-full rounded-full transition-all ${passwordStrength.color}`}
                style={{
                  width:
                    passwordStrength.label === "Weak"
                      ? "33%"
                      : passwordStrength.label === "Good"
                        ? "66%"
                        : "100%",
                }}
              />
            </div>
            <p className="mt-3 text-xs uppercase tracking-[0.2em] text-stone-400">
              Use uppercase letters, numbers, and at least 8 characters
            </p>
          </div>

          <label className="flex items-start gap-3 text-sm leading-7 text-stone-500">
            <input
              type="checkbox"
              name="acceptTerms"
              checked={formData.acceptTerms}
              onChange={handleChange}
              className="mt-1 h-4 w-4 rounded border-stone-300 text-bronze focus:ring-bronze"
            />
            <span>I agree to the terms, privacy notice, and account storage on this device.</span>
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
            {isSubmitting ? t("creatingAccount", "Creating account...") : t("createAccount", "Create Account")}
          </button>
        </form>

        <p className="mt-5 text-sm text-stone-500">
          Already registered?{" "}
          <Link to="/login" className="font-semibold text-bronze hover:text-ink">
            Login here
          </Link>
        </p>
      </div>
    </AuthShell>
  );
}
