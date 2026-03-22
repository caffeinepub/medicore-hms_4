import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Activity,
  AlertTriangle,
  Calendar,
  CheckCircle,
  Clock,
  FlaskConical,
  TrendingUp,
  Users,
} from "lucide-react";
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { DEMO_USERS, PATIENTS } from "../demoData";
import type { AppData, DemoUser, PageName } from "../types";

interface Props {
  user: DemoUser;
  data: AppData;
  onNavigate: (page: PageName, patientId?: string) => void;
}

const STATUS_BADGE: Record<string, string> = {
  scheduled: "badge-scheduled",
  confirmed: "badge-confirmed",
  completed: "badge-completed",
  cancelled: "badge-cancelled",
};

export default function Dashboard({ user, data, onNavigate }: Props) {
  const today = new Date().toISOString().split("T")[0];

  // Role-specific computed stats
  const patientId =
    user.role === "patient"
      ? user.patientId
      : user.role === "family"
        ? user.authorizedPatientId
        : null;
  const myAppts = patientId
    ? data.appointments.filter((a) => a.patientId === patientId)
    : data.appointments;
  const upcomingAppts = myAppts.filter(
    (a) => a.dateTime >= today && a.status !== "cancelled",
  );
  const activeMeds = data.medications.filter(
    (m) =>
      (patientId ? m.patientId === patientId : true) && m.status === "active",
  );
  const unreadNotifs = data.notifications.filter(
    (n) => n.userId === user.id && !n.read,
  );
  const flaggedLabs = data.labResults.filter(
    (l) =>
      (patientId ? l.patientId === patientId : true) && l.flag !== "normal",
  );

  // Vitals chart data for patient/family
  const chartPatientId = patientId || "p1";
  const vitalsForChart = data.vitals
    .filter((v) => v.patientId === chartPatientId)
    .sort((a, b) => a.timestamp.localeCompare(b.timestamp))
    .slice(-7)
    .map((v) => ({
      date: new Date(v.timestamp).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      }),
      "Heart Rate": v.heartRate,
      "Systolic BP": v.systolic,
      "Diastolic BP": v.diastolic,
    }));

  const roleGreeting = {
    patient: `Welcome back, ${user.name}!`,
    doctor: `Welcome back, ${user.name}!`,
    nurse: `Good morning, ${user.name}!`,
    family: `Hello, ${user.name}!`,
  }[user.role];

  const kpiCards = [
    {
      title:
        user.role === "doctor" || user.role === "nurse"
          ? "Today's Appointments"
          : "Upcoming Appointments",
      value: upcomingAppts.length,
      icon: Calendar,
      iconColor: "text-blue-300",
      valueColor: "text-blue-300",
      bgColor: "bg-blue-900/40",
      borderColor: "border-l-4 border-l-blue-500",
      action: "View Schedule",
      page: "appointments" as PageName,
    },
    {
      title:
        user.role === "doctor" || user.role === "nurse"
          ? "Patients Under Care"
          : "Active Medications",
      value:
        user.role === "doctor" || user.role === "nurse"
          ? PATIENTS.length
          : activeMeds.length,
      icon: user.role === "doctor" || user.role === "nurse" ? Users : Activity,
      iconColor: "text-emerald-300",
      valueColor: "text-emerald-300",
      bgColor: "bg-emerald-900/40",
      borderColor: "border-l-4 border-l-emerald-500",
      action:
        user.role === "doctor" || user.role === "nurse"
          ? "View Patients"
          : "View Medications",
      page: (user.role === "doctor" || user.role === "nurse"
        ? "patients"
        : "medications") as PageName,
    },
    {
      title: "Flagged Lab Results",
      value: flaggedLabs.length,
      icon: FlaskConical,
      iconColor: "text-orange-300",
      valueColor: "text-orange-300",
      bgColor: "bg-orange-900/40",
      borderColor: "border-l-4 border-l-orange-500",
      action: "Review Results",
      page: "lab-results" as PageName,
    },
    {
      title: "Unread Notifications",
      value: unreadNotifs.length,
      icon: AlertTriangle,
      iconColor: "text-red-300",
      valueColor: "text-red-300",
      bgColor: "bg-red-900/40",
      borderColor: "border-l-4 border-l-red-500",
      action: "View All",
      page: "notifications" as PageName,
    },
  ];

  const recentActivity = data.auditLog
    .slice(-5)
    .reverse()
    .map((entry) => ({
      id: entry.id,
      name: entry.actorName,
      action: entry.action,
      resource: entry.resourceType,
      time: new Date(entry.timestamp).toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
      }),
      initials: entry.actorName
        .split(" ")
        .map((w) => w[0])
        .join("")
        .slice(0, 2)
        .toUpperCase(),
    }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">{roleGreeting}</h1>
        <p className="text-muted-foreground mt-1">
          {new Date().toLocaleDateString("en-US", {
            weekday: "long",
            year: "numeric",
            month: "long",
            day: "numeric",
          })}
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <Card
              key={card.title}
              className={`border-border shadow-sm ${card.borderColor}`}
            >
              <CardContent className="p-5">
                <div className="flex items-start justify-between mb-3">
                  <div className={`p-2 rounded-lg ${card.bgColor}`}>
                    <Icon className={`w-5 h-5 ${card.iconColor}`} />
                  </div>
                </div>
                <div
                  className={`text-3xl font-extrabold ${card.valueColor} mb-1`}
                >
                  {card.value}
                </div>
                <div className="text-sm font-semibold text-foreground mb-3">
                  {card.title}
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate(card.page)}
                  className="text-xs text-primary font-semibold hover:underline"
                >
                  {card.action} →
                </button>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Activity */}
        <Card className="border-border shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-bold text-foreground flex items-center gap-2">
              <Clock className="w-4 h-4 text-primary" /> Recent Activity
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-border">
              {recentActivity.map((a) => (
                <div key={a.id} className="flex items-center gap-3 px-6 py-3">
                  <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary text-xs font-bold flex-shrink-0">
                    {a.initials}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-foreground truncate">
                      {a.name}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      <Badge
                        variant="outline"
                        className="text-[10px] px-1 py-0 mr-1"
                      >
                        {a.action}
                      </Badge>
                      {a.resource}
                    </p>
                  </div>
                  <span className="text-xs text-muted-foreground flex-shrink-0">
                    {a.time}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Vitals Chart */}
        <Card className="border-border shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-bold text-foreground flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-primary" /> Patient Vitals
              Overview
              <span className="text-xs font-normal text-muted-foreground ml-1">
                (Last 7 readings)
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={vitalsForChart}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="oklch(32 0.08 240)"
                />
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 11, fill: "oklch(72 0.015 240)" }}
                />
                <YAxis tick={{ fontSize: 11, fill: "oklch(72 0.015 240)" }} />
                <Tooltip
                  contentStyle={{
                    background: "oklch(25 0.07 240)",
                    border: "1px solid oklch(32 0.08 240)",
                    color: "oklch(96 0.005 240)",
                    borderRadius: "8px",
                  }}
                />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Line
                  type="monotone"
                  dataKey="Heart Rate"
                  stroke="#60a5fa"
                  strokeWidth={2}
                  dot={{ r: 3 }}
                />
                <Line
                  type="monotone"
                  dataKey="Systolic BP"
                  stroke="#f87171"
                  strokeWidth={2}
                  dot={{ r: 3 }}
                />
                <Line
                  type="monotone"
                  dataKey="Diastolic BP"
                  stroke="#34d399"
                  strokeWidth={2}
                  dot={{ r: 3 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Upcoming appointments */}
      {upcomingAppts.length > 0 && (
        <Card className="border-border shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-bold text-foreground flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-primary" /> Upcoming
              Appointments
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-border">
              {upcomingAppts.slice(0, 4).map((appt) => {
                const patient = PATIENTS.find((p) => p.id === appt.patientId);
                const doctor = DEMO_USERS.find((u) => u.id === appt.doctorId);
                return (
                  <div
                    key={appt.id}
                    className="flex items-center gap-4 px-6 py-3"
                  >
                    <div className="text-center min-w-12">
                      <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                        {new Date(appt.dateTime).toLocaleDateString("en-US", {
                          month: "short",
                        })}
                      </p>
                      <p className="text-2xl font-extrabold text-blue-300 leading-tight">
                        {new Date(appt.dateTime).getDate()}
                      </p>
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-semibold text-foreground">
                        {appt.type}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {user.role === "patient" || user.role === "family"
                          ? doctor?.name
                          : patient?.name}{" "}
                        · {appt.location} ·{" "}
                        {new Date(appt.dateTime).toLocaleTimeString("en-US", {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </p>
                    </div>
                    <Badge className={STATUS_BADGE[appt.status]}>
                      {appt.status}
                    </Badge>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
