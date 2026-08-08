import { useEffect, useState } from "react";
import { CalendarDays, Users, Clock3, CheckCircle2, XCircle, UserRound } from "lucide-react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import { Link } from "react-router-dom";

export default function Dashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [appointments, setAppointments] = useState([]);

  useEffect(() => {
    api.get("/dashboard/")
      .then(r => setData(r.data))
      .catch(() => {});
    if (user?.role === "VISITOR") {
      api.get("/appointments/").then(r => setAppointments(r.data)).catch(()=>{});
    }
  }, [user]);

  if (user?.role === "VISITOR") {
    const pending = appointments.filter(a => a.status === "PENDING").length;
    const approved = appointments.filter(a => a.status === "APPROVED").length;
    return (
      <div>
        <PageTitle title={`Hello, ${user.username}`} subtitle="Manage your appointments and visitor pass."/>
        <div className="stats-grid">
          <Stat icon={CalendarDays} label="Total Appointments" value={appointments.length}/>
          <Stat icon={Clock3} label="Pending" value={pending}/>
          <Stat icon={CheckCircle2} label="Approved" value={approved}/>
          <Stat icon={UserRound} label="Role" value="Visitor"/>
        </div>
        <div className="quick-grid">
          <Link className="quick-card" to="/appointments/new"><CalendarDays/> <div><b>Book appointment</b><span>Request a meeting with an employee.</span></div></Link>
          <Link className="quick-card" to="/my-pass"><CheckCircle2/> <div><b>View visitor pass</b><span>Show your QR pass at reception.</span></div></Link>
        </div>
      </div>
    );
  }

  return (
    <div>
      <PageTitle title={`Welcome, ${user.username}`} subtitle={`Signed in as ${user.role.toLowerCase()}.`}/>
      <div className="stats-grid">
        <Stat icon={Users} label="Visitors" value={data?.total_visitors ?? "—"}/>
        <Stat icon={UserRound} label="Employees" value={data?.total_employees ?? "—"}/>
        <Stat icon={CalendarDays} label="Appointments" value={data?.total_appointments ?? "—"}/>
        <Stat icon={CheckCircle2} label="Visits" value={data?.total_visits ?? "—"}/>
      </div>
      {user.role === "RECEPTIONIST" && <div className="panel"><h3>Reception</h3><p className="muted">Review approved visitor passes and check visitors in.</p><Link className="primary-btn inline" to="/reception">Open reception</Link></div>}
      {user.role === "EMPLOYEE" && <div className="panel"><h3>Appointment requests</h3><p className="muted">Approve or reject visitor appointment requests.</p><Link className="primary-btn inline" to="/employee/appointments">View requests</Link></div>}
    </div>
  );
}

function Stat({icon: Icon,label,value}) {
  return <div className="stat-card"><div className="stat-icon"><Icon size={20}/></div><div><span>{label}</span><strong>{value}</strong></div></div>;
}
export function PageTitle({title,subtitle}) {
  return <div className="page-title"><div><h1>{title}</h1><p>{subtitle}</p></div></div>;
}