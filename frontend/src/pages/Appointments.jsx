import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { CalendarPlus, X } from "lucide-react";
import { PageTitle } from "./Dashboard";
import StatusBadge from "../components/StatusBadge";
import api from "../services/api";

export default function Appointments() {
  const [items,setItems]=useState([]);
  const [error,setError]=useState("");

  const load=()=>api.get("/appointments/").then(r=>setItems(r.data)).catch(()=>setError("Unable to load appointments."));
  useEffect(() => {
    load();
  }, []);

  const cancel=async id=>{
    if(!confirm("Cancel this appointment?")) return;
    try { await api.post(`/appointments/${id}/cancel/`); load(); }
    catch(e){setError("Could not cancel appointment.");}
  };

  return <div>
    <div className="page-title"><div><h1>My Appointments</h1><p>Track your visitor requests.</p></div><Link className="primary-btn inline" to="/appointments/new"><CalendarPlus size={18}/> New</Link></div>
    {error && <div className="alert error">{error}</div>}
    <div className="panel table-wrap">
      <table><thead><tr><th>Employee</th><th>Date</th><th>Time</th><th>Purpose</th><th>Status</th><th></th></tr></thead>
      <tbody>{items.length ? items.map(a=><tr key={a.id}><td>{a.employee_name}</td><td>{a.visit_date}</td><td>{a.visit_time}</td><td>{a.purpose}</td><td><StatusBadge status={a.status}/></td><td>{a.status==="PENDING"&&<button className="icon-btn danger" onClick={()=>cancel(a.id)}><X size={17}/></button>}</td></tr>) : <tr><td colSpan="6" className="empty">No appointments yet.</td></tr>}</tbody></table>
    </div>
  </div>;
}