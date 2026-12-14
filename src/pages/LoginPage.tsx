import { useState } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import "../styles/pages/LoginPage.css";

// One page, two variants (same pattern as AttributePage / QuestPage):
//   - "login":  email + password
//   - "signup": username + email + password
// Shared fields, styles and submit flow live here once; the variant only
// decides which extra field to show, which action to call and which
// translation keys to use.
type AuthVariant = "login" | "signup";

// Mirrors the backend's newUserSchema (name: 3–50, password: 8–128).
const USERNAME_MIN = 3;
const USERNAME_MAX = 50;
const PASSWORD_MIN = 8;
const PASSWORD_MAX = 128;

export default function LoginPage({
  variant = "login",
}: {
  variant?: AuthVariant;
}) {
  const { t } = useTranslation();
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isSignup = variant === "signup";
  // Translation namespace for the variant-specific strings.
  const k = isSignup ? "signup" : "login";
  const from = (location.state as { from?: string })?.from || "/";

  function getSignupErrorMessage(err: unknown) {
    const status = axios.isAxiosError(err) ? err.response?.status : undefined;
    if (status === 409) return t("signup.errors.emailTaken");
    if (status === 400) return t("signup.errors.invalid");
    if (axios.isAxiosError(err) && !err.response) return t("errors.network");
    return t("errors.unknown");
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    // HTML `required` accepts whitespace-only values; the backend trims the
    // username before checking its length, so do the same here.
    const trimmedUsername = username.trim();
    if (isSignup && trimmedUsername.length < USERNAME_MIN) {
      setError(t("signup.errors.usernameLength", { min: USERNAME_MIN }));
      return;
    }

    setIsSubmitting(true);
    try {
      if (isSignup) {
        await register(trimmedUsername, email, password);
      } else {
        await login(email, password);
      }
      navigate(from, { replace: true });
    } catch (err) {
      setError(isSignup ? getSignupErrorMessage(err) : t("login.error"));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section className="login-page">
      <div className="login-page__card">
        <h1 className="login-page__title">{t(`${k}.title`)}</h1>

        <form onSubmit={handleSubmit} className="login-page__form">
          {isSignup && (
            <div className="login-page__field">
              <label htmlFor="username" className="login-page__label">
                {t("signup.username")}
              </label>
              <input
                id="username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                minLength={USERNAME_MIN}
                maxLength={USERNAME_MAX}
                autoComplete="username"
                className="login-page__input"
              />
            </div>
          )}

          <div className="login-page__field">
            <label htmlFor="email" className="login-page__label">
              {t("login.email")}
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
              className="login-page__input"
            />
          </div>

          <div className="login-page__field">
            <label htmlFor="password" className="login-page__label">
              {t("login.password")}
            </label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              // Length rules only on sign-up: on login, a wrong password
              // should simply fail as "invalid credentials".
              minLength={isSignup ? PASSWORD_MIN : undefined}
              maxLength={isSignup ? PASSWORD_MAX : undefined}
              autoComplete={isSignup ? "new-password" : "current-password"}
              className="login-page__input"
            />
          </div>

          {error && (
            <p role="alert" className="login-page__error">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="btn-primary mt-4 disabled:opacity-50"
          >
            {isSubmitting ? t(`${k}.submitting`) : t(`${k}.submit`)}
          </button>
        </form>

        <p className="login-page__switch">
          {isSignup ? t("signup.haveAccount") : t("login.noAccount")}{" "}
          <Link
            to={isSignup ? "/login" : "/signup"}
            state={location.state}
            className="login-page__switch-link"
          >
            {isSignup ? t("signup.toLogin") : t("login.toSignup")}
          </Link>
        </p>
      </div>
    </section>
  );
}
