import { useEffect, useState } from "react";
import { PageTitle } from "./Dashboard";
import api from "../services/api";

export default function Profile() {
  const [profile, setProfile] = useState(null);
  const [form, setForm] = useState({ phone:"", address:"", id_proof:null });
  const [message, setMessage] = useState("");

  useEffect(() => {
    api.get("/profile/").then(r => {
      setProfile(r.data);
      setForm({phone:r.data.phone || "", address:r.data.address || "", id_proof:null});
    });
  }, []);

  const submit = async e => {
    e.preventDefault();
    const body = new FormData();
    body.append("phone", form.phone);
    body.append("address", form.address);
    if (form.id_proof) body.append("id_proof", form.id_proof);
    await api.put("/profile/", body, {headers:{"Content-Type":"multipart/form-data"}});
    setMessage("Profile updated successfully.");
    const {data} = await api.get("/profile/");
    setProfile(data);
  };

  return <div>
    <PageTitle title="My Profile" subtitle="Keep your visitor information up to date."/>
    {message && <div className="alert success">{message}</div>}
    <div className="panel form-panel">
      <form onSubmit={submit} className="form">
        <label>Username<input value={profile?.username || ""} disabled/></label>
        <label>Email<input value={profile?.email || ""} disabled/></label>
        <label>Phone<input required value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})}/></label>
        <label>Address<textarea rows="4" required value={form.address} onChange={e=>setForm({...form,address:e.target.value})}/></label>
        <label>ID Proof<input type="file" accept="image/*" onChange={e=>setForm({...form,id_proof:e.target.files[0]})}/></label>
        {profile?.id_proof_url && <img className="id-preview" src={profile.id_proof_url} alt="ID proof"/>}
        <button className="primary-btn">Save profile</button>
      </form>
    </div>
  </div>;
}