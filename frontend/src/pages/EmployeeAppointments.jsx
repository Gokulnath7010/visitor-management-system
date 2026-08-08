import { useEffect, useState } from "react";
import { PageTitle } from "./Dashboard";
import StatusBadge from "../components/StatusBadge";
import api from "../services/api";

export default function EmployeeAppointments() {
  const [items,setItems]=useState([]);
  const [error,setError]=useState("");
  const load=()=>api.get("/employee/appointments/").then(r=>setItems(r.data)).catch(()=>setError("Unable to load requests."));
  useEffect(() => {
    load();
  }, []);
  const action=async(id,type)=>{
    try{await api.post(`/appointments/${id}/${type}/`);load();}
    catch(e){setError("Action failed.");}
  };
  return <div><PageTitle title="Appointment Requests" subtitle="Review visitor appointment requests."/>
    {error&&<div className="alert error">{error}</div>}
    <div className="panel table-wrap"><table><thead><tr><th>Visitor</th><th>Date</th><th>Time</th><th>Purpose</th><th>Status</th><th>Action</th></tr></thead>
    <tbody>{items.length?items.map(a=><tr key={a.id}><td>{a.visitor_name}</td><td>{a.visit_date}</td><td>{a.visit_time}</td><td>{a.purpose}</td><td><StatusBadge status={a.status}/></td><td>{a.status==="PENDING"&&<div className="actions"><button className="small-btn" onClick={()=>action(a.id,"approve")}>Approve</button><button className="small-btn danger-btn" onClick={()=>action(a.id,"reject")}>Reject</button></div>}</td></tr>):<tr><td colSpan="6" className="empty">No requests.</td></tr>}</tbody></table></div>
  </div>;
}