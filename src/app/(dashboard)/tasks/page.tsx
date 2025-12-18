"use client";

import { useTable, useUpdate } from "@refinedev/core";
import { useRouter } from "next/navigation";
import { ListView, ListViewHeader } from "@/components/refine-ui/views/list-view";
import { ShowButton } from "@/components/refine-ui/buttons/show";
import { EditButton } from "@/components/refine-ui/buttons/edit";
import { DeleteButton } from "@/components/refine-ui/buttons/delete";
import { DataTable } from "@/components/refine-ui/data-table/data-table";
import { ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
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
  deal_id: string | null;
  deal: Deal | null;
  contact_id: string | null;
  contact: Contact | null;
  company_id: string | null;
  company: Company | null;
  created_at: string;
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

export default function TasksListPage() {
  const router = useRouter();
  const { mutate: update } = useUpdate();

  const { tableQuery } = useTable<Task>({
    resource: "tasks",
    sorters: {
      initial: [{ field: "due_date", order: "asc" }],
    },
    meta: {
      select: "*, deal:deals(id, title), contact:contacts(id, first_name, last_name), company:companies(id, name)",
    },
  });

  const handleStatusToggle = (task: Task) => {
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

  const columns: ColumnDef<Task>[] = [
    {
      id: "complete",
      header: "",
      cell: ({ row }) => (
        <Checkbox
          checked={row.original.status === "completed"}
          onCheckedChange={() => handleStatusToggle(row.original)}
          onClick={(e) => e.stopPropagation()}
        />
      ),
    },
    {
      accessorKey: "title",
      header: "Task",
      cell: ({ row }) => (
        <span
          className={
            row.original.status === "completed"
              ? "line-through text-muted-foreground"
              : "font-medium"
          }
        >
          {row.getValue("title")}
        </span>
      ),
    },
    {
      accessorKey: "priority",
      header: "Priority",
      cell: ({ row }) => {
        const priority = row.getValue("priority") as string;
        return (
          <Badge variant={priorityColors[priority] || "default"}>
            {priorityLabels[priority] || priority}
          </Badge>
        );
      },
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => {
        const status = row.getValue("status") as string;
        return (
          <Badge variant={statusColors[status] || "default"}>
            {statusLabels[status] || status}
          </Badge>
        );
      },
    },
    {
      accessorKey: "due_date",
      header: "Due Date",
      cell: ({ row }) => {
        const date = row.getValue("due_date") as string;
        if (!date) return "-";

        const dueDate = new Date(date);
        const isOverdue = isPast(dueDate) && row.original.status !== "completed";
        const isDueToday = isToday(dueDate);

        return (
          <span
            className={
              isOverdue
                ? "text-destructive font-medium"
                : isDueToday
                  ? "text-yellow-600 font-medium"
                  : ""
            }
          >
            {format(dueDate, "MMM d, yyyy")}
          </span>
        );
      },
    },
    {
      id: "related",
      header: "Related To",
      cell: ({ row }) => {
        if (row.original.deal) {
          return <span className="text-sm">Deal: {row.original.deal.title}</span>;
        }
        if (row.original.contact) {
          return (
            <span className="text-sm">
              Contact: {row.original.contact.first_name} {row.original.contact.last_name}
            </span>
          );
        }
        if (row.original.company) {
          return <span className="text-sm">Company: {row.original.company.name}</span>;
        }
        return "-";
      },
    },
    {
      id: "actions",
      header: "Actions",
      cell: ({ row }) => (
        <div className="flex items-center gap-2">
          <ShowButton recordItemId={row.original.id} size="sm" />
          <EditButton recordItemId={row.original.id} size="sm" />
          <DeleteButton recordItemId={row.original.id} size="sm" />
        </div>
      ),
    },
  ];

  return (
    <ListView>
      <ListViewHeader resource="tasks" />
      <DataTable
        columns={columns}
        data={tableQuery.data?.data ?? []}
        isLoading={tableQuery.isLoading}
        onRowClick={(row) => router.push(`/tasks/${row.id}`)}
      />
    </ListView>
  );
}
