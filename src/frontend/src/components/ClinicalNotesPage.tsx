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
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { FileText, Plus } from "lucide-react";
import { useState } from "react";
import { DEMO_USERS } from "../demoData";
import type { AppData, ClinicalNote, DemoUser } from "../types";

interface Props {
  user: DemoUser;
  data: AppData;
  onDataChange: (data: AppData) => void;
}

const NOTE_TYPE_BADGE: Record<string, string> = {
  progress: "bg-blue-100 text-blue-700",
  discharge: "bg-gray-100 text-gray-700",
  consult: "bg-violet-100 text-violet-700",
  procedure: "bg-orange-100 text-orange-700",
};

export default function ClinicalNotesPage({ user, data, onDataChange }: Props) {
  const [showDialog, setShowDialog] = useState(false);
  const [filterPatient, setFilterPatient] = useState("all");
  const [form, setForm] = useState({
    patientId: data.patients[0]?.id || "",
    noteType: "progress" as ClinicalNote["noteType"],
    text: "",
  });

  const canWrite = user.role === "doctor";
  const notes = data.clinicalNotes
    .filter((n) => filterPatient === "all" || n.patientId === filterPatient)
    .sort((a, b) => b.date.localeCompare(a.date));

  function handleCreate() {
    const newNote: ClinicalNote = {
      id: `n${Date.now()}`,
      patientId: form.patientId,
      authorId: user.id,
      date: new Date().toISOString().split("T")[0],
      noteType: form.noteType,
      text: form.text,
    };
    onDataChange({ ...data, clinicalNotes: [...data.clinicalNotes, newNote] });
    setShowDialog(false);
    setForm((f) => ({ ...f, text: "" }));
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Clinical Notes</h1>
          <p className="text-muted-foreground text-sm mt-1">
            {notes.length} notes
          </p>
        </div>
        {canWrite && (
          <Button
            onClick={() => setShowDialog(true)}
            className="flex items-center gap-2"
          >
            <Plus className="w-4 h-4" /> New Note
          </Button>
        )}
      </div>

      <div className="flex items-center gap-3">
        <Label className="text-sm font-medium">Filter by patient:</Label>
        <Select value={filterPatient} onValueChange={setFilterPatient}>
          <SelectTrigger className="w-60 bg-white">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Patients</SelectItem>
            {data.patients.map((p) => (
              <SelectItem key={p.id} value={p.id}>
                {p.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-4">
        {notes.map((note) => {
          const author = DEMO_USERS.find((u) => u.id === note.authorId);
          const patient = data.patients.find((p) => p.id === note.patientId);
          return (
            <Card key={note.id} className="border-border shadow-sm">
              <CardContent className="p-5">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2 flex-wrap">
                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                      <FileText className="w-4 h-4 text-primary" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-sm">
                          {author?.name}
                        </span>
                        <Badge
                          className={`${NOTE_TYPE_BADGE[note.noteType]} text-xs capitalize`}
                        >
                          {note.noteType} Note
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        Patient: {patient?.name}
                      </p>
                    </div>
                  </div>
                  <span className="text-xs text-muted-foreground flex-shrink-0">
                    {new Date(note.date).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </span>
                </div>
                <p className="text-sm text-foreground leading-relaxed border-l-2 border-primary/30 pl-4">
                  {note.text}
                </p>
              </CardContent>
            </Card>
          );
        })}
        {notes.length === 0 && (
          <div className="text-center py-12 text-muted-foreground">
            No clinical notes found.
          </div>
        )}
      </div>

      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>New Clinical Note</DialogTitle>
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
              <Label>Note Type</Label>
              <Select
                value={form.noteType}
                onValueChange={(v) =>
                  setForm((f) => ({
                    ...f,
                    noteType: v as ClinicalNote["noteType"],
                  }))
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {(
                    ["progress", "discharge", "consult", "procedure"] as const
                  ).map((t) => (
                    <SelectItem key={t} value={t} className="capitalize">
                      {t}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Note Text</Label>
              <Textarea
                value={form.text}
                onChange={(e) =>
                  setForm((f) => ({ ...f, text: e.target.value }))
                }
                placeholder="Clinical findings, assessment, and plan..."
                rows={6}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDialog(false)}>
              Cancel
            </Button>
            <Button onClick={handleCreate} disabled={!form.text.trim()}>
              Save Note
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
