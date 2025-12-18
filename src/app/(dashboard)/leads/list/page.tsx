"use client";

import { useTable } from "@refinedev/core";
import { useRouter } from "next/navigation";
import { ListView, ListViewHeader } from "@/components/refine-ui/views/list-view";
import { CreateButton } from "@/components/refine-ui/buttons/create";
import { ShowButton } from "@/components/refine-ui/buttons/show";
import { EditButton } from "@/components/refine-ui/buttons/edit";
import { DeleteButton } from "@/components/refine-ui/buttons/delete";
import { DataTable } from "@/components/refine-ui/data-table/data-table";
import { ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Kanban } from "lucide-react";
import Link from "next/link";

interface Contact {
  id: string;
  first_name: string;
  last_name: string;
  email: string | null;
  company: {
    id: string;
    name: string;
  } | null;
}

interface Lead {
  id: string;
  contact_id: string;
  contact: Contact;
  status: "new" | "contacted" | "site_visit_scheduled" | "estimate_sent" | "follow_up" | "won" | "lost";
  source: string | null;
  score: number;
  service_interest: string | null;
  estimated_value: number | null;
  created_at: string;
}

const statusColors: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
  new: "outline",
  contacted: "secondary",
  site_visit_scheduled: "secondary",
  estimate_sent: "default",
  follow_up: "secondary",
  won: "default",
  lost: "destructive",
};

const statusLabels: Record<string, string> = {
  new: "New",
  contacted: "Contacted",
  site_visit_scheduled: "Site Visit",
  estimate_sent: "Estimate Sent",
  follow_up: "Follow Up",
  won: "Won",
  lost: "Lost",
};

function formatCurrency(value: number | null) {
  if (value === null) return "-";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
}

function formatSource(source: string | null) {
  if (!source) return "-";
  return source
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

export default function LeadsListPage() {
  const router = useRouter();

  const { tableQuery } = useTable<Lead>({
    resource: "leads",
    sorters: {
      initial: [{ field: "created_at", order: "desc" }],
    },
    meta: {
      select: "*, contact:contacts(id, first_name, last_name, email, company:companies(id, name))",
    },
  });

  const columns: ColumnDef<Lead>[] = [
    {
      id: "contact",
      header: "Contact",
      cell: ({ row }) => (
        <span className="font-medium">
          {row.original.contact?.first_name} {row.original.contact?.last_name}
        </span>
      ),
    },
    {
      id: "company",
      header: "Company",
      cell: ({ row }) => row.original.contact?.company?.name || "-",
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
      accessorKey: "source",
      header: "Source",
      cell: ({ row }) => formatSource(row.getValue("source")),
    },
    {
      accessorKey: "score",
      header: "Score",
      cell: ({ row }) => row.getValue("score"),
    },
    {
      accessorKey: "estimated_value",
      header: "Est. Value",
      cell: ({ row }) => formatCurrency(row.getValue("estimated_value")),
    },
    {
      accessorKey: "created_at",
      header: "Created",
      cell: ({ row }) =>
        new Date(row.getValue("created_at")).toLocaleDateString(),
    },
    {
      id: "actions",
      header: "Actions",
      cell: ({ row }) => (
        <div className="flex items-center gap-2">
          <ShowButton recordItemId={row.original.id} size="sm" resource="leads" />
          <EditButton recordItemId={row.original.id} size="sm" resource="leads" />
          <DeleteButton recordItemId={row.original.id} size="sm" resource="leads" />
        </div>
      ),
    },
  ];

  return (
    <ListView>
      <ListViewHeader
        resource="leads"
        headerButtons={
          <>
            <Button variant="outline" size="sm" asChild>
              <Link href="/leads">
                <Kanban className="mr-2 h-4 w-4" />
                Kanban View
              </Link>
            </Button>
            <CreateButton resource="leads" />
          </>
        }
      />
      <DataTable
        columns={columns}
        data={tableQuery.data?.data ?? []}
        isLoading={tableQuery.isLoading}
        onRowClick={(row) => router.push(`/leads/${row.id}`)}
      />
    </ListView>
  );
}
