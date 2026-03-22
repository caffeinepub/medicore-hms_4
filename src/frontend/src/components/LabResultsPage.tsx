import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FlaskConical } from "lucide-react";
import { DEMO_USERS } from "../demoData";
import type { AppData, DemoUser } from "../types";

interface Props {
  user: DemoUser;
  data: AppData;
}

export default function LabResultsPage({ user, data }: Props) {
  const patientId =
    user.role === "patient"
      ? user.patientId
      : user.role === "family"
        ? user.authorizedPatientId
        : null;
  const labs = data.labResults
    .filter((l) => (patientId ? l.patientId === patientId : true))
    .sort((a, b) => b.date.localeCompare(a.date));

  const groupedByCategory = labs.reduce<Record<string, typeof labs>>(
    (acc, l) => {
      if (!acc[l.category]) acc[l.category] = [];
      acc[l.category].push(l);
      return acc;
    },
    {},
  );

  const flaggedCount = labs.filter((l) => l.flag !== "normal").length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Lab Results</h1>
          <p className="text-muted-foreground text-sm mt-1">
            {labs.length} results ·{" "}
            {flaggedCount > 0 && (
              <span className="text-red-600 font-medium">
                {flaggedCount} flagged
              </span>
            )}
          </p>
        </div>
      </div>

      {flaggedCount > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {labs
            .filter((l) => l.flag !== "normal")
            .map((l) => {
              const patient = data.patients.find((p) => p.id === l.patientId);
              return (
                <Card key={l.id} className="border-red-200 bg-red-50 shadow-sm">
                  <CardContent className="p-4">
                    <div className="flex items-center gap-2 mb-1">
                      <FlaskConical className="w-4 h-4 text-red-500" />
                      <span className="font-semibold text-red-700">
                        {l.testName}
                      </span>
                      <Badge className={`badge-${l.flag} ml-auto`}>
                        {l.flag}
                      </Badge>
                    </div>
                    <p className="text-sm text-red-700">
                      {l.value} {l.unit}{" "}
                      <span className="text-muted-foreground">
                        (Ref: {l.referenceRange})
                      </span>
                    </p>
                    {patientId === null && (
                      <p className="text-xs text-muted-foreground mt-1">
                        Patient: {patient?.name}
                      </p>
                    )}
                    <p className="text-xs text-muted-foreground">
                      {new Date(l.date).toLocaleDateString()}
                    </p>
                  </CardContent>
                </Card>
              );
            })}
        </div>
      )}

      {Object.entries(groupedByCategory).map(([category, results]) => (
        <Card key={category} className="border-border shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <FlaskConical className="w-4 h-4 text-muted-foreground" />
              {category}
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0 overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  {[
                    "Test Name",
                    ...(patientId ? [] : ["Patient"]),
                    "Date",
                    "Result",
                    "Unit",
                    "Reference Range",
                    "Status",
                    "Flag",
                    "Ordered By",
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
                {results.map((l) => {
                  const orderedBy = DEMO_USERS.find(
                    (u) => u.id === l.orderedBy,
                  );
                  const patient = data.patients.find(
                    (p) => p.id === l.patientId,
                  );
                  return (
                    <tr
                      key={l.id}
                      className="border-b border-border last:border-0 hover:bg-secondary/50"
                    >
                      <td className="py-2.5 px-3 font-medium">{l.testName}</td>
                      {patientId === null && (
                        <td className="py-2.5 px-3 text-muted-foreground">
                          {patient?.name}
                        </td>
                      )}
                      <td className="py-2.5 px-3 text-muted-foreground">
                        {new Date(l.date).toLocaleDateString()}
                      </td>
                      <td className="py-2.5 px-3 font-medium">{l.value}</td>
                      <td className="py-2.5 px-3 text-muted-foreground">
                        {l.unit}
                      </td>
                      <td className="py-2.5 px-3 text-muted-foreground">
                        {l.referenceRange}
                      </td>
                      <td className="py-2.5 px-3">
                        <Badge className={`badge-${l.status} text-xs`}>
                          {l.status}
                        </Badge>
                      </td>
                      <td className="py-2.5 px-3">
                        <Badge className={`badge-${l.flag} text-xs`}>
                          {l.flag}
                        </Badge>
                      </td>
                      <td className="py-2.5 px-3 text-muted-foreground text-xs">
                        {orderedBy?.name}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
