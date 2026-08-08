import { Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import Layout from "./components/Layout";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Profile from "./pages/Profile";
import BookAppointment from "./pages/BookAppointment";
import Appointments from "./pages/Appointments";
import EmployeeAppointments from "./pages/EmployeeAppointments";
import MyPass from "./pages/MyPass";
import Reception from "./pages/Reception";
import VisitLogs from "./pages/VisitLogs";
import Analytics from "./pages/Analytics";

export default function App() {
  return <AuthProvider><Routes>
    <Route path="/login" element={<Login/>}/>
    <Route path="/register" element={<Register/>}/>
    <Route element={<ProtectedRoute/>}><Route element={<Layout/>}>
      <Route path="/dashboard" element={<Dashboard/>}/>
      <Route path="/profile" element={<ProtectedRoute roles={["VISITOR"]}/> }><Route index element={<Profile/>}/></Route>
      <Route path="/appointments/new" element={<ProtectedRoute roles={["VISITOR"]}/> }><Route index element={<BookAppointment/>}/></Route>
      <Route path="/appointments" element={<ProtectedRoute roles={["VISITOR"]}/> }><Route index element={<Appointments/>}/></Route>
      <Route path="/my-pass" element={<ProtectedRoute roles={["VISITOR"]}/> }><Route index element={<MyPass/>}/></Route>
      <Route path="/employee/appointments" element={<ProtectedRoute roles={["EMPLOYEE"]}/> }><Route index element={<EmployeeAppointments/>}/></Route>
      <Route path="/reception" element={<ProtectedRoute roles={["RECEPTIONIST"]}/> }><Route index element={<Reception/>}/></Route>
      <Route path="/visit-logs" element={<ProtectedRoute roles={["RECEPTIONIST"]}/> }><Route index element={<VisitLogs/>}/></Route>
      <Route path="/analytics" element={<ProtectedRoute roles={["ADMIN"]}/> }><Route index element={<Analytics/>}/></Route>
    </Route></Route>
    <Route path="*" element={<Navigate to="/dashboard" replace/>}/>
  </Routes></AuthProvider>;
}