import { useState } from "react";
import "./AdminLogin.css";
import AdminDashboard from "./AdminDashboard";

function AdminLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [admin, setAdmin] = useState(null);

  // Connexion Admin
  const handleLogin = async (e) => {
    e.preventDefault();

    setMessage("");
    setLoading(true);

    try {
      const response = await fetch(
        "http://localhost/fashion-api/admin_login.php",
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            email,
            password
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Erreur de connexion.");
      }

      setAdmin(data.admin);
      setPassword("");

    } catch (error) {
      setMessage(error.message || "Erreur de connexion.");
    } finally {
      setLoading(false);
    }
  };

  // Déconnexion Admin
  const handleLogout = async () => {
    try {
      const response = await fetch(
        "http://localhost/fashion-api/admin_logout.php",
        {
          method: "POST",
          credentials: "include"
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Erreur de déconnexion.");
      }

      setAdmin(null);
      setEmail("");
      setPassword("");
      setMessage("");

    } catch (error) {
      alert(error.message || "Erreur lors de la déconnexion.");
    }
  };

  // Afficher Dashboard
  if (admin) {
    return (
      <AdminDashboard
        admin={admin}
        onLogout={handleLogout}
      />
    );
  }

  // Page Login
  return (
    <div className="admin-login">

      <div className="login-card">

        <h1>FASHION STORE</h1>

        <p className="login-subtitle">
          Admin Dashboard
        </p>

        <h2>Welcome Back</h2>

        <p>
          Connectez-vous à votre compte administrateur
        </p>

        <form onSubmit={handleLogin}>

          <label>Email</label>

          <input
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <label>Password</label>

          <input
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <button
            type="submit"
            className="login-btn"
            disabled={loading}
          >
            {loading ? "Connexion..." : "Login"}
          </button>

        </form>

        {message && (
          <p className="login-message">
            {message}
          </p>
        )}

      </div>

    </div>
  );
}

export default AdminLogin;