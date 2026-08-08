import { NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  LayoutDashboard, CalendarPlus, CalendarDays, QrCode, UserRound,
  ClipboardCheck, LogOut, BarChart3, FileText, Menu, X
} from "lucide-react";
import { useState } from "react";
import { useAuth } from "../context/AuthContext";

export default function Layout() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  const links = [
    { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    ...(user?.role === "VISITOR" ? [
      { to: "/appointments/new", label: "Book Appointment", icon: CalendarPlus },
      { to: "/appointments", label: "My Appointments", icon: CalendarDays },
      { to: "/my-pass", label: "Visitor Pass", icon: QrCode },
      { to: "/profile", label: "Profile", icon: UserRound }
    ] : []),
    ...(user?.role === "EMPLOYEE" ? [
      { to: "/employee/appointments", label: "Appointment Requests", icon: ClipboardCheck }
    ] : []),
    ...(user?.role === "RECEPTIONIST" ? [
      { to: "/reception", label: "Reception", icon: ClipboardCheck },
      { to: "/visit-logs", label: "Visit Logs", icon: FileText }
    ] : []),
    ...(user?.role === "ADMIN" ? [
      { to: "/analytics", label: "Analytics", icon: BarChart3 }
    ] : [])
  ];

  const doLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="app-shell">
      <aside className={`sidebar ${open ? "open" : ""}`}>
        <div className="brand">
          <div className="brand-mark">V</div>
          <div>
            <strong>VMS</strong>
            <span>Visitor Management</span>
          </div>
          <button className="mobile-close" onClick={() => setOpen(false)}><X size={20}/></button>
        </div>

        <nav>
          {links.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} onClick={() => setOpen(false)}
              className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}>
              <Icon size={19}/><span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <button className="logout-btn" onClick={doLogout}>
          <LogOut size={19}/> Logout
        </button>
      </aside>

      <main className="main">
        <header className="topbar">
          <button className="menu-btn" onClick={() => setOpen(true)}><Menu size={22}/></button>
          <div>
            <h2>Visitor Management System</h2>
            <p>{user?.role || "User"} account</p>
          </div>
          <div className="avatar">{user?.username?.slice(0, 1).toUpperCase()}</div>
        </header>
        <section className="page-content"><Outlet /></section>
      </main>
    </div>
  );
}