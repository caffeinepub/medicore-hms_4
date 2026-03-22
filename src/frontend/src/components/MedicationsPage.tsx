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
import { Textarea } from "@/components/ui/textarea";
import { Pill, Plus } from "lucide-react";
import { useState } from "react";
import { DEMO_USERS } from "../demoData";
import type { AppData, DemoUser, Medication } from "../types";

interface Props {
  user: DemoUser;
  data: AppData;
  onDataChange: (data: AppData) => void;
}

export default function MedicationsPage({ user, data, onDataChange }: Props) {
  const [showDialog, setShowDialog] = useState(false);
  const [form, setForm] = useState({
    patientId: "",
    medicationName: "",
    dosage: "",
    frequency: "",
    startDate: "",
    instructions: "",
  });
  const [statusFilter, setStatusFilter] = useState("active");

  const patientId =
    user.role === "patient"
      ? user.patientId
      : user.role === "family"
        ? user.authorizedPatientId
        : null;
  const canPrescribe = user.role === "doctor";
  const isReadOnly = user.role === "family" || user.role === "nurse";

  const meds = data.medications
    .filter((m) => (patientId ? m.patientId === patientId : true))
    .filter((m) => statusFilter === "all" || m.status === statusFilter);

  function handleCreate() {
    const newMed: Medication = {
      id: `m${Date.now()}`,
      patientId: form.patientId,
      prescriberId: user.id,
      medicationName: form.medicationName,
      dosage: form.dosage,
      frequency: form.frequency,
      startDate: form.startDate,
      endDate: "",
      status: "active",
      instructions: form.instructions,
    };
    onDataChange({ ...data, medications: [...data.medications, newMed] });
    setShowDialog(false);
    setForm({
      patientId: "",
      medicationName: "",
      dosage: "",
      frequency: "",
      startDate: "",
      instructions: "",
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Medications</h1>
          {isReadOnly && (
            <p className="text-xs text-muted-foreground mt-1">Read-only view</p>
          )}
        </div>
        {canPrescribe && (
          <Button
            onClick={() => setShowDialog(true)}
            className="flex items-center gap-2"
          >
            <Plus className="w-4 h-4" /> Prescribe Medication
          </Button>
        )}
      </div>

      <div className="flex gap-2">
        {["all", "active", "completed", "cancelled"].map((s) => (
          <button
            type="button"
            key={s}
            onClick={() => setStatusFilter(s)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium capitalize transition-colors ${
              statusFilter === s
                ? "bg-primary text-primary-foreground"
                : "bg-white border border-border text-muted-foreground hover:bg-secondary"
            }`}
          >
            {s}
          </button>
        ))}
      </div>

      <div className="grid gap-3">
        {meds.map((m) => {
          const prescriber = DEMO_USERS.find((u) => u.id === m.prescriberId);
          const patient = data.patients.find((p) => p.id === m.patientId);
          return (
            <Card key={m.id} className="border-border shadow-sm">
              <CardContent className="p-5">
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                      <Pill className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 mb-0.5">
                        <h3 className="font-semibold text-foreground">
                          {m.medicationName}
                        </h3>
                        <span className="text-muted-foreground">
                          {m.dosage}
                        </span>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {m.frequency}
                      </p>
                      {m.instructions && (
                        <p className="text-xs text-muted-foreground mt-1">
                          {m.instructions}
                        </p>
                      )}
                      <div className="flex gap-4 mt-2 text-xs text-muted-foreground">
                        {(user.role === "doctor" || user.role === "nurse") && (
                          <span>Patient: {patient?.name}</span>
                        )}
                        <span>Prescribed by: {prescriber?.name}</span>
                        <span>
                          Started: {new Date(m.startDate).toLocaleDateString()}
                        </span>
                        {m.endDate && (
                          <span>
                            Ended: {new Date(m.endDate).toLocaleDateString()}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  <Badge className={`badge-${m.status} flex-shrink-0`}>
                    {m.status}
                  </Badge>
                </div>
              </CardContent>
            </Card>
          );
        })}
        {meds.length === 0 && (
          <div className="text-center py-12 text-muted-foreground">
            No medications found.
          </div>
        )}
      </div>

      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Prescribe Medication</DialogTitle>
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
              <Label>Medication Name</Label>
              <Input
                value={form.medicationName}
                onChange={(e) =>
                  setForm((f) => ({ ...f, medicationName: e.target.value }))
                }
                placeholder="e.g. Metformin"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Dosage</Label>
                <Input
                  value={form.dosage}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, dosage: e.target.value }))
                  }
                  placeholder="e.g. 500mg"
                />
              </div>
              <div>
                <Label>Frequency</Label>
                <Input
                  value={form.frequency}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, frequency: e.target.value }))
                  }
                  placeholder="e.g. Twice daily"
                />
              </div>
            </div>
            <div>
              <Label>Start Date</Label>
              <Input
                type="date"
                value={form.startDate}
                onChange={(e) =>
                  setForm((f) => ({ ...f, startDate: e.target.value }))
                }
              />
            </div>
            <div>
              <Label>Instructions</Label>
              <Textarea
                value={form.instructions}
                onChange={(e) =>
                  setForm((f) => ({ ...f, instructions: e.target.value }))
                }
                placeholder="Patient instructions..."
                rows={2}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDialog(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleCreate}
              disabled={!form.patientId || !form.medicationName || !form.dosage}
            >
              Prescribe
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
