"use client";

import { useTable } from "@refinedev/core";
import { useRouter } from "next/navigation";
import { ListView, ListViewHeader } from "@/components/refine-ui/views/list-view";
import { ShowButton } from "@/components/refine-ui/buttons/show";
import { EditButton } from "@/components/refine-ui/buttons/edit";
import { DeleteButton } from "@/components/refine-ui/buttons/delete";
import { DataTable } from "@/components/refine-ui/data-table/data-table";
import { ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";

interface Company {
  id: string;
  name: string;
  industry: string | null;
  size: string | null;
  email: string | null;
  phone: string | null;
  website: string | null;
  created_at: string;
}

export default function CompaniesListPage() {
  const router = useRouter();

  const { tableQuery } = useTable<Company>({
    resource: "companies",
    sorters: {
      initial: [{ field: "created_at", order: "desc" }],
    },
  });

  const columns: ColumnDef<Company>[] = [
    {
      accessorKey: "name",
      header: "Name",
      cell: ({ row }) => (
        <span className="font-medium">{row.getValue("name")}</span>
      ),
    },
    {
      accessorKey: "industry",
      header: "Industry",
      cell: ({ row }) => row.getValue("industry") || "-",
    },
    {
      accessorKey: "size",
      header: "Size",
      cell: ({ row }) => {
        const size = row.getValue("size") as string;
        return size ? <Badge variant="secondary">{size}</Badge> : "-";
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
      <ListViewHeader resource="companies" />
      <DataTable
        columns={columns}
        data={tableQuery.data?.data ?? []}
        isLoading={tableQuery.isLoading}
        onRowClick={(row) => router.push(`/companies/${row.id}`)}
      />
    </ListView>
  );
}
