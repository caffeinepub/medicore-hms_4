import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ArrowLeft, Mail, MapPin, Phone, Shield, User } from "lucide-react";
import { useState } from "react";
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
import { DEMO_USERS } from "../demoData";
import type { AppData, DemoUser, PageName } from "../types";

interface Props {
  user: DemoUser;
  data: AppData;
  patientId: string | null;
  onNavigate: (page: PageName) => void;
}

export default function PatientDetail({
  user,
  data,
  patientId,
  onNavigate,
}: Props) {
  const [tab, setTab] = useState("overview");
  const pid =
    patientId ||
    (user.role === "patient"
      ? user.patientId
      : user.role === "family"
        ? user.authorizedPatientId
        : data.patients[0]?.id) ||
    "";
  const patient = data.patients.find((p) => p.id === pid);

  if (!patient)
    return (
      <div className="p-8 text-muted-foreground">No patient selected.</div>
    );

  const age = new Date().getFullYear() - new Date(patient.dob).getFullYear();
  const conditions = data.conditions.filter((c) => c.patientId === pid);
  const medications = data.medications.filter((m) => m.patientId === pid);
  const vitals = data.vitals
    .filter((v) => v.patientId === pid)
    .sort((a, b) => b.timestamp.localeCompare(a.timestamp));
  const labs = data.labResults.filter((l) => l.patientId === pid);
  const notes = data.clinicalNotes
    .filter((n) => n.patientId === pid)
    .sort((a, b) => b.date.localeCompare(a.date));
  const carePlans = data.carePlans.filter((c) => c.patientId === pid);

  const chartData = vitals
    .slice(0, 10)
    .reverse()
    .map((v) => ({
      date: new Date(v.timestamp).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      }),
      "Heart Rate": v.heartRate,
      "Systolic BP": v.systolic,
      "Diastolic BP": v.diastolic,
    }));

  const canWrite = user.role === "doctor" || user.role === "nurse";

  return (
    <div className="space-y-5">
      <button
        type="button"
        onClick={() =>
          onNavigate(
            user.role === "patient" || user.role === "family"
              ? "dashboard"
              : "patients",
          )
        }
        className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="w-4 h-4" /> Back
      </button>

      {/* Patient header */}
      <Card className="border-border shadow-sm">
        <CardContent className="p-6">
          <div className="flex items-start gap-5">
            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
              <User className="w-8 h-8 text-primary" />
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-1">
                <h1 className="text-xl font-bold text-foreground">
                  {patient.name}
                </h1>
                <Badge variant="outline">{patient.mrn}</Badge>
                {user.role === "family" && (
                  <Badge className="bg-blue-100 text-blue-700">
                    <Shield className="w-3 h-3 mr-1" />
                    Read-Only Access
                  </Badge>
                )}
              </div>
              <p className="text-muted-foreground text-sm mb-3">
                {patient.gender} · Age {age} · DOB:{" "}
                {new Date(patient.dob).toLocaleDateString()} · Blood Type:{" "}
                {patient.bloodType}
              </p>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Phone className="w-4 h-4" />
                  {patient.phone}
                </div>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Mail className="w-4 h-4" />
                  {patient.email}
                </div>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <MapPin className="w-4 h-4" />
                  {patient.address.split(",")[1]?.trim() || patient.address}
                </div>
                <div className="text-muted-foreground">
                  Insurance: {patient.insuranceId}
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList className="bg-white border border-border">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="vitals">Vitals</TabsTrigger>
          <TabsTrigger value="medications">Medications</TabsTrigger>
          <TabsTrigger value="labs">Lab Results</TabsTrigger>
          {(canWrite || user.role === "patient") && (
            <TabsTrigger value="notes">Clinical Notes</TabsTrigger>
          )}
          <TabsTrigger value="careplan">Care Plan</TabsTrigger>
        </TabsList>

        {/* Overview */}
        <TabsContent value="overview">
          <div className="grid md:grid-cols-2 gap-4">
            <Card className="border-border shadow-sm">
              <CardHeader>
                <CardTitle className="text-sm font-semibold">
                  Active Conditions
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-0 space-y-2">
                {conditions.map((c) => (
                  <div
                    key={c.id}
                    className="flex items-center justify-between py-2 border-b border-border last:border-0"
                  >
                    <div>
                      <p className="text-sm font-medium">{c.displayName}</p>
                      <p className="text-xs text-muted-foreground">
                        {c.icdCode} · Since{" "}
                        {new Date(c.onsetDate).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <Badge
                        className={
                          c.clinicalStatus === "active"
                            ? "badge-active"
                            : "badge-completed"
                        }
                      >
                        {c.clinicalStatus}
                      </Badge>
                      <Badge variant="outline" className="text-xs">
                        {c.severity}
                      </Badge>
                    </div>
                  </div>
                ))}
                {conditions.length === 0 && (
                  <p className="text-sm text-muted-foreground">
                    No conditions recorded.
                  </p>
                )}
              </CardContent>
            </Card>
            <Card className="border-border shadow-sm">
              <CardHeader>
                <CardTitle className="text-sm font-semibold">
                  Emergency Contact
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-0">
                <p className="font-medium">{patient.emergencyContact.name}</p>
                <p className="text-sm text-muted-foreground">
                  {patient.emergencyContact.relationship}
                </p>
                <p className="text-sm text-muted-foreground mt-1">
                  {patient.emergencyContact.phone}
                </p>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Vitals */}
        <TabsContent value="vitals">
          <div className="space-y-4">
            <Card className="border-border shadow-sm">
              <CardHeader>
                <CardTitle className="text-sm font-semibold">
                  Vitals Trend
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={220}>
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                    <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Legend wrapperStyle={{ fontSize: 11 }} />
                    <Line
                      type="monotone"
                      dataKey="Heart Rate"
                      stroke="#2563EB"
                      strokeWidth={2}
                      dot={{ r: 3 }}
                    />
                    <Line
                      type="monotone"
                      dataKey="Systolic BP"
                      stroke="#EF4444"
                      strokeWidth={2}
                      dot={{ r: 3 }}
                    />
                    <Line
                      type="monotone"
                      dataKey="Diastolic BP"
                      stroke="#14B8A6"
                      strokeWidth={2}
                      dot={{ r: 3 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
            <Card className="border-border shadow-sm">
              <CardHeader>
                <CardTitle className="text-sm font-semibold">
                  Vitals History
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-border">
                        {[
                          "Date/Time",
                          "HR",
                          "BP",
                          "Temp",
                          "O2 Sat",
                          "Weight",
                        ].map((h) => (
                          <th
                            key={h}
                            className="text-left py-2 px-3 text-xs font-medium text-muted-foreground"
                          >
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {vitals.map((v) => (
                        <tr
                          key={v.id}
                          className="border-b border-border last:border-0 hover:bg-secondary/50"
                        >
                          <td className="py-2 px-3 text-xs text-muted-foreground">
                            {new Date(v.timestamp).toLocaleString()}
                          </td>
                          <td className="py-2 px-3">
                            {v.heartRate}{" "}
                            <span className="text-xs text-muted-foreground">
                              bpm
                            </span>
                          </td>
                          <td className="py-2 px-3">
                            {v.systolic}/{v.diastolic}{" "}
                            <span className="text-xs text-muted-foreground">
                              mmHg
                            </span>
                          </td>
                          <td className="py-2 px-3">{v.temperature}°F</td>
                          <td className="py-2 px-3">{v.oxygenSaturation}%</td>
                          <td className="py-2 px-3">
                            {v.weight}{" "}
                            <span className="text-xs text-muted-foreground">
                              lbs
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Medications */}
        <TabsContent value="medications">
          <Card className="border-border shadow-sm">
            <CardHeader>
              <CardTitle className="text-sm font-semibold">
                Medications
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="space-y-3">
                {medications.map((m) => {
                  const prescriber = DEMO_USERS.find(
                    (u) => u.id === m.prescriberId,
                  );
                  return (
                    <div
                      key={m.id}
                      className="flex items-start justify-between border-b border-border pb-3 last:border-0"
                    >
                      <div>
                        <p className="font-medium">
                          {m.medicationName}{" "}
                          <span className="text-muted-foreground font-normal">
                            {m.dosage}
                          </span>
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {m.frequency}
                        </p>
                        <p className="text-xs text-muted-foreground mt-1">
                          {m.instructions}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Prescribed by {prescriber?.name} · Started{" "}
                          {new Date(m.startDate).toLocaleDateString()}
                        </p>
                      </div>
                      <Badge className={`badge-${m.status}`}>{m.status}</Badge>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Labs */}
        <TabsContent value="labs">
          <Card className="border-border shadow-sm">
            <CardHeader>
              <CardTitle className="text-sm font-semibold">
                Lab Results
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border">
                      {[
                        "Test",
                        "Date",
                        "Result",
                        "Ref Range",
                        "Status",
                        "Flag",
                      ].map((h) => (
                        <th
                          key={h}
                          className="text-left py-2 px-3 text-xs font-medium text-muted-foreground"
                        >
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {labs.map((l) => (
                      <tr
                        key={l.id}
                        className="border-b border-border last:border-0 hover:bg-secondary/50"
                      >
                        <td className="py-2.5 px-3 font-medium">
                          {l.testName}
                        </td>
                        <td className="py-2.5 px-3 text-muted-foreground">
                          {new Date(l.date).toLocaleDateString()}
                        </td>
                        <td className="py-2.5 px-3">
                          {l.value} {l.unit}
                        </td>
                        <td className="py-2.5 px-3 text-muted-foreground">
                          {l.referenceRange}
                        </td>
                        <td className="py-2.5 px-3">
                          <Badge className={`badge-${l.status}`}>
                            {l.status}
                          </Badge>
                        </td>
                        <td className="py-2.5 px-3">
                          <Badge className={`badge-${l.flag}`}>{l.flag}</Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Notes */}
        {(canWrite || user.role === "patient") && (
          <TabsContent value="notes">
            <div className="space-y-3">
              {notes.map((n) => {
                const author = DEMO_USERS.find((u) => u.id === n.authorId);
                return (
                  <Card key={n.id} className="border-border shadow-sm">
                    <CardContent className="p-5">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <Badge variant="outline" className="capitalize">
                            {n.noteType}
                          </Badge>
                          <span className="text-sm font-medium">
                            {author?.name}
                          </span>
                        </div>
                        <span className="text-xs text-muted-foreground">
                          {new Date(n.date).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="text-sm text-foreground leading-relaxed">
                        {n.text}
                      </p>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </TabsContent>
        )}

        {/* Care Plan */}
        <TabsContent value="careplan">
          <div className="space-y-4">
            {carePlans.map((cp) => (
              <Card key={cp.id} className="border-border shadow-sm">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-base">{cp.title}</CardTitle>
                    <Badge className={`badge-${cp.status}`}>{cp.status}</Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {cp.description}
                  </p>
                </CardHeader>
                <CardContent className="pt-0">
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm font-semibold mb-2">Goals</p>
                      <ul className="space-y-1">
                        {cp.goals.map((g) => (
                          <li
                            key={g}
                            className="text-sm text-muted-foreground flex items-start gap-2"
                          >
                            <span className="text-primary mt-0.5">•</span>
                            {g}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <p className="text-sm font-semibold mb-2">Activities</p>
                      <ul className="space-y-2">
                        {cp.activities.map((a) => (
                          <li
                            key={a.description}
                            className="flex items-center justify-between gap-2"
                          >
                            <span className="text-sm text-muted-foreground">
                              {a.description}
                            </span>
                            <Badge
                              variant="outline"
                              className="text-xs capitalize flex-shrink-0"
                            >
                              {a.status}
                            </Badge>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
