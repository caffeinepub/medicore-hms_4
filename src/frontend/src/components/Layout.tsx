import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  Activity,
  Bell,
  Calendar,
  ClipboardList,
  FileText,
  FlaskConical,
  Heart,
  LayoutDashboard,
  LogOut,
  Pill,
  ScrollText,
  Shield,
  Stethoscope,
  UserCheck,
  Users,
} from "lucide-react";
import type { ReactNode } from "react";
import type { AppData, DemoUser, PageName } from "../types";

interface NavItem {
  label: string;
  page: PageName;
  icon: React.ElementType;
}

const NAV_BY_ROLE: Record<string, NavItem[]> = {
  patient: [
    { label: "Dashboard", page: "dashboard", icon: LayoutDashboard },
    { label: "My Appointments", page: "appointments", icon: Calendar },
    { label: "Medications", page: "medications", icon: Pill },
    { label: "Lab Results", page: "lab-results", icon: FlaskConical },
    { label: "My Records", page: "patient-detail", icon: FileText },
    { label: "Family Access", page: "consent", icon: UserCheck },
    { label: "Notifications", page: "notifications", icon: Bell },
  ],
  doctor: [
    { label: "Dashboard", page: "dashboard", icon: LayoutDashboard },
    { label: "Patients", page: "patients", icon: Users },
    { label: "Appointments", page: "appointments", icon: Calendar },
    { label: "Clinical Notes", page: "clinical-notes", icon: ScrollText },
    { label: "Medications", page: "medications", icon: Pill },
    { label: "Lab Results", page: "lab-results", icon: FlaskConical },
    { label: "Audit Log", page: "audit-log", icon: Shield },
    { label: "Notifications", page: "notifications", icon: Bell },
  ],
  nurse: [
    { label: "Dashboard", page: "dashboard", icon: LayoutDashboard },
    { label: "Patients", page: "patients", icon: Users },
    { label: "Vitals Recording", page: "vitals", icon: Activity },
    { label: "Care Plans", page: "care-plans", icon: ClipboardList },
    { label: "Medications", page: "medications", icon: Pill },
    { label: "Notifications", page: "notifications", icon: Bell },
  ],
  family: [
    { label: "Dashboard", page: "dashboard", icon: LayoutDashboard },
    { label: "Patient Records", page: "patient-detail", icon: FileText },
    { label: "Appointments", page: "appointments", icon: Calendar },
    { label: "Medications", page: "medications", icon: Pill },
    { label: "Notifications", page: "notifications", icon: Bell },
  ],
};

const ROLE_ICONS: Record<string, React.ElementType> = {
  patient: Heart,
  doctor: Stethoscope,
  nurse: Activity,
  family: Users,
};

const ROLE_LABELS: Record<string, string> = {
  patient: "Patient",
  doctor: "Physician",
  nurse: "Nurse",
  family: "Family Member",
};

interface Props {
  user: DemoUser;
  data: AppData;
  currentPage: PageName;
  onNavigate: (page: PageName) => void;
  onLogout: () => void;
  children: ReactNode;
}

export default function Layout({
  user,
  data,
  currentPage,
  onNavigate,
  onLogout,
  children,
}: Props) {
  const navItems = NAV_BY_ROLE[user.role] || [];
  const unreadCount = data.notifications.filter(
    (n) => n.userId === user.id && !n.read,
  ).length;
  const RoleIcon = ROLE_ICONS[user.role] || Heart;

  return (
    <div className="flex h-screen overflow-hidden">
      {/* Sidebar */}
      <aside
        className="w-64 flex-shrink-0 flex flex-col"
        style={{ background: "oklch(22 0.075 240)" }}
      >
        {/* Brand */}
        <div
          className="px-4 py-5 border-b"
          style={{ borderColor: "oklch(30 0.09 240)" }}
        >
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <Heart className="w-4 h-4 text-white" />
            </div>
            <div>
              <p className="text-sm font-bold text-white">MediCore HMS</p>
              <p className="text-xs" style={{ color: "oklch(75 0.02 240)" }}>
                Hospital Management
              </p>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentPage === item.page;
            return (
              <button
                type="button"
                key={item.page}
                onClick={() => onNavigate(item.page)}
                className={`sidebar-nav-item w-full text-left ${isActive ? "active" : ""}`}
              >
                <Icon className="w-4 h-4 flex-shrink-0" />
                <span>{item.label}</span>
                {item.page === "notifications" && unreadCount > 0 && (
                  <Badge className="ml-auto bg-red-500 text-white text-xs h-5 min-w-5 flex items-center justify-center rounded-full">
                    {unreadCount}
                  </Badge>
                )}
              </button>
            );
          })}
        </nav>

        {/* User + Logout */}
        <div
          className="px-3 py-4 border-t"
          style={{ borderColor: "oklch(30 0.09 240)" }}
        >
          <div className="flex items-center gap-3 mb-3 px-1">
            <Avatar className="w-8 h-8">
              <AvatarFallback className="bg-primary text-primary-foreground text-xs">
                {user.avatarInitials}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <p className="text-sm font-medium text-white truncate">
                {user.name}
              </p>
              <p className="text-xs" style={{ color: "oklch(75 0.02 240)" }}>
                <RoleIcon className="w-3 h-3 inline mr-1" />
                {ROLE_LABELS[user.role]}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onLogout}
            className="sidebar-nav-item w-full text-left"
          >
            <LogOut className="w-4 h-4" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top bar */}
        <header className="bg-white border-b border-border px-6 py-3 flex items-center gap-4 flex-shrink-0">
          <div className="flex-1">
            <input
              className="w-80 px-4 py-2 rounded-full bg-secondary border border-border text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              placeholder="Search patients, schedules…"
            />
          </div>
          <button
            type="button"
            onClick={() => onNavigate("notifications")}
            className="relative p-2 rounded-lg hover:bg-secondary transition-colors"
          >
            <Bell className="w-5 h-5 text-muted-foreground" />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 text-white text-[10px] rounded-full flex items-center justify-center">
                {unreadCount}
              </span>
            )}
          </button>
          <div className="flex items-center gap-2">
            <Avatar className="w-8 h-8">
              <AvatarFallback className="bg-primary text-primary-foreground text-xs">
                {user.avatarInitials}
              </AvatarFallback>
            </Avatar>
            <div className="hidden md:block">
              <p className="text-sm font-medium text-foreground leading-tight">
                {user.name}
              </p>
              <p className="text-xs text-muted-foreground">
                {ROLE_LABELS[user.role]}
                {user.specialty ? ` · ${user.specialty}` : ""}
              </p>
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-6 bg-background">
          {children}
        </main>
      </div>
    </div>
  );
}
