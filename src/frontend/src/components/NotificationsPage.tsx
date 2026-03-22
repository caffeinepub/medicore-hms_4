import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Bell,
  BellOff,
  Calendar,
  FlaskConical,
  Info,
  Pill,
} from "lucide-react";
import type { AppData, DemoUser } from "../types";

interface Props {
  user: DemoUser;
  data: AppData;
  onDataChange: (data: AppData) => void;
}

const TYPE_ICON = {
  appointment: Calendar,
  medication: Pill,
  lab: FlaskConical,
  general: Info,
};

const TYPE_COLOR = {
  appointment: "bg-blue-100 text-blue-600",
  medication: "bg-violet-100 text-violet-600",
  lab: "bg-orange-100 text-orange-600",
  general: "bg-gray-100 text-gray-600",
};

export default function NotificationsPage({ user, data, onDataChange }: Props) {
  const notifications = data.notifications
    .filter((n) => n.userId === user.id)
    .sort((a, b) => b.timestamp.localeCompare(a.timestamp));

  const unreadCount = notifications.filter((n) => !n.read).length;

  function markAllRead() {
    onDataChange({
      ...data,
      notifications: data.notifications.map((n) =>
        n.userId === user.id ? { ...n, read: true } : n,
      ),
    });
  }

  function markRead(id: string) {
    onDataChange({
      ...data,
      notifications: data.notifications.map((n) =>
        n.id === id ? { ...n, read: true } : n,
      ),
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Notifications</h1>
          <p className="text-muted-foreground text-sm mt-1">
            {unreadCount} unread
          </p>
        </div>
        {unreadCount > 0 && (
          <Button
            variant="outline"
            onClick={markAllRead}
            className="flex items-center gap-2 text-sm"
          >
            <BellOff className="w-4 h-4" /> Mark All as Read
          </Button>
        )}
      </div>

      <div className="space-y-3">
        {notifications.map((n) => {
          const Icon = TYPE_ICON[n.type] || Bell;
          const colorClass = TYPE_COLOR[n.type] || "bg-gray-100 text-gray-600";
          return (
            <Card
              key={n.id}
              className={`border-border shadow-sm cursor-pointer transition-colors ${!n.read ? "bg-blue-50/50 border-blue-200" : "bg-white"}`}
              onClick={() => !n.read && markRead(n.id)}
            >
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <div className={`p-2 rounded-lg ${colorClass} flex-shrink-0`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p
                      className={`text-sm ${!n.read ? "font-medium text-foreground" : "text-muted-foreground"}`}
                    >
                      {n.message}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {new Date(n.timestamp).toLocaleString("en-US", {
                        month: "short",
                        day: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <Badge variant="outline" className="text-xs capitalize">
                      {n.type}
                    </Badge>
                    {!n.read && (
                      <span className="w-2.5 h-2.5 rounded-full bg-primary" />
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
        {notifications.length === 0 && (
          <div className="text-center py-16 text-muted-foreground">
            <Bell className="w-12 h-12 mx-auto mb-4 opacity-20" />
            <p>No notifications yet.</p>
          </div>
        )}
      </div>
    </div>
  );
}
