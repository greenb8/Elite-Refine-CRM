"use client";

import { useShow, useUpdate } from "@refinedev/core";
import { ShowView, ShowViewHeader } from "@/components/refine-ui/views/show-view";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  CheckSquare,
  Clock,
  Calendar,
  Link as LinkIcon,
  FileText,
  CheckCircle2,
} from "lucide-react";
import Link from "next/link";
import { format, isPast, isToday } from "date-fns";

interface Deal {
  id: string;
  title: string;
}

interface Contact {
  id: string;
  first_name: string;
  last_name: string;
}

interface Company {
  id: string;
  name: string;
}

interface Task {
  id: string;
  title: string;
  description: string | null;
  priority: "low" | "medium" | "high" | "urgent";
  status: "todo" | "in_progress" | "completed" | "cancelled";
  due_date: string | null;
  due_time: string | null;
  reminder_at: string | null;
  completed_at: string | null;
  deal_id: string | null;
  deal: Deal | null;
  contact_id: string | null;
  contact: Contact | null;
  company_id: string | null;
  company: Company | null;
  created_at: string;
  updated_at: string;
}

const priorityColors: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
  low: "outline",
  medium: "secondary",
  high: "default",
  urgent: "destructive",
};

const statusColors: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
  todo: "outline",
  in_progress: "secondary",
  completed: "default",
  cancelled: "destructive",
};

const priorityLabels: Record<string, string> = {
  low: "Low",
  medium: "Medium",
  high: "High",
  urgent: "Urgent",
};

const statusLabels: Record<string, string> = {
  todo: "To Do",
  in_progress: "In Progress",
  completed: "Completed",
  cancelled: "Cancelled",
};

export default function TaskShowPage() {
  const { query } = useShow<Task>({
    resource: "tasks",
    meta: {
      select: "*, deal:deals(id, title), contact:contacts(id, first_name, last_name), company:companies(id, name)",
    },
  });

  const { mutate: update } = useUpdate();

  const { data, isLoading } = query;
  const task = data?.data;

  const handleMarkComplete = () => {
    if (!task) return;

    const newStatus = task.status === "completed" ? "todo" : "completed";
    update({
      resource: "tasks",
      id: task.id,
      values: {
        status: newStatus,
        completed_at: newStatus === "completed" ? new Date().toISOString() : null,
      },
    });
  };

  if (isLoading) {
    return (
      <ShowView>
        <ShowViewHeader title="Task Details" />
        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader>
              <Skeleton className="h-6 w-32" />
            </CardHeader>
            <CardContent className="space-y-4">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
            </CardContent>
          </Card>
        </div>
      </ShowView>
    );
  }

  const dueDate = task?.due_date ? new Date(task.due_date) : null;
  const isOverdue = dueDate && isPast(dueDate) && task?.status !== "completed";
  const isDueToday = dueDate && isToday(dueDate);

  return (
    <ShowView>
      <ShowViewHeader title={task?.title || "Task Details"} />

      <div className="grid gap-6 md:grid-cols-2">
        <Card className="md:col-span-2">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <CheckSquare className="h-5 w-5" />
                Task Overview
              </CardTitle>
              <Button
                variant={task?.status === "completed" ? "outline" : "default"}
                onClick={handleMarkComplete}
              >
                <CheckCircle2 className="mr-2 h-4 w-4" />
                {task?.status === "completed" ? "Mark Incomplete" : "Mark Complete"}
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-4">
              <Badge variant={priorityColors[task?.priority || "medium"]}>
                {priorityLabels[task?.priority || "medium"]} Priority
              </Badge>
              <Badge variant={statusColors[task?.status || "todo"]}>
                {statusLabels[task?.status || "todo"]}
              </Badge>
            </div>

            {task?.description && (
              <div>
                <p className="text-sm text-muted-foreground mb-1">Description</p>
                <p className="whitespace-pre-wrap">{task.description}</p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              Timing
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {task?.due_date && (
              <div>
                <p className="text-sm text-muted-foreground">Due Date</p>
                <p
                  className={`font-medium ${
                    isOverdue
                      ? "text-destructive"
                      : isDueToday
                        ? "text-yellow-600"
                        : ""
                  }`}
                >
                  {format(new Date(task.due_date), "MMMM d, yyyy")}
                  {isOverdue && " (Overdue)"}
                  {isDueToday && " (Today)"}
                </p>
              </div>
            )}

            {task?.due_time && (
              <div>
                <p className="text-sm text-muted-foreground">Due Time</p>
                <p className="font-medium">{task.due_time}</p>
              </div>
            )}

            {task?.completed_at && (
              <div>
                <p className="text-sm text-muted-foreground">Completed</p>
                <p className="font-medium text-green-600">
                  {format(new Date(task.completed_at), "MMMM d, yyyy 'at' h:mm a")}
                </p>
              </div>
            )}

            {!task?.due_date && !task?.completed_at && (
              <p className="text-muted-foreground text-sm">
                No due date set
              </p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <LinkIcon className="h-5 w-5" />
              Related Records
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {task?.deal && (
              <div>
                <p className="text-sm text-muted-foreground">Deal</p>
                <Link
                  href={`/deals/${task.deal.id}`}
                  className="font-medium text-primary hover:underline"
                >
                  {task.deal.title}
                </Link>
              </div>
            )}

            {task?.contact && (
              <div>
                <p className="text-sm text-muted-foreground">Contact</p>
                <Link
                  href={`/contacts/${task.contact.id}`}
                  className="font-medium text-primary hover:underline"
                >
                  {task.contact.first_name} {task.contact.last_name}
                </Link>
              </div>
            )}

            {task?.company && (
              <div>
                <p className="text-sm text-muted-foreground">Company</p>
                <Link
                  href={`/companies/${task.company.id}`}
                  className="font-medium text-primary hover:underline"
                >
                  {task.company.name}
                </Link>
              </div>
            )}

            {!task?.deal && !task?.contact && !task?.company && (
              <p className="text-muted-foreground text-sm">
                No related records
              </p>
            )}
          </CardContent>
        </Card>

        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle>Record Information</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 md:grid-cols-2">
            <div>
              <p className="text-sm text-muted-foreground">Created</p>
              <p className="font-medium">
                {task?.created_at
                  ? format(new Date(task.created_at), "MMMM d, yyyy")
                  : "-"}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Last Updated</p>
              <p className="font-medium">
                {task?.updated_at
                  ? format(new Date(task.updated_at), "MMMM d, yyyy")
                  : "-"}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </ShowView>
  );
}
