import { Activity, Heart, Stethoscope, Users } from "lucide-react";
import { DEMO_USERS } from "../demoData";
import type { DemoUser } from "../types";

interface Props {
  onLogin: (user: DemoUser) => void;
}

const ROLE_INFO = [
  {
    role: "patient" as const,
    label: "Patient",
    description:
      "View your health records, appointments, medications, and lab results. Manage family member access.",
    icon: Heart,
    color: "text-blue-500",
    users: ["u1", "u2"],
  },
  {
    role: "doctor" as const,
    label: "Doctor",
    description:
      "Manage patient records, write clinical notes, prescribe medications, and schedule appointments.",
    icon: Stethoscope,
    color: "text-emerald-500",
    users: ["u3", "u4"],
  },
  {
    role: "nurse" as const,
    label: "Nurse",
    description:
      "Record vitals, update patient status, view care plans, and manage task lists.",
    icon: Activity,
    color: "text-violet-500",
    users: ["u5", "u6"],
  },
  {
    role: "family" as const,
    label: "Family Member",
    description:
      "View authorized patient records with consent-based read-only access.",
    icon: Users,
    color: "text-orange-500",
    users: ["u7", "u8"],
  },
];

export default function LoginPage({ onLogin }: Props) {
  return (
    <div
      className="min-h-screen"
      style={{ background: "oklch(96.5 0.018 230)" }}
    >
      {/* Header */}
      <header className="bg-white border-b border-border shadow-sm">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-primary flex items-center justify-center">
            <Heart className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-foreground leading-tight">
              MediCore HMS
            </h1>
            <p className="text-xs text-muted-foreground">
              Hospital Management System
            </p>
          </div>
        </div>
      </header>

      {/* Main */}
      <main className="max-w-5xl mx-auto px-6 py-16">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold text-foreground mb-3">
            Welcome to MediCore HMS
          </h2>
          <p className="text-muted-foreground text-lg">
            Select your role to access your personalized portal
          </p>
          <div className="mt-4 inline-flex items-center gap-2 px-4 py-2 bg-blue-50 border border-blue-200 rounded-full text-sm text-blue-700">
            <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
            Demo Mode — All data is simulated for demonstration purposes
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {ROLE_INFO.map(
            ({ role, label, description, icon: Icon, color, users }) => {
              const roleUsers = DEMO_USERS.filter((u) => users.includes(u.id));
              return (
                <div
                  key={role}
                  className="bg-white border border-border rounded-xl shadow-sm p-6 flex flex-col"
                >
                  <div className="flex justify-center mb-4">
                    <div className="w-16 h-16 rounded-full bg-secondary flex items-center justify-center">
                      <Icon className={`w-8 h-8 ${color}`} />
                    </div>
                  </div>
                  <h3 className="text-lg font-semibold text-foreground text-center mb-2">
                    {label}
                  </h3>
                  <p className="text-sm text-muted-foreground text-center mb-6 flex-1">
                    {description}
                  </p>
                  <div className="space-y-2">
                    {roleUsers.map((user) => (
                      <button
                        type="button"
                        key={user.id}
                        onClick={() => onLogin(user)}
                        className="w-full py-2.5 px-4 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:opacity-90 transition-opacity"
                      >
                        Login as{" "}
                        {
                          user.name
                            .replace("Dr. ", "")
                            .replace("Nurse ", "")
                            .split(" ")[0]
                        }
                        {user.specialty ? ` (${user.specialty})` : ""}
                      </button>
                    ))}
                  </div>
                </div>
              );
            },
          )}
        </div>

        <div className="mt-12 text-center">
          <div className="inline-grid grid-cols-3 gap-8 text-sm text-muted-foreground">
            <div className="flex flex-col items-center gap-1">
              <span className="text-2xl font-bold text-primary">HIPAA</span>
              <span>Compliant RBAC</span>
            </div>
            <div className="flex flex-col items-center gap-1">
              <span className="text-2xl font-bold text-primary">FHIR</span>
              <span>R4 Standards</span>
            </div>
            <div className="flex flex-col items-center gap-1">
              <span className="text-2xl font-bold text-primary">256-bit</span>
              <span>Encryption</span>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
