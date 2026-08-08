import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ShieldCheck } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const user = await login(form.username, form.password);
      navigate(user.role === "VISITOR" ? "/dashboard" : "/dashboard");
    } catch (err) {
      setError(err.response?.data?.detail || "Invalid username or password.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-icon"><ShieldCheck size={30}/></div>
        <h1>Welcome back</h1>
        <p className="muted">Sign in to manage your visits and appointments.</p>
        {error && <div className="alert error">{error}</div>}
        <form onSubmit={submit} className="form">
          <label>Username<input required value={form.username}
            onChange={e => setForm({...form, username: e.target.value})}/></label>
          <label>Password<input required type="password" value={form.password}
            onChange={e => setForm({...form, password: e.target.value})}/></label>
          <button className="primary-btn" disabled={busy}>{busy ? "Signing in..." : "Sign in"}</button>
        </form>
        <p className="auth-footer">New visitor? <Link to="/register">Create an account</Link></p>
      </div>
    </div>
  );
}