import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CheckCircle, Circle, ClipboardList, Clock } from "lucide-react";
import { useState } from "react";
import { DEMO_USERS } from "../demoData";
import type { AppData, DemoUser } from "../types";

interface Props {
  user: DemoUser;
  data: AppData;
  onDataChange: (data: AppData) => void;
}

const ACTIVITY_ICON = {
  planned: Circle,
  "in-progress": Clock,
  completed: CheckCircle,
};
const ACTIVITY_COLOR = {
  planned: "text-gray-400",
  "in-progress": "text-blue-500",
  completed: "text-green-500",
};

export default function CarePlansPage({ user, data, onDataChange }: Props) {
  const [selectedPatientId, setSelectedPatientId] = useState(
    data.patients[0]?.id || "",
  );
  const canEdit = user.role === "nurse" || user.role === "doctor";

  const plans = data.carePlans.filter((cp) =>
    selectedPatientId ? cp.patientId === selectedPatientId : true,
  );

  function toggleActivityStatus(planId: string, activityIndex: number) {
    if (!canEdit) return;
    const CYCLE = ["planned", "in-progress", "completed"] as const;
    onDataChange({
      ...data,
      carePlans: data.carePlans.map((cp) => {
        if (cp.id !== planId) return cp;
        const activities = cp.activities.map((a, i) => {
          if (i !== activityIndex) return a;
          const currentIdx = CYCLE.indexOf(a.status as (typeof CYCLE)[number]);
          return { ...a, status: CYCLE[(currentIdx + 1) % CYCLE.length] };
        });
        return { ...cp, activities };
      }),
    });
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Care Plans</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Patient care goals and activity tracking
        </p>
      </div>

      {(user.role === "nurse" || user.role === "doctor") && (
        <div className="flex items-center gap-3">
          <Label className="text-sm font-medium">Patient:</Label>
          <Select
            value={selectedPatientId}
            onValueChange={setSelectedPatientId}
          >
            <SelectTrigger className="w-60 bg-white">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="">All Patients</SelectItem>
              {data.patients.map((p) => (
                <SelectItem key={p.id} value={p.id}>
                  {p.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}

      <div className="space-y-5">
        {plans.map((cp) => {
          const author = DEMO_USERS.find((u) => u.id === cp.authorId);
          const patient = data.patients.find((p) => p.id === cp.patientId);
          const completedActivities = cp.activities.filter(
            (a) => a.status === "completed",
          ).length;
          const progress =
            Math.round((completedActivities / cp.activities.length) * 100) || 0;

          return (
            <Card key={cp.id} className="border-border shadow-sm">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <ClipboardList className="w-4 h-4 text-primary" />
                      <CardTitle className="text-base">{cp.title}</CardTitle>
                      <Badge className={`badge-${cp.status}`}>
                        {cp.status}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Patient: {patient?.name} · Author: {author?.name} ·{" "}
                      {new Date(cp.startDate).toLocaleDateString()} –{" "}
                      {cp.endDate
                        ? new Date(cp.endDate).toLocaleDateString()
                        : "Ongoing"}
                    </p>
                    <p className="text-sm text-muted-foreground mt-1">
                      {cp.description}
                    </p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className="text-2xl font-bold text-primary">
                      {progress}%
                    </p>
                    <p className="text-xs text-muted-foreground">Complete</p>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <p className="text-sm font-semibold mb-3">Goals</p>
                    <ul className="space-y-2">
                      {cp.goals.map((g) => (
                        <li
                          key={`${cp.id}-${g}`}
                          className="flex items-start gap-2 text-sm"
                        >
                          <CheckCircle className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                          <span>{g}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <p className="text-sm font-semibold mb-3">
                      Activities{" "}
                      {canEdit && (
                        <span className="text-xs font-normal text-muted-foreground">
                          (click to update status)
                        </span>
                      )}
                    </p>
                    <ul className="space-y-2">
                      {cp.activities.map((a, i) => {
                        const Icon =
                          ACTIVITY_ICON[
                            a.status as keyof typeof ACTIVITY_ICON
                          ] || Circle;
                        const colorClass =
                          ACTIVITY_COLOR[
                            a.status as keyof typeof ACTIVITY_COLOR
                          ] || "text-gray-400";
                        return (
                          <li
                            key={`${cp.id}-act-${a.description}`}
                            className={`flex items-center gap-2 text-sm ${canEdit ? "cursor-pointer hover:bg-secondary/50 rounded p-1 -m-1" : ""}`}
                            onClick={() => toggleActivityStatus(cp.id, i)}
                            onKeyDown={(e) =>
                              e.key === "Enter" &&
                              toggleActivityStatus(cp.id, i)
                            }
                          >
                            <Icon
                              className={`w-4 h-4 flex-shrink-0 ${colorClass}`}
                            />
                            <span
                              className={
                                a.status === "completed"
                                  ? "line-through text-muted-foreground"
                                  : ""
                              }
                            >
                              {a.description}
                            </span>
                            <Badge
                              variant="outline"
                              className="text-[10px] ml-auto capitalize"
                            >
                              {a.status}
                            </Badge>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
        {plans.length === 0 && (
          <div className="text-center py-12 text-muted-foreground">
            No care plans found.
          </div>
        )}
      </div>
    </div>
  );
}
