import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { PageTitle } from "./Dashboard";
import api from "../services/api";

export default function BookAppointment() {
  const navigate = useNavigate();
  const [employees,setEmployees] = useState([]);
  const [rooms,setRooms] = useState([]);
  const [form,setForm] = useState({employee:"",meeting_room:"",visit_date:"",visit_time:"",purpose:""});
  const [error,setError] = useState("");

  useEffect(() => {
    Promise.all([api.get("/employees/"), api.get("/meeting-rooms/")])
      .then(([e,r])=>{setEmployees(e.data);setRooms(r.data);})
      .catch(()=>setError("Could not load employees or meeting rooms."));
  }, []);

  const submit = async e => {
    e.preventDefault(); setError("");
    try { await api.post("/appointments/", form); navigate("/appointments"); }
    catch(err){ setError(err.response?.data?.detail || "Could not book appointment."); }
  };

  return <div>
    <PageTitle title="Book Appointment" subtitle="Choose an employee, room, date and time."/>
    {error && <div className="alert error">{error}</div>}
    <div className="panel form-panel">
      <form className="form" onSubmit={submit}>
        <label>Employee<select required value={form.employee} onChange={e=>setForm({...form,employee:e.target.value})}>
          <option value="">Select employee</option>{employees.map(x=><option key={x.id} value={x.id}>{x.username} — {x.designation}</option>)}
        </select></label>
        <label>Meeting Room<select value={form.meeting_room} onChange={e=>setForm({...form,meeting_room:e.target.value})}>
          <option value="">No room selected</option>{rooms.map(x=><option key={x.id} value={x.id}>{x.room_name} — capacity {x.capacity}</option>)}
        </select></label>
        <div className="two-col">
          <label>Visit Date<input required type="date" value={form.visit_date} onChange={e=>setForm({...form,visit_date:e.target.value})}/></label>
          <label>Visit Time<input required type="time" value={form.visit_time} onChange={e=>setForm({...form,visit_time:e.target.value})}/></label>
        </div>
        <label>Purpose<textarea required rows="5" value={form.purpose} onChange={e=>setForm({...form,purpose:e.target.value})}/></label>
        <button className="primary-btn">Submit Appointment</button>
      </form>
    </div>
  </div>;
}