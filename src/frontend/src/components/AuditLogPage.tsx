import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Download, Shield } from "lucide-react";
import type { AppData, DemoUser } from "../types";

interface Props {
  user: DemoUser;
  data: AppData;
}

const ACTION_BADGE: Record<string, string> = {
  VIEW: "bg-blue-100 text-blue-700",
  CREATE: "bg-green-100 text-green-700",
  UPDATE: "bg-yellow-100 text-yellow-700",
  DELETE: "bg-red-100 text-red-700",
};

export default function AuditLogPage({ user: _user, data }: Props) {
  const auditLog = [...data.auditLog].sort((a, b) =>
    b.timestamp.localeCompare(a.timestamp),
  );

  const stats = {
    total: auditLog.length,
    views: auditLog.filter((e) => e.action === "VIEW").length,
    creates: auditLog.filter((e) => e.action === "CREATE").length,
    updates: auditLog.filter((e) => e.action === "UPDATE").length,
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Audit Log</h1>
          <p className="text-muted-foreground text-sm mt-1">
            HIPAA-compliant access and modification history
          </p>
        </div>
        <button
          type="button"
          className="flex items-center gap-2 px-4 py-2 rounded-lg border border-border bg-white text-sm font-medium hover:bg-secondary transition-colors"
        >
          <Download className="w-4 h-4" /> Export CSV
        </button>
      </div>

      <div className="grid grid-cols-4 gap-4">
        {[
          { label: "Total Events", value: stats.total, color: "text-primary" },
          { label: "View Events", value: stats.views, color: "text-blue-600" },
          {
            label: "Create Events",
            value: stats.creates,
            color: "text-green-600",
          },
          {
            label: "Update Events",
            value: stats.updates,
            color: "text-yellow-600",
          },
        ].map((s) => (
          <Card key={s.label} className="border-border shadow-sm">
            <CardContent className="p-4 text-center">
              <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
              <p className="text-xs text-muted-foreground mt-1">{s.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="border-border shadow-sm">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-semibold flex items-center gap-2">
            <Shield className="w-4 h-4 text-muted-foreground" /> Access &
            Modification Log
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-0 overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                {[
                  "Timestamp",
                  "Actor",
                  "Action",
                  "Resource Type",
                  "Details",
                ].map((h) => (
                  <th
                    key={h}
                    className="text-left py-2.5 px-3 text-xs font-medium text-muted-foreground"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {auditLog.map((entry) => (
                <tr
                  key={entry.id}
                  className="border-b border-border last:border-0 hover:bg-secondary/50"
                >
                  <td className="py-2.5 px-3 text-xs text-muted-foreground whitespace-nowrap">
                    {new Date(entry.timestamp).toLocaleString("en-US", {
                      month: "short",
                      day: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </td>
                  <td className="py-2.5 px-3">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center text-primary text-[10px] font-bold">
                        {entry.actorName
                          .split(" ")
                          .map((w) => w[0])
                          .join("")
                          .slice(0, 2)
                          .toUpperCase()}
                      </div>
                      <span className="font-medium text-xs whitespace-nowrap">
                        {entry.actorName}
                      </span>
                    </div>
                  </td>
                  <td className="py-2.5 px-3">
                    <Badge
                      className={`${ACTION_BADGE[entry.action] || "bg-gray-100 text-gray-700"} text-xs`}
                    >
                      {entry.action}
                    </Badge>
                  </td>
                  <td className="py-2.5 px-3 text-muted-foreground">
                    {entry.resourceType}
                  </td>
                  <td className="py-2.5 px-3 text-muted-foreground text-xs">
                    {entry.details}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
