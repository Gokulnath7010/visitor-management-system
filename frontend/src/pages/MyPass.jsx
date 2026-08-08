import { useEffect, useState } from "react";
import { PageTitle } from "./Dashboard";
import api from "../services/api";

export default function MyPass() {
  const [pass,setPass]=useState(null);
  useEffect(()=>{api.get("/my-pass/").then(r=>setPass(r.data)).catch(()=>setPass(null));},[]);
  return <div><PageTitle title="Visitor Pass" subtitle="Present this QR code at reception."/>
    <div className="pass-card">
      {pass ? <><div className="pass-header"><span>VISITOR PASS</span><b>{pass.is_used ? "USED" : "ACTIVE"}</b></div>
        <div className="qr-box"><img src={pass.qr_code_url} alt="Visitor QR code"/></div>
        <div className="pass-info"><span>Appointment ID</span><strong>#{pass.appointment_id}</strong></div>
        <div className="pass-info"><span>Visit date</span><strong>{pass.visit_date}</strong></div>
        <div className="pass-info"><span>Visit time</span><strong>{pass.visit_time}</strong></div>
      </> : <div className="empty">No visitor pass available. Your pass is generated after an employee approves your appointment.</div>}
    </div>
  </div>;
}