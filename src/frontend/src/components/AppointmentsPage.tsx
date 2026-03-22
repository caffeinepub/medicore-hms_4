import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Calendar, Clock, MapPin, Plus, X } from "lucide-react";
import { useState } from "react";
import { DEMO_USERS } from "../demoData";
import type { AppData, Appointment, DemoUser } from "../types";

interface Props {
  user: DemoUser;
  data: AppData;
  onDataChange: (data: AppData) => void;
}

const STATUS_BADGE: Record<string, string> = {
  scheduled: "badge-scheduled",
  confirmed: "badge-confirmed",
  completed: "badge-completed",
  cancelled: "badge-cancelled",
};

const STATUS_COLORS: Record<string, string> = {
  scheduled: "border-l-blue-400",
  confirmed: "border-l-green-400",
  completed: "border-l-gray-400",
  cancelled: "border-l-red-400",
};

export default function AppointmentsPage({ user, data, onDataChange }: Props) {
  const [filter, setFilter] = useState<string>("all");
  const [showDialog, setShowDialog] = useState(false);
  const [form, setForm] = useState({
    patientId: "",
    doctorId: "",
    dateTime: "",
    type: "",
    location: "",
    notes: "",
  });

  const patientId =
    user.role === "patient"
      ? user.patientId
      : user.role === "family"
        ? user.authorizedPatientId
        : null;
  const canCreate = user.role === "doctor";
  const isReadOnly = user.role === "family";

  const appts = data.appointments
    .filter((a) => {
      if (patientId) return a.patientId === patientId;
      if (user.role === "doctor") return a.doctorId === user.id || true;
      return true;
    })
    .filter((a) => filter === "all" || a.status === filter)
    .sort((a, b) => b.dateTime.localeCompare(a.dateTime));

  function handleCreate() {
    const newAppt: Appointment = {
      id: `a${Date.now()}`,
      patientId: form.patientId,
      doctorId: form.doctorId || user.id,
      dateTime: form.dateTime,
      status: "scheduled",
      type: form.type,
      notes: form.notes,
      location: form.location,
    };
    onDataChange({ ...data, appointments: [...data.appointments, newAppt] });
    setShowDialog(false);
    setForm({
      patientId: "",
      doctorId: "",
      dateTime: "",
      type: "",
      location: "",
      notes: "",
    });
  }

  function handleCancel(id: string) {
    onDataChange({
      ...data,
      appointments: data.appointments.map((a) =>
        a.id === id ? { ...a, status: "cancelled" as const } : a,
      ),
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Appointments</h1>
          {isReadOnly && (
            <p className="text-xs text-muted-foreground mt-1">
              <span className="text-blue-600">Read-only access</span> via
              patient consent
            </p>
          )}
        </div>
        {canCreate && (
          <Button
            onClick={() => setShowDialog(true)}
            className="flex items-center gap-2"
          >
            <Plus className="w-4 h-4" /> Schedule Appointment
          </Button>
        )}
      </div>

      <div className="flex gap-2 flex-wrap">
        {["all", "scheduled", "confirmed", "completed", "cancelled"].map(
          (s) => (
            <button
              type="button"
              key={s}
              onClick={() => setFilter(s)}
              className={`px-4 py-1.5 rounded-full text-sm font-medium capitalize transition-colors ${
                filter === s
                  ? "bg-primary text-primary-foreground"
                  : "bg-white border border-border text-muted-foreground hover:bg-secondary"
              }`}
            >
              {s}
            </button>
          ),
        )}
      </div>

      <div className="space-y-3">
        {appts.map((appt) => {
          const patient = data.patients.find((p) => p.id === appt.patientId);
          const doctor = DEMO_USERS.find((u) => u.id === appt.doctorId);
          const isPast = new Date(appt.dateTime) < new Date();
          return (
            <Card
              key={appt.id}
              className={`border-border shadow-sm border-l-4 ${STATUS_COLORS[appt.status]}`}
            >
              <CardContent className="p-5">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-semibold text-foreground">
                        {appt.type}
                      </h3>
                      <Badge className={STATUS_BADGE[appt.status]}>
                        {appt.status}
                      </Badge>
                    </div>
                    <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" />
                        {new Date(appt.dateTime).toLocaleDateString("en-US", {
                          weekday: "short",
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        {new Date(appt.dateTime).toLocaleTimeString("en-US", {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5" />
                        {appt.location}
                      </span>
                    </div>
                    {(user.role === "doctor" ||
                      user.role === "nurse" ||
                      user.role === "family") && (
                      <p className="text-sm mt-1">
                        Patient:{" "}
                        <span className="font-medium">{patient?.name}</span>
                      </p>
                    )}
                    {(user.role === "patient" || user.role === "family") && (
                      <p className="text-sm mt-1">
                        Doctor:{" "}
                        <span className="font-medium">{doctor?.name}</span>
                        {doctor?.specialty && ` · ${doctor.specialty}`}
                      </p>
                    )}
                    {appt.notes && (
                      <p className="text-xs text-muted-foreground mt-1">
                        {appt.notes}
                      </p>
                    )}
                  </div>
                  {canCreate && !isPast && appt.status !== "cancelled" && (
                    <button
                      type="button"
                      onClick={() => handleCancel(appt.id)}
                      className="text-muted-foreground hover:text-destructive p-1"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
        {appts.length === 0 && (
          <div className="text-center py-12 text-muted-foreground">
            No appointments found.
          </div>
        )}
      </div>

      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Schedule Appointment</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Patient</Label>
              <Select
                value={form.patientId}
                onValueChange={(v) => setForm((f) => ({ ...f, patientId: v }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select patient" />
                </SelectTrigger>
                <SelectContent>
                  {data.patients.map((p) => (
                    <SelectItem key={p.id} value={p.id}>
                      {p.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Appointment Type</Label>
              <Input
                value={form.type}
                onChange={(e) =>
                  setForm((f) => ({ ...f, type: e.target.value }))
                }
                placeholder="e.g. Follow-up, Consult"
              />
            </div>
            <div>
              <Label>Date & Time</Label>
              <Input
                type="datetime-local"
                value={form.dateTime}
                onChange={(e) =>
                  setForm((f) => ({ ...f, dateTime: e.target.value }))
                }
              />
            </div>
            <div>
              <Label>Location</Label>
              <Input
                value={form.location}
                onChange={(e) =>
                  setForm((f) => ({ ...f, location: e.target.value }))
                }
                placeholder="e.g. Room 204"
              />
            </div>
            <div>
              <Label>Notes (optional)</Label>
              <Input
                value={form.notes}
                onChange={(e) =>
                  setForm((f) => ({ ...f, notes: e.target.value }))
                }
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDialog(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleCreate}
              disabled={!form.patientId || !form.type || !form.dateTime}
            >
              Schedule
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
