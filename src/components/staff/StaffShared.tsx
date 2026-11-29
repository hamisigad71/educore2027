import React, { useState, useEffect } from "react";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  TrendingUp, Timer, PlayCircle, PauseCircle,
  CheckCircle2, MapPin, Clock, Users, Settings,
  Bell, AlertTriangle, ChevronRight,
} from "lucide-react";
import { cn } from "@/lib/utils";

// ─── Stat Card ───────────────────────────────────────────────────────────────

export interface StaffStatCardProps {
  label: string;
  value: string | number;
  subText: string;
  color: string;
  icon: React.ElementType;
  trend?: "up" | "down" | "stable";
  change?: string;
  interactive?: boolean;
  onClick?: () => void;
}

export function StaffStatCard({
  label, value, subText, icon: Icon, trend, change, interactive = false, onClick,
}: StaffStatCardProps) {
  return (
    <Card
      size="sm"
      className={cn(
        "relative overflow-hidden bg-primary text-primary-foreground ring-0 transition-transform",
        interactive && "cursor-pointer hover:scale-[1.01] active:scale-[0.99]"
      )}
      onClick={onClick}
    >
      <div className="absolute -top-12 -right-12 h-32 w-32 rounded-full bg-white/10 blur-3xl pointer-events-none" />
      <CardContent className="relative z-10 space-y-3">
        <div className="flex items-center justify-between">
          <div className="size-10 rounded-lg flex items-center justify-center bg-white/15 border border-white/15">
            <Icon size={18} className="text-primary-foreground" />
          </div>
          {trend && (
            <Badge variant="secondary" className="bg-white/15 text-primary-foreground border-white/15">
              <TrendingUp size={12} className={trend === "down" ? "rotate-180" : ""} />
              {change}
            </Badge>
          )}
        </div>
        <div>
          <p className="text-2xl font-bold tracking-tight leading-none">{value}</p>
          <p className="text-xs font-semibold text-primary-foreground/90 mt-1.5 uppercase tracking-wider">{label}</p>
          <p className="text-[11px] text-primary-foreground/65 truncate mt-0.5">{subText}</p>
        </div>
      </CardContent>
    </Card>
  );
}

// ─── Time Tracker ────────────────────────────────────────────────────────────

export function TimeTracker() {
  const [isTracking, setIsTracking] = useState(false);
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (isTracking) {
      interval = setInterval(() => setElapsed((prev) => prev + 1), 1000);
    }
    return () => clearInterval(interval);
  }, [isTracking]);

  const formatTime = (seconds: number) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return [hrs, mins, secs].map((v) => String(v).padStart(2, "0")).join(":");
  };

  return (
    <Card>
      <CardContent className="text-center space-y-4">
        <div className="flex items-center justify-center gap-2">
          <Timer className="h-5 w-5 text-primary" />
          <h3 className="font-semibold text-foreground">Work Timer</h3>
        </div>
        <div className="text-3xl font-mono font-bold text-foreground tracking-wider tabular-nums">
          {formatTime(elapsed)}
        </div>
        <Button
          onClick={() => setIsTracking(!isTracking)}
          variant={isTracking ? "destructive" : "default"}
          size="lg"
          className={cn(
            "w-full font-semibold",
            !isTracking && "bg-emerald-600 hover:bg-emerald-700 text-white"
          )}
        >
          {isTracking ? (
            <><PauseCircle className="mr-2 h-4 w-4" />Stop Working</>
          ) : (
            <><PlayCircle className="mr-2 h-4 w-4" />Start Working</>
          )}
        </Button>
      </CardContent>
    </Card>
  );
}

// ─── Task Card ───────────────────────────────────────────────────────────────

export interface StaffTask {
  id: number;
  title: string;
  done: boolean;
  priority: "High" | "Medium" | "Low";
  location?: string;
  estimatedTime?: string;
  assignedBy?: string;
  description?: string;
}

export function TaskCard({
  task, onToggle, onUpdate,
}: {
  task: StaffTask;
  onToggle: () => void;
  onUpdate: () => void;
}) {
  const priorityVariant: Record<string, "destructive" | "secondary" | "outline"> = {
    High: "destructive",
    Medium: "secondary",
    Low: "outline",
  };

  return (
    <Card size="sm" className={cn("transition-colors", task.done && "opacity-70 bg-muted/40")}>
      <CardContent className="space-y-3">
        <div className="flex items-start gap-3">
          <Button
            type="button"
            variant={task.done ? "default" : "outline"}
            size="icon-xs"
            onClick={onToggle}
            className={cn("rounded-full mt-0.5 shrink-0", task.done && "bg-emerald-600 hover:bg-emerald-700 text-white border-emerald-600")}
          >
            {task.done && <CheckCircle2 className="size-3.5" />}
          </Button>

          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2 mb-1">
              <h4 className={cn("font-semibold text-sm leading-tight", task.done ? "text-muted-foreground line-through" : "text-foreground")}>
                {task.title}
              </h4>
              <Badge variant={priorityVariant[task.priority] ?? "outline"}>
                {task.priority}
              </Badge>
            </div>

            <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
              {task.location && <span className="flex items-center gap-1"><MapPin size={12} />{task.location}</span>}
              {task.estimatedTime && <span className="flex items-center gap-1"><Clock size={12} />{task.estimatedTime}</span>}
              {task.assignedBy && <span className="flex items-center gap-1"><Users size={12} />{task.assignedBy}</span>}
            </div>
            {task.description && <p className="text-xs text-muted-foreground mt-1.5 leading-relaxed">{task.description}</p>}
          </div>
        </div>

        {!task.done && (
          <div className="flex justify-end">
            <Button size="sm" variant="outline" onClick={onUpdate}>
              <Settings size={12} />Update
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

// ─── Task List with Progress ──────────────────────────────────────────────────

export function StaffTaskList({ tasks, onToggle, onUpdate, title = "Work Queue", subtitle = "Your assigned tasks and maintenance work orders" }: {
  tasks: StaffTask[];
  onToggle: (id: number) => void;
  onUpdate: (id: number) => void;
  title?: string;
  subtitle?: string;
}) {
  const completed = tasks.filter((t) => t.done).length;
  const completionRate = tasks.length > 0 ? Math.round((completed / tasks.length) * 100) : 0;

  return (
    <Card>
      <CardHeader className="border-b space-y-3">
        <div>
          <CardTitle>{title}</CardTitle>
          <CardDescription>{subtitle}</CardDescription>
        </div>
        <CardAction>
          <Button size="sm">+ New Task</Button>
        </CardAction>
        <div className="col-span-full space-y-1.5 pt-2">
          <div className="flex justify-between text-xs">
            <span className="font-medium text-muted-foreground">Daily Progress</span>
            <span className="font-semibold text-foreground tabular-nums">{completed}/{tasks.length} tasks</span>
          </div>
          <Progress value={completionRate} className="h-2" />
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {tasks.map((task) => (
          <TaskCard key={task.id} task={task} onToggle={() => onToggle(task.id)} onUpdate={() => onUpdate(task.id)} />
        ))}
      </CardContent>
    </Card>
  );
}

// ─── Staff Notice Card ────────────────────────────────────────────────────────

export interface StaffNotice {
  title: string;
  date: string;
  type: "info" | "warning";
  priority: "normal" | "high" | "low";
  description?: string;
}

export function StaffNoticesCard({ notices }: { notices: StaffNotice[] }) {
  return (
    <Card>
      <CardHeader className="border-b">
        <CardTitle>Staff Updates</CardTitle>
        <CardAction>
          <Badge variant="destructive">
            {notices.filter((n) => n.priority === "high").length} urgent
          </Badge>
        </CardAction>
      </CardHeader>
      <CardContent className="space-y-3">
        {notices.map((notice, i) => (
          <div
            key={i}
            className={cn(
              "p-3.5 rounded-lg border transition-colors",
              notice.type === "warning" ? "bg-amber-50/70 border-amber-200" : "bg-muted/40 border-border"
            )}
          >
            <div className="flex items-start gap-3">
              <div className={cn(
                "size-8 rounded-md flex items-center justify-center shrink-0",
                notice.type === "warning" ? "bg-amber-100 text-amber-700" : "bg-primary/10 text-primary"
              )}>
                {notice.type === "warning" ? <AlertTriangle size={15} /> : <Bell size={15} />}
              </div>
              <div className="min-w-0 flex-1">
                <h4 className="font-semibold text-sm text-foreground leading-tight mb-1">{notice.title}</h4>
                {notice.description && <p className="text-xs text-muted-foreground leading-relaxed mb-1.5">{notice.description}</p>}
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">{notice.date}</span>
                  {notice.priority === "high" && (
                    <Badge variant="destructive">Urgent</Badge>
                  )}
                </div>
              </div>
            </div>
          </div>
        ))}
        <Button variant="ghost" className="w-full text-primary">
          View All Updates <ChevronRight className="size-4" />
        </Button>
      </CardContent>
    </Card>
  );
}
