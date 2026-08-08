import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { UserPlus } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ username:"", email:"", password:"", password2:"" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    if (form.password !== form.password2) return setError("Passwords do not match.");
    setBusy(true);
    try {
      await register(form);
      navigate("/profile");
    } catch (err) {
      const data = err.response?.data;
      setError(data ? Object.values(data).flat().join(" ") : "Registration failed.");
    } finally { setBusy(false); }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-icon"><UserPlus size={30}/></div>
        <h1>Create visitor account</h1>
        <p className="muted">Register before creating your visitor profile.</p>
        {error && <div className="alert error">{error}</div>}
        <form onSubmit={submit} className="form">
          <label>Username<input required value={form.username}
            onChange={e=>setForm({...form,username:e.target.value})}/></label>
          <label>Email<input required type="email" value={form.email}
            onChange={e=>setForm({...form,email:e.target.value})}/></label>
          <label>Password<input required type="password" value={form.password}
            onChange={e=>setForm({...form,password:e.target.value})}/></label>
          <label>Confirm Password<input required type="password" value={form.password2}
            onChange={e=>setForm({...form,password2:e.target.value})}/></label>
          <button className="primary-btn" disabled={busy}>{busy ? "Creating..." : "Create account"}</button>
        </form>
        <p className="auth-footer">Already registered? <Link to="/login">Sign in</Link></p>
      </div>
    </div>
  );
}