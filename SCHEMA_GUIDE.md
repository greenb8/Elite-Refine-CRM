# Schema Modification Guide for Refine CRM

This guide explains how to add new modules to the CRM application. Use this as a reference when adding entities like Leads, Products, Invoices, etc.

## Architecture Overview

The CRM uses a three-layer approach for data:

1. **Prisma Schema** (`prisma/schema.prisma`) - Defines the database structure
2. **Supabase SQL** - Applies RLS policies, triggers, and realtime
3. **Frontend** - React components with Refine hooks

---

## Step 1: Update Prisma Schema

### Location: `prisma/schema.prisma`

### 1.1 Add Enums (if needed)

```prisma
enum LeadStatus {
  new
  contacted
  qualified
  unqualified
  converted
}

enum LeadSource {
  website
  referral
  linkedin
  cold_call
  trade_show
  advertisement
  other
}
```

### 1.2 Add the Model

```prisma
model Lead {
  id                  String      @id @default(uuid()) @db.Uuid

  // Basic fields
  first_name          String
  last_name           String
  email               String?
  phone               String?
  company_name        String?
  job_title           String?

  // Lead-specific fields
  status              LeadStatus  @default(new)
  source              LeadSource?
  score               Int         @default(0)

  // Optional: Rich text / notes
  description         String?

  // Ownership & audit
  owner_id            String?     @db.Uuid
  created_by          String?     @db.Uuid
  created_at          DateTime    @default(now()) @db.Timestamptz
  updated_at          DateTime    @updatedAt @db.Timestamptz

  // Optional: Conversion tracking
  converted_at        DateTime?   @db.Timestamptz
  converted_contact_id String?    @db.Uuid
  converted_deal_id   String?     @db.Uuid

  // Relations
  owner               Profile?    @relation("LeadOwner", fields: [owner_id], references: [id], onDelete: SetNull)
  creator             Profile?    @relation("LeadCreator", fields: [created_by], references: [id], onDelete: SetNull)
  activities          Activity[]

  // Indexes for common queries
  @@index([owner_id])
  @@index([status])
  @@index([email])
  @@index([created_at(sort: Desc)])
  @@map("leads")  // Table name in database
}
```

### 1.3 Update Related Models

Add reverse relations to `Profile` model:

```prisma
model Profile {
  // ... existing fields ...

  // Add new relations
  owned_leads       Lead[]     @relation("LeadOwner")
  created_leads     Lead[]     @relation("LeadCreator")
}
```

If leads can have activities, update the `Activity` model:

```prisma
model Activity {
  // ... existing fields ...

  lead_id     String?   @db.Uuid
  lead        Lead?     @relation(fields: [lead_id], references: [id], onDelete: Cascade)

  @@index([lead_id])
}
```

### 1.4 Push Schema to Database

```bash
npx prisma db push
```

Or create a migration:

```bash
npx prisma migrate dev --name add_leads_module
```

---

## Step 2: Apply Supabase SQL

### Use the Supabase MCP tool or SQL Editor

### 2.1 Enable RLS

```sql
ALTER TABLE leads ENABLE ROW LEVEL SECURITY;
```

### 2.2 Create RLS Policies

```sql
-- View all leads (authenticated users)
CREATE POLICY "Authenticated users can view leads"
ON leads FOR SELECT
TO authenticated
USING (true);

-- Create leads
CREATE POLICY "Authenticated users can create leads"
ON leads FOR INSERT
TO authenticated
WITH CHECK (true);

-- Update leads
CREATE POLICY "Authenticated users can update leads"
ON leads FOR UPDATE
TO authenticated
USING (true)
WITH CHECK (true);

-- Delete leads
CREATE POLICY "Authenticated users can delete leads"
ON leads FOR DELETE
TO authenticated
USING (true);
```

### 2.3 Add Timestamp Trigger

```sql
DROP TRIGGER IF EXISTS update_leads_updated_at ON leads;
CREATE TRIGGER update_leads_updated_at
  BEFORE UPDATE ON leads
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
```

### 2.4 Enable Realtime (optional)

```sql
ALTER PUBLICATION supabase_realtime ADD TABLE leads;
```

---

## Step 3: Create Frontend Module

### Directory Structure

```
src/app/(dashboard)/leads/
├── page.tsx                 # List view
├── create/
│   └── page.tsx            # Create form
└── [id]/
    ├── page.tsx            # Show/detail view
    └── edit/
        └── page.tsx        # Edit form
```

### 3.1 Register Resource in Refine Provider

**File:** `src/providers/refine-provider.tsx`

```tsx
import { Target } from "lucide-react";  // or appropriate icon

// In the resources array:
{
  name: "leads",
  list: "/leads",
  show: "/leads/:id",
  create: "/leads/create",
  edit: "/leads/:id/edit",
  meta: {
    label: "Leads",
    icon: <Target className="h-4 w-4" />,
    canDelete: true,
  },
},
```

### 3.2 List Page (`leads/page.tsx`)

```tsx
"use client";

import { useTable } from "@refinedev/core";
import { useRouter } from "next/navigation";
import { ListView } from "@/components/refine-ui/views/list-view";
import { CreateButton } from "@/components/refine-ui/buttons/create";
import { ShowButton } from "@/components/refine-ui/buttons/show";
import { EditButton } from "@/components/refine-ui/buttons/edit";
import { DeleteButton } from "@/components/refine-ui/buttons/delete";
import { DataTable } from "@/components/refine-ui/data-table/data-table";
import { ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";

interface Lead {
  id: string;
  first_name: string;
  last_name: string;
  email: string | null;
  company_name: string | null;
  status: "new" | "contacted" | "qualified" | "unqualified" | "converted";
  score: number;
  created_at: string;
}

const statusColors: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
  new: "outline",
  contacted: "secondary",
  qualified: "default",
  unqualified: "destructive",
  converted: "default",
};

export default function LeadsListPage() {
  const router = useRouter();

  const { tableQuery } = useTable<Lead>({
    resource: "leads",
    sorters: {
      initial: [{ field: "created_at", order: "desc" }],
    },
  });

  const columns: ColumnDef<Lead>[] = [
    {
      id: "name",
      header: "Name",
      cell: ({ row }) => (
        <span className="font-medium">
          {row.original.first_name} {row.original.last_name}
        </span>
      ),
    },
    {
      accessorKey: "email",
      header: "Email",
      cell: ({ row }) => row.getValue("email") || "-",
    },
    {
      accessorKey: "company_name",
      header: "Company",
      cell: ({ row }) => row.getValue("company_name") || "-",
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
      accessorKey: "score",
      header: "Score",
      cell: ({ row }) => row.getValue("score"),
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
    <ListView title="Leads" headerButtons={<CreateButton />}>
      <DataTable
        columns={columns}
        data={tableQuery.data?.data ?? []}
        isLoading={tableQuery.isLoading}
        onRowClick={(row) => router.push(`/leads/${row.id}`)}
      />
    </ListView>
  );
}
```

### 3.3 Create Page (`leads/create/page.tsx`)

```tsx
"use client";

import { useForm } from "@refinedev/react-hook-form";
import { CreateView } from "@/components/refine-ui/views/create-view";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const LEAD_STATUSES = [
  { value: "new", label: "New" },
  { value: "contacted", label: "Contacted" },
  { value: "qualified", label: "Qualified" },
  { value: "unqualified", label: "Unqualified" },
];

const LEAD_SOURCES = [
  "website", "referral", "linkedin", "cold_call", "trade_show", "advertisement", "other"
];

export default function LeadCreatePage() {
  const {
    refineCore: { onFinish, formLoading },
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm({
    refineCoreProps: {
      resource: "leads",
      action: "create",
    },
  });

  return (
    <CreateView title="Create Lead" isLoading={formLoading}>
      <form onSubmit={handleSubmit(onFinish)} className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Lead Information</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-6 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="first_name">First Name *</Label>
                <Input
                  id="first_name"
                  {...register("first_name", { required: "First name is required" })}
                />
                {errors.first_name && (
                  <p className="text-sm text-destructive">
                    {errors.first_name.message as string}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="last_name">Last Name *</Label>
                <Input
                  id="last_name"
                  {...register("last_name", { required: "Last name is required" })}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" {...register("email")} />
              </div>

              <div className="space-y-2">
                <Label htmlFor="phone">Phone</Label>
                <Input id="phone" {...register("phone")} />
              </div>

              <div className="space-y-2">
                <Label htmlFor="company_name">Company</Label>
                <Input id="company_name" {...register("company_name")} />
              </div>

              <div className="space-y-2">
                <Label htmlFor="status">Status</Label>
                <Select defaultValue="new" onValueChange={(v) => setValue("status", v)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    {LEAD_STATUSES.map((s) => (
                      <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="source">Source</Label>
                <Select onValueChange={(v) => setValue("source", v)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select source" />
                  </SelectTrigger>
                  <SelectContent>
                    {LEAD_SOURCES.map((s) => (
                      <SelectItem key={s} value={s}>
                        {s.charAt(0).toUpperCase() + s.slice(1).replace("_", " ")}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="description">Description</Label>
                <Textarea id="description" {...register("description")} rows={3} />
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-end">
          <Button type="submit" disabled={formLoading}>
            {formLoading ? "Creating..." : "Create Lead"}
          </Button>
        </div>
      </form>
    </CreateView>
  );
}
```

### 3.4 Show Page (`leads/[id]/page.tsx`)

Use `useShow` hook from `@refinedev/core` with `ShowView` and `ShowViewHeader` components.

### 3.5 Edit Page (`leads/[id]/edit/page.tsx`)

Similar to create page but use `action: "edit"` and `EditView`/`EditViewHeader` components.

---

## Step 4: Update Dashboard (Optional)

Add a stats card for leads in `src/app/(dashboard)/page.tsx`:

```tsx
const { data: leadsData, isLoading: leadsLoading } = useList({
  resource: "leads",
  pagination: { current: 1, pageSize: 1 },
  filters: [{ field: "status", operator: "ne", value: "converted" }],
  meta: { select: "id" },
});

// Add to stats array
{
  title: "Active Leads",
  value: leadsData?.total ?? 0,
  icon: Target,
  description: "Leads in pipeline",
  loading: leadsLoading,
},
```

---

## Quick Reference: Refine Hooks

| Hook | Purpose |
|------|---------|
| `useTable` | List with pagination, sorting, filtering |
| `useList` | Simple data fetching |
| `useShow` | Fetch single record by ID |
| `useForm` | Form handling with create/edit |
| `useCreate` | Programmatic create |
| `useUpdate` | Programmatic update |
| `useDelete` | Programmatic delete |

---

## Quick Reference: TypeScript Interface Pattern

```typescript
interface Lead {
  id: string;
  first_name: string;
  last_name: string;
  email: string | null;        // nullable fields
  status: "new" | "contacted" | "qualified" | "unqualified" | "converted";  // enum
  score: number;
  created_at: string;          // ISO date string
  updated_at: string;

  // Relations (when using meta.select with joins)
  owner?: {
    id: string;
    full_name: string;
  };
}
```

---

## Checklist for New Module

- [ ] Add enums to Prisma schema (if needed)
- [ ] Add model to Prisma schema with proper relations
- [ ] Update related models with reverse relations
- [ ] Run `npx prisma db push`
- [ ] Apply RLS policies via Supabase MCP/SQL
- [ ] Add timestamp trigger
- [ ] Enable realtime (optional)
- [ ] Register resource in `refine-provider.tsx`
- [ ] Create list page
- [ ] Create create page
- [ ] Create show page
- [ ] Create edit page
- [ ] Update dashboard stats (optional)
- [ ] Test CRUD operations
