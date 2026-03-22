import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
import { Plus, Shield, UserCheck, UserX } from "lucide-react";
import { useState } from "react";
import type { AppData, ConsentGrant, DemoUser } from "../types";

interface Props {
  user: DemoUser;
  data: AppData;
  onDataChange: (data: AppData) => void;
}

export default function ConsentPage({ user, data, onDataChange }: Props) {
  const [showDialog, setShowDialog] = useState(false);
  const [form, setForm] = useState({
    granteeName: "",
    granteeEmail: "",
    scope: "all" as ConsentGrant["scope"],
  });

  const patientId = user.patientId || "";
  const grants = data.consentGrants.filter((g) => g.patientId === patientId);

  function handleGrant() {
    const newGrant: ConsentGrant = {
      id: `cg${Date.now()}`,
      patientId,
      granteeUserId: `u-${Date.now()}`,
      granteeEmail: form.granteeEmail,
      granteeName: form.granteeName,
      grantedAt: new Date().toISOString().split("T")[0],
      revokedAt: "",
      scope: form.scope,
      active: true,
    };
    onDataChange({ ...data, consentGrants: [...data.consentGrants, newGrant] });
    setShowDialog(false);
    setForm({ granteeName: "", granteeEmail: "", scope: "all" });
  }

  function handleRevoke(id: string) {
    onDataChange({
      ...data,
      consentGrants: data.consentGrants.map((g) =>
        g.id === id
          ? {
              ...g,
              active: false,
              revokedAt: new Date().toISOString().split("T")[0],
            }
          : g,
      ),
    });
  }

  const SCOPE_LABELS: Record<string, string> = {
    all: "Full Access",
    appointments: "Appointments Only",
    medications: "Medications Only",
    vitals: "Vitals Only",
    labs: "Lab Results Only",
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            Family Access Management
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            Control who can view your medical records
          </p>
        </div>
        <Button
          onClick={() => setShowDialog(true)}
          className="flex items-center gap-2"
        >
          <Plus className="w-4 h-4" /> Grant Access
        </Button>
      </div>

      <Card className="border-blue-200 bg-blue-50 shadow-sm">
        <CardContent className="p-5">
          <div className="flex items-start gap-3">
            <Shield className="w-5 h-5 text-blue-500 mt-0.5" />
            <div>
              <p className="font-medium text-blue-800">
                HIPAA Consent Management
              </p>
              <p className="text-sm text-blue-700 mt-1">
                You control access to your medical records. Family members with
                active access can view your health information based on the
                scope you authorize. You can revoke access at any time.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="border-border shadow-sm">
        <CardHeader>
          <CardTitle className="text-sm font-semibold">
            Authorized Family Members
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          {grants.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <UserX className="w-10 h-10 mx-auto mb-3 opacity-30" />
              <p>No family members have been granted access yet.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {grants.map((g) => (
                <div
                  key={g.id}
                  className="flex items-center justify-between p-4 border border-border rounded-lg"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center ${g.active ? "bg-green-100" : "bg-gray-100"}`}
                    >
                      {g.active ? (
                        <UserCheck className="w-5 h-5 text-green-600" />
                      ) : (
                        <UserX className="w-5 h-5 text-gray-400" />
                      )}
                    </div>
                    <div>
                      <p className="font-medium">{g.granteeName}</p>
                      <p className="text-sm text-muted-foreground">
                        {g.granteeEmail}
                      </p>
                      <div className="flex items-center gap-2 mt-1">
                        <Badge variant="outline" className="text-xs">
                          {SCOPE_LABELS[g.scope]}
                        </Badge>
                        <span className="text-xs text-muted-foreground">
                          Granted: {new Date(g.grantedAt).toLocaleDateString()}
                        </span>
                        {!g.active && g.revokedAt && (
                          <span className="text-xs text-red-500">
                            Revoked:{" "}
                            {new Date(g.revokedAt).toLocaleDateString()}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge
                      className={g.active ? "badge-active" : "badge-cancelled"}
                    >
                      {g.active ? "Active" : "Revoked"}
                    </Badge>
                    {g.active && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleRevoke(g.id)}
                        className="text-red-600 border-red-200 hover:bg-red-50"
                      >
                        Revoke
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Grant Family Member Access</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Full Name</Label>
              <Input
                value={form.granteeName}
                onChange={(e) =>
                  setForm((f) => ({ ...f, granteeName: e.target.value }))
                }
                placeholder="e.g. Jane Smith"
              />
            </div>
            <div>
              <Label>Email Address</Label>
              <Input
                type="email"
                value={form.granteeEmail}
                onChange={(e) =>
                  setForm((f) => ({ ...f, granteeEmail: e.target.value }))
                }
                placeholder="family@email.com"
              />
            </div>
            <div>
              <Label>Access Scope</Label>
              <Select
                value={form.scope}
                onValueChange={(v) =>
                  setForm((f) => ({ ...f, scope: v as ConsentGrant["scope"] }))
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(SCOPE_LABELS).map(([k, v]) => (
                    <SelectItem key={k} value={k}>
                      {v}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDialog(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleGrant}
              disabled={!form.granteeName || !form.granteeEmail}
            >
              Grant Access
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
