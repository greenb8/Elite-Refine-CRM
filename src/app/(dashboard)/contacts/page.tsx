"use client";

import { useTable, useList } from "@refinedev/core";
import { useRouter } from "next/navigation";
import { ListView, ListViewHeader } from "@/components/refine-ui/views/list-view";
import { ShowButton } from "@/components/refine-ui/buttons/show";
import { EditButton } from "@/components/refine-ui/buttons/edit";
import { DeleteButton } from "@/components/refine-ui/buttons/delete";
import { DataTable } from "@/components/refine-ui/data-table/data-table";
import { ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

interface Company {
  id: string;
  name: string;
}

interface Contact {
  id: string;
  first_name: string;
  last_name: string;
  email: string | null;
  phone: string | null;
  job_title: string | null;
  company_id: string | null;
  company: Company | null;
  status: "active" | "inactive" | "lead";
  avatar_url: string | null;
  created_at: string;
}

const statusColors: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
  active: "default",
  inactive: "secondary",
  lead: "outline",
};

export default function ContactsListPage() {
  const router = useRouter();

  const { tableQuery } = useTable<Contact>({
    resource: "contacts",
    sorters: {
      initial: [{ field: "created_at", order: "desc" }],
    },
    meta: {
      select: "*, company:companies(id, name)",
    },
  });

  const columns: ColumnDef<Contact>[] = [
    {
      id: "name",
      header: "Name",
      cell: ({ row }) => {
        const initials = `${row.original.first_name[0]}${row.original.last_name[0]}`.toUpperCase();
        return (
          <div className="flex items-center gap-3">
            <Avatar className="h-8 w-8">
              {row.original.avatar_url && (
                <AvatarImage src={row.original.avatar_url} />
              )}
              <AvatarFallback>{initials}</AvatarFallback>
            </Avatar>
            <span className="font-medium">
              {row.original.first_name} {row.original.last_name}
            </span>
          </div>
        );
      },
    },
    {
      accessorKey: "email",
      header: "Email",
      cell: ({ row }) => row.getValue("email") || "-",
    },
    {
      accessorKey: "phone",
      header: "Phone",
      cell: ({ row }) => row.getValue("phone") || "-",
    },
    {
      accessorKey: "job_title",
      header: "Job Title",
      cell: ({ row }) => row.getValue("job_title") || "-",
    },
    {
      id: "company",
      header: "Company",
      cell: ({ row }) => row.original.company?.name || "-",
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => {
        const status = row.getValue("status") as string;
        return (
          <Badge variant={statusColors[status] || "default"}>
            {status.charAt(0).toUpperCase() + status.slice(1)}
          </Badge>
        );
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
      <ListViewHeader resource="contacts" />
      <DataTable
        columns={columns}
        data={tableQuery.data?.data ?? []}
        isLoading={tableQuery.isLoading}
        onRowClick={(row) => router.push(`/contacts/${row.id}`)}
      />
    </ListView>
  );
}
