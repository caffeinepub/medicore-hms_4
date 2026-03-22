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
import { Activity, Plus } from "lucide-react";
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
import type { AppData, DemoUser, VitalReading } from "../types";

interface Props {
  user: DemoUser;
  data: AppData;
  onDataChange: (data: AppData) => void;
}

export default function VitalsPage({ user, data, onDataChange }: Props) {
  const [selectedPatientId, setSelectedPatientId] = useState(
    data.patients[0]?.id || "",
  );
  const [showDialog, setShowDialog] = useState(false);
  const [form, setForm] = useState({
    heartRate: "",
    systolic: "",
    diastolic: "",
    temperature: "",
    oxygenSaturation: "",
    weight: "",
  });

  const canRecord = user.role === "nurse" || user.role === "doctor";
  const vitals = data.vitals
    .filter((v) => v.patientId === selectedPatientId)
    .sort((a, b) => b.timestamp.localeCompare(a.timestamp));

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
      "O2 Sat": v.oxygenSaturation,
    }));

  const latest = vitals[0];

  function handleRecord() {
    const newVital: VitalReading = {
      id: `v-${selectedPatientId}-${Date.now()}`,
      patientId: selectedPatientId,
      recorderId: user.id,
      timestamp: new Date().toISOString(),
      heartRate: Number(form.heartRate),
      systolic: Number(form.systolic),
      diastolic: Number(form.diastolic),
      temperature: Number(form.temperature),
      oxygenSaturation: Number(form.oxygenSaturation),
      weight: Number(form.weight),
    };
    onDataChange({ ...data, vitals: [newVital, ...data.vitals] });
    setShowDialog(false);
    setForm({
      heartRate: "",
      systolic: "",
      diastolic: "",
      temperature: "",
      oxygenSaturation: "",
      weight: "",
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            Vitals Recording
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            Monitor and record patient vital signs
          </p>
        </div>
        {canRecord && (
          <Button
            onClick={() => setShowDialog(true)}
            className="flex items-center gap-2"
          >
            <Plus className="w-4 h-4" /> Record Vitals
          </Button>
        )}
      </div>

      <div className="flex items-center gap-3">
        <Label className="text-sm font-medium">Patient:</Label>
        <Select value={selectedPatientId} onValueChange={setSelectedPatientId}>
          <SelectTrigger className="w-60 bg-white">
            <SelectValue />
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

      {latest && (
        <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
          {[
            {
              label: "Heart Rate",
              value: `${latest.heartRate}`,
              unit: "bpm",
              color: "text-blue-600",
              bg: "bg-blue-50",
            },
            {
              label: "Blood Pressure",
              value: `${latest.systolic}/${latest.diastolic}`,
              unit: "mmHg",
              color: "text-red-500",
              bg: "bg-red-50",
            },
            {
              label: "Temperature",
              value: `${latest.temperature}`,
              unit: "°F",
              color: "text-orange-500",
              bg: "bg-orange-50",
            },
            {
              label: "O2 Saturation",
              value: `${latest.oxygenSaturation}`,
              unit: "%",
              color: "text-teal-500",
              bg: "bg-teal-50",
            },
            {
              label: "Weight",
              value: `${latest.weight}`,
              unit: "lbs",
              color: "text-violet-500",
              bg: "bg-violet-50",
            },
            {
              label: "Recorded",
              value: new Date(latest.timestamp).toLocaleDateString(),
              unit: new Date(latest.timestamp).toLocaleTimeString("en-US", {
                hour: "2-digit",
                minute: "2-digit",
              }),
              color: "text-gray-500",
              bg: "bg-gray-50",
            },
          ].map((item) => (
            <Card key={item.label} className="border-border shadow-sm">
              <CardContent className={`p-4 ${item.bg} rounded-lg`}>
                <p className="text-xs text-muted-foreground mb-1">
                  {item.label}
                </p>
                <p className={`text-xl font-bold ${item.color}`}>
                  {item.value}
                </p>
                <p className="text-xs text-muted-foreground">{item.unit}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Card className="border-border shadow-sm">
        <CardHeader>
          <CardTitle className="text-sm font-semibold flex items-center gap-2">
            <Activity className="w-4 h-4" /> Vitals Trend
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={250}>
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
              <Line
                type="monotone"
                dataKey="O2 Sat"
                stroke="#8B5CF6"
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
        <CardContent className="pt-0 overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                {[
                  "Date/Time",
                  "Heart Rate",
                  "Blood Pressure",
                  "Temperature",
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
                  <td className="py-2 px-3">{v.heartRate} bpm</td>
                  <td className="py-2 px-3">
                    {v.systolic}/{v.diastolic} mmHg
                  </td>
                  <td className="py-2 px-3">{v.temperature}°F</td>
                  <td className="py-2 px-3">{v.oxygenSaturation}%</td>
                  <td className="py-2 px-3">{v.weight} lbs</td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>

      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Record Vitals</DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Heart Rate (bpm)</Label>
              <Input
                type="number"
                value={form.heartRate}
                onChange={(e) =>
                  setForm((f) => ({ ...f, heartRate: e.target.value }))
                }
                placeholder="72"
              />
            </div>
            <div>
              <Label>Systolic BP (mmHg)</Label>
              <Input
                type="number"
                value={form.systolic}
                onChange={(e) =>
                  setForm((f) => ({ ...f, systolic: e.target.value }))
                }
                placeholder="120"
              />
            </div>
            <div>
              <Label>Diastolic BP (mmHg)</Label>
              <Input
                type="number"
                value={form.diastolic}
                onChange={(e) =>
                  setForm((f) => ({ ...f, diastolic: e.target.value }))
                }
                placeholder="80"
              />
            </div>
            <div>
              <Label>Temperature (°F)</Label>
              <Input
                type="number"
                value={form.temperature}
                onChange={(e) =>
                  setForm((f) => ({ ...f, temperature: e.target.value }))
                }
                placeholder="98.6"
              />
            </div>
            <div>
              <Label>O2 Saturation (%)</Label>
              <Input
                type="number"
                value={form.oxygenSaturation}
                onChange={(e) =>
                  setForm((f) => ({ ...f, oxygenSaturation: e.target.value }))
                }
                placeholder="98"
              />
            </div>
            <div>
              <Label>Weight (lbs)</Label>
              <Input
                type="number"
                value={form.weight}
                onChange={(e) =>
                  setForm((f) => ({ ...f, weight: e.target.value }))
                }
                placeholder="165"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDialog(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleRecord}
              disabled={!form.heartRate || !form.systolic || !form.diastolic}
            >
              Save Vitals
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
