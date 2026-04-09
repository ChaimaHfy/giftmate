import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { register } from "../../services/api/authApi";

// Registration page used to create a new user account.
export function RegisterPage() {
  // Controlled form state for registration fields.
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  // Error message shown when validation or API request fails.
  const [error, setError] = useState("");
  const navigate = useNavigate();

  // Handle registration form submission.
  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    // Prevent submission when password confirmation does not match.
    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    try {
      // Send registration data to the authentication API.
      await register({ name, email, password });

      // Redirect to the login page and show a success message.
      navigate("/login", {
        replace: true,
        state: { message: "Account created successfully. You can log in now." },
      });
    } catch (err: any) {
      console.error("Register error:", err);
      setError(err.response?.data?.message ?? "Registration failed");
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-shell">
        <div className="auth-aside">
          <div>
            <div className="auth-brand">GiftMate</div>
            <div className="auth-eyebrow">Create account</div>
            <h1 className="auth-title">Start building gifts with your own account.</h1>
            <p className="auth-text">
              Save orders, continue checkout, and unlock protected flows with a few clicks.
            </p>

            <div className="auth-points">
              {/* Short benefits list displayed in the left-side panel */}
              <div className="auth-point">
                <div className="auth-pointDot" />
                <div>Access protected actions and checkout</div>
              </div>

              <div className="auth-point">
                <div className="auth-pointDot" />
                <div>Keep your orders and details in one place</div>
              </div>

              <div className="auth-point">
                <div className="auth-pointDot" />
                <div>Enjoy a smoother personalized experience</div>
              </div>
            </div>
          </div>
        </div>

        <div className="auth-box">
          <div className="auth-card">
            <h2 className="auth-cardTitle">Register</h2>
            <p className="auth-cardSubtitle">Create your GiftMate account.</p>

            {/* Error alert shown when registration fails */}
            {error ? (
              <div className="auth-alert auth-alert--error">{error}</div>
            ) : null}

            <form className="auth-form" onSubmit={handleSubmit}>
              <div className="auth-field">
                <label className="auth-label" htmlFor="register-name">
                  Name
                </label>
                <input
                  id="register-name"
                  className="input"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your full name"
                  required
                />
              </div>

              <div className="auth-field">
                <label className="auth-label" htmlFor="register-email">
                  Email
                </label>
                <input
                  id="register-email"
                  className="input"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  required
                />
              </div>

              <div className="auth-field">
                <label className="auth-label" htmlFor="register-password">
                  Password
                </label>
                <input
                  id="register-password"
                  className="input"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Create a password"
                  required
                />
              </div>

              <div className="auth-field">
                <label className="auth-label" htmlFor="register-confirm-password">
                  Confirm password
                </label>
                <input
                  id="register-confirm-password"
                  className="input"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Repeat your password"
                  required
                />
              </div>

              <div className="auth-actions">
                <button type="submit" className="btn btn-primary">
                  Create account
                </button>
              </div>
            </form>

            {/* Link to the login page for users who already have an account */}
            <p className="auth-footerText">
              Already have an account?{" "}
              <Link className="auth-link" to="/login">
                Login
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}