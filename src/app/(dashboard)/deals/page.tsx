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
import { Kanban, List } from "lucide-react";
import Link from "next/link";

interface Company {
  id: string;
  name: string;
}

interface Contact {
  id: string;
  first_name: string;
  last_name: string;
}

interface Deal {
  id: string;
  title: string;
  stage: "lead" | "qualified" | "proposal" | "negotiation" | "won" | "lost";
  value: number;
  currency: string;
  probability: number;
  expected_close_date: string | null;
  company_id: string | null;
  company: Company | null;
  contact_id: string | null;
  contact: Contact | null;
  created_at: string;
}

const stageColors: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
  lead: "outline",
  qualified: "secondary",
  proposal: "secondary",
  negotiation: "default",
  won: "default",
  lost: "destructive",
};

const stageLabels: Record<string, string> = {
  lead: "Lead",
  qualified: "Qualified",
  proposal: "Proposal",
  negotiation: "Negotiation",
  won: "Won",
  lost: "Lost",
};

function formatCurrency(value: number, currency: string) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
}

export default function DealsListPage() {
  const router = useRouter();

  const { tableQuery } = useTable<Deal>({
    resource: "deals",
    sorters: {
      initial: [{ field: "created_at", order: "desc" }],
    },
    meta: {
      select: "*, company:companies(id, name), contact:contacts(id, first_name, last_name)",
    },
  });

  const columns: ColumnDef<Deal>[] = [
    {
      accessorKey: "title",
      header: "Deal",
      cell: ({ row }) => (
        <span className="font-medium">{row.getValue("title")}</span>
      ),
    },
    {
      accessorKey: "stage",
      header: "Stage",
      cell: ({ row }) => {
        const stage = row.getValue("stage") as string;
        return (
          <Badge variant={stageColors[stage] || "default"}>
            {stageLabels[stage] || stage}
          </Badge>
        );
      },
    },
    {
      accessorKey: "value",
      header: "Value",
      cell: ({ row }) => {
        const value = row.getValue("value") as number;
        const currency = row.original.currency;
        return formatCurrency(value, currency);
      },
    },
    {
      accessorKey: "probability",
      header: "Probability",
      cell: ({ row }) => `${row.getValue("probability")}%`,
    },
    {
      id: "company",
      header: "Company",
      cell: ({ row }) => row.original.company?.name || "-",
    },
    {
      id: "contact",
      header: "Contact",
      cell: ({ row }) => {
        const contact = row.original.contact;
        return contact
          ? `${contact.first_name} ${contact.last_name}`
          : "-";
      },
    },
    {
      accessorKey: "expected_close_date",
      header: "Expected Close",
      cell: ({ row }) => {
        const date = row.getValue("expected_close_date") as string;
        return date ? new Date(date).toLocaleDateString() : "-";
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
      <ListViewHeader
        resource="deals"
        headerButtons={
          <>
            <Button variant="outline" size="sm" asChild>
              <Link href="/deals/pipeline">
                <Kanban className="mr-2 h-4 w-4" />
                Pipeline View
              </Link>
            </Button>
            <CreateButton resource="deals" />
          </>
        }
      />
      <DataTable
        columns={columns}
        data={tableQuery.data?.data ?? []}
        isLoading={tableQuery.isLoading}
        onRowClick={(row) => router.push(`/deals/${row.id}`)}
      />
    </ListView>
  );
}
