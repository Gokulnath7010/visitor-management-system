import { useEffect, useState } from "react";
import { PageTitle } from "./Dashboard";
import api from "../services/api";

export default function VisitLogs() {
  const [logs,setLogs]=useState([]);
  const [error,setError]=useState("");
  const load=()=>api.get("/visit-logs/").then(r=>setLogs(r.data)).catch(()=>setError("Unable to load visit logs."));
  useEffect(() => {
    load();
  }, []);
  const checkout=async id=>{try{await api.post(`/reception/check-out/${id}/`);load();}catch(e){setError("Check-out failed.");}};
  return <div><PageTitle title="Visit Logs" subtitle="Track current and completed visitor visits."/>
    {error&&<div className="alert error">{error}</div>}
    <div className="panel table-wrap"><table><thead><tr><th>Visitor</th><th>Check In</th><th>Check Out</th><th>Duration</th><th>Action</th></tr></thead>
    <tbody>{logs.length?logs.map(l=><tr key={l.id}><td>{l.visitor_name}</td><td>{l.check_in||"—"}</td><td>{l.check_out||"—"}</td><td>{l.duration||"—"}</td><td>{!l.check_out&&<button className="small-btn" onClick={()=>checkout(l.id)}>Check out</button>}</td></tr>):<tr><td colSpan="5" className="empty">No visit logs.</td></tr>}</tbody></table></div>
  </div>;
}