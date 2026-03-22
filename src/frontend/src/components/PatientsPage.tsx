import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { ChevronRight, Search, User } from "lucide-react";
import { useState } from "react";
import type { AppData, DemoUser, PageName } from "../types";

interface Props {
  user: DemoUser;
  data: AppData;
  onNavigate: (page: PageName, patientId?: string) => void;
}

export default function PatientsPage({ user: _user, data, onNavigate }: Props) {
  const [search, setSearch] = useState("");
  const patients = data.patients.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.mrn.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Patients</h1>
          <p className="text-muted-foreground text-sm mt-1">
            {data.patients.length} patients under care
          </p>
        </div>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <input
          className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-white border border-border text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          placeholder="Search by name or MRN..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="grid gap-4">
        {patients.map((patient) => {
          const conditions = data.conditions.filter(
            (c) => c.patientId === patient.id && c.clinicalStatus === "active",
          );
          const activeAppts = data.appointments.filter(
            (a) =>
              a.patientId === patient.id &&
              (a.status === "scheduled" || a.status === "confirmed"),
          );
          const activeMeds = data.medications.filter(
            (m) => m.patientId === patient.id && m.status === "active",
          );
          const latestVital = data.vitals
            .filter((v) => v.patientId === patient.id)
            .sort((a, b) => b.timestamp.localeCompare(a.timestamp))[0];
          const age =
            new Date().getFullYear() - new Date(patient.dob).getFullYear();

          return (
            <Card
              key={patient.id}
              className="border-border shadow-sm hover:shadow-md transition-shadow cursor-pointer"
              onClick={() => onNavigate("patient-detail", patient.id)}
            >
              <CardContent className="p-5">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <User className="w-6 h-6 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-semibold text-foreground">
                        {patient.name}
                      </h3>
                      <Badge variant="outline" className="text-xs">
                        {patient.mrn}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground mb-3">
                      {patient.gender} · Age {age} · Blood Type:{" "}
                      {patient.bloodType}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {conditions.map((c) => (
                        <Badge key={c.id} className="badge-active text-xs">
                          {c.displayName}
                        </Badge>
                      ))}
                    </div>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <div className="grid grid-cols-3 gap-4 text-center mb-2">
                      <div>
                        <p className="text-lg font-bold text-primary">
                          {activeAppts.length}
                        </p>
                        <p className="text-xs text-muted-foreground">Appts</p>
                      </div>
                      <div>
                        <p className="text-lg font-bold text-primary">
                          {activeMeds.length}
                        </p>
                        <p className="text-xs text-muted-foreground">Meds</p>
                      </div>
                      <div>
                        {latestVital ? (
                          <>
                            <p className="text-lg font-bold text-primary">
                              {latestVital.systolic}/{latestVital.diastolic}
                            </p>
                            <p className="text-xs text-muted-foreground">BP</p>
                          </>
                        ) : (
                          <p className="text-xs text-muted-foreground">
                            No vitals
                          </p>
                        )}
                      </div>
                    </div>
                    <ChevronRight className="w-5 h-5 text-muted-foreground ml-auto" />
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
