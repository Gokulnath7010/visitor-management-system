import { useEffect, useState } from "react";
import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import api from "../services/api";

export default function Analytics() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadAnalytics = async () => {
      try {
        const response = await api.get("/analytics/");
        setData(response.data);
      } catch (err) {
        console.error(err);
        setError("Unable to load analytics.");
      } finally {
        setLoading(false);
      }
    };

    loadAnalytics();
  }, []);

  if (loading) {
    return (
      <div className="page-container">
        <div className="loading">Loading analytics...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="page-container">
        <div className="alert error">{error}</div>
      </div>
    );
  }

  const appointmentData = [
    {
      name: "Approved",
      value: data?.approved_appointments || 0,
    },
    {
      name: "Rejected",
      value: data?.rejected_appointments || 0,
    },
    {
      name: "Pending",
      value:
        (data?.total_appointments || 0) -
        (data?.approved_appointments || 0) -
        (data?.rejected_appointments || 0),
    },
  ];

  const overviewData = [
    {
      name: "Visitors",
      count: data?.total_visitors || 0,
    },
    {
      name: "Employees",
      count: data?.total_employees || 0,
    },
    {
      name: "Appointments",
      count: data?.total_appointments || 0,
    },
    {
      name: "Visits",
      count: data?.total_visits || 0,
    },
  ];

  return (
    <div className="analytics-page">
      <div className="analytics-header">
        <div>
          <h1>Analytics</h1>
          <p>Overview of your visitor management system.</p>
        </div>
      </div>

      {/* Statistics */}
      <div className="stats-grid">
        <div className="stat-card">
          <span>Total Visitors</span>
          <strong>{data?.total_visitors || 0}</strong>
        </div>

        <div className="stat-card">
          <span>Total Employees</span>
          <strong>{data?.total_employees || 0}</strong>
        </div>

        <div className="stat-card">
          <span>Total Appointments</span>
          <strong>{data?.total_appointments || 0}</strong>
        </div>

        <div className="stat-card">
          <span>Total Visits</span>
          <strong>{data?.total_visits || 0}</strong>
        </div>
      </div>

      {/* Charts */}
      <div className="charts-grid">

        {/* Overview Bar Chart */}
        <div className="chart-card">
          <div className="chart-header">
            <h2>System Overview</h2>
            <p>Visitors, employees, appointments and visits</p>
          </div>

          <ResponsiveContainer width="100%" height={320}>
            <BarChart data={overviewData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Legend />
              <Bar
                dataKey="count"
                name="Count"
                radius={[8, 8, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Appointment Pie Chart */}
        <div className="chart-card">
          <div className="chart-header">
            <h2>Appointment Status</h2>
            <p>Current appointment distribution</p>
          </div>

          <ResponsiveContainer width="100%" height={320}>
            <PieChart>
              <Pie
                data={appointmentData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius={110}
                label
              >
                {appointmentData.map((entry, index) => (
                  <Cell key={`cell-${index}`} />
                ))}
              </Pie>

              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>

      </div>

      {/* Appointment Summary */}
      <div className="appointment-summary">

        <div className="summary-card">
          <span>Approved</span>
          <strong>{data?.approved_appointments || 0}</strong>
        </div>

        <div className="summary-card">
          <span>Rejected</span>
          <strong>{data?.rejected_appointments || 0}</strong>
        </div>

        <div className="summary-card">
          <span>Pending</span>
          <strong>
            {(data?.total_appointments || 0) -
              (data?.approved_appointments || 0) -
              (data?.rejected_appointments || 0)}
          </strong>
        </div>

      </div>

    </div>
  );
}