import { useEffect, useState } from "react";
import { PageTitle } from "./Dashboard";
import api from "../services/api";

export default function Reception() {
  const [passes,setPasses]=useState([]);
  const [error,setError]=useState("");
  const load=()=>api.get("/reception/passes/").then(r=>setPasses(r.data)).catch(()=>setError("Unable to load passes."));
  useEffect(() => {
    load();
  }, []);
  const checkIn=async id=>{try{await api.post(`/reception/check-in/${id}/`);load();}catch(e){setError("Check-in failed.");}};
  return <div><PageTitle title="Reception Desk" subtitle="Check approved visitors in using their active pass."/>
    {error&&<div className="alert error">{error}</div>}
    <div className="cards-list">{passes.length?passes.map(p=><div className="visitor-card" key={p.id}><div><h3>{p.visitor_name}</h3><p>Appointment #{p.appointment_id} · {p.visit_date} at {p.visit_time}</p><span>{p.employee_name}</span></div><button className="primary-btn" onClick={()=>checkIn(p.id)}>Check in</button></div>):<div className="panel empty">No active visitor passes.</div>}</div>
  </div>;
}