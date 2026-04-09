import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

// Optional navigation state passed to the login page.
type LoginLocationState = {
  // Route to redirect to after successful login.
  from?: string;
  // Optional message shown when the user is redirected here.
  message?: string;
};

// Login page for authenticating existing users.
export function LoginPage() {
  // Controlled form state for user credentials.
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  // Error message displayed when login fails.
  const [error, setError] = useState("");

  const navigate = useNavigate();
  const location = useLocation();
  // Login action provided by the authentication context.
  const { login } = useAuth();

  // Safely read optional redirect/message state from the router location.
  const state = (location.state as LoginLocationState | null) ?? null;

  // Handle login form submission.
  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    try {
      // Attempt authentication with the entered credentials.
      await login({ email, password });

      // Redirect to the original protected route if available, otherwise go home.
      const redirectTo = state?.from || "/";
      navigate(redirectTo, { replace: true });
    } catch (err: any) {
      console.error("Login error:", err);
      setError(err.response?.data?.message ?? "Login failed");
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-shell">
        <div className="auth-aside">
          <div>
            <div className="auth-brand">GiftMate</div>
            <div className="auth-eyebrow">Welcome back</div>
            <h1 className="auth-title">Sign in to continue your gifting journey.</h1>
            <p className="auth-text">
              Access your cart, orders, and personalized gift box flow in one place.
            </p>

            <div className="auth-points">
              {/* Short benefits list shown on the side panel */}
              <div className="auth-point">
                <div className="auth-pointDot" />
                <div>Track your orders and payment status</div>
              </div>

              <div className="auth-point">
                <div className="auth-pointDot" />
                <div>Resume checkout and protected actions</div>
              </div>

              <div className="auth-point">
                <div className="auth-pointDot" />
                <div>Save your personalized gifting experience</div>
              </div>
            </div>
          </div>
        </div>

        <div className="auth-box">
          <div className="auth-card">
            <h2 className="auth-cardTitle">Login</h2>
            <p className="auth-cardSubtitle">Enter your account details.</p>

            {/* Informational message passed from another page */}
            {state?.message ? (
              <div className="auth-alert">{state.message}</div>
            ) : null}

            {/* Error alert shown when authentication fails */}
            {error ? (
              <div className="auth-alert auth-alert--error">{error}</div>
            ) : null}

            <form className="auth-form" onSubmit={handleSubmit}>
              <div className="auth-field">
                <label className="auth-label" htmlFor="login-email">
                  Email
                </label>
                <input
                  id="login-email"
                  className="input"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  required
                />
              </div>

              <div className="auth-field">
                <label className="auth-label" htmlFor="login-password">
                  Password
                </label>
                <input
                  id="login-password"
                  className="input"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  required
                />
              </div>

              <div className="auth-actions">
                <button type="submit" className="btn btn-primary">
                  Login
                </button>
              </div>
            </form>

            {/* Link to the registration page for new users */}
            <p className="auth-footerText">
              Don&apos;t have an account?{" "}
              <Link className="auth-link" to="/register">
                Register
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}