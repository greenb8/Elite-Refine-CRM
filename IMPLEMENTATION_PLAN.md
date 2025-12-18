# Refine CRM Implementation Plan

## Overview

Full CRM suite using **Refine + Next.js + shadcn/ui + Supabase + Prisma** with email/password authentication.

| Component | Technology |
|-----------|------------|
| Framework | Next.js 15 (App Router) |
| Meta-framework | Refine |
| UI | Pure shadcn/ui + Tailwind CSS |
| Backend | Supabase (auth, real-time) |
| ORM | Prisma (schema management) |
| Database | PostgreSQL (Supabase) |

---

## CRM Features

- **Dashboard**: KPIs, pipeline charts, recent activities, upcoming tasks
- **Companies**: Organization management with industry, size, address
- **Contacts**: People linked to companies with status tracking
- **Deals/Pipeline**: Kanban board with stages (Lead → Qualified → Proposal → Negotiation → Won/Lost)
- **Tasks**: Priority/status management linked to deals/contacts
- **Calendar**: Task due dates visualization

---

## Phase 1: Project Setup

### 1.1 Initialize Next.js Project with Refine

```bash
npm create refine-app@latest . -- -o refine-nextjs-shadcn
```

Or manual setup:

```bash
npx create-next-app@latest . --typescript --tailwind --eslint --app --src-dir
```

### 1.2 Install Core Dependencies

```bash
# Refine Core
npm install @refinedev/core @refinedev/nextjs-router @refinedev/react-hook-form

# Supabase
npm install @refinedev/supabase @supabase/supabase-js @supabase/ssr

# Prisma
npm install prisma @prisma/client --save-dev
npm install @prisma/adapter-pg pg

# Utilities
npm install @tanstack/react-table date-fns zod @hookform/resolvers
npm install recharts lucide-react
npm install class-variance-authority clsx tailwind-merge
```

### 1.3 Install shadcn Components

```bash
# Initialize shadcn
npx shadcn@latest init

# Core Components
npx shadcn@latest add button card input label textarea select checkbox form

# Layout & Navigation
npx shadcn@latest add sidebar sheet separator breadcrumb tabs dropdown-menu

# Data Display
npx shadcn@latest add table badge avatar skeleton progress

# Feedback
npx shadcn@latest add dialog alert-dialog toast sonner alert

# Date/Time
npx shadcn@latest add calendar popover

# Utilities
npx shadcn@latest add command scroll-area tooltip collapsible
```

### 1.4 Install Refine Registry Components

```bash
npx shadcn@latest add https://ui.refine.dev/r/themed-layout.json
npx shadcn@latest add https://ui.refine.dev/r/views.json
npx shadcn@latest add https://ui.refine.dev/r/buttons.json
npx shadcn@latest add https://ui.refine.dev/r/data-table.json
npx shadcn@latest add https://ui.refine.dev/r/sign-in-form.json
npx shadcn@latest add https://ui.refine.dev/r/sign-up-form.json
npx shadcn@latest add https://ui.refine.dev/r/forgot-password-form.json
```

### 1.5 Environment Variables

Your `.env.local` is already configured with:

```env
# Supabase (Client-side)
NEXT_PUBLIC_SUPABASE_URL="https://usctloffjqwtgrixtmvj.supabase.co"
NEXT_PUBLIC_SUPABASE_ANON_KEY="eyJhbGci..."

# Prisma (Pooled connection for queries)
DATABASE_URL="postgres://postgres.usctloffjqwtgrixtmvj:nbuESMMbyfugB5Gc@aws-1-us-east-1.pooler.supabase.com:6543/postgres?sslmode=require&pgbouncer=true"

# Prisma (Direct connection for migrations)
DIRECT_URL="postgres://postgres.usctloffjqwtgrixtmvj:nbuESMMbyfugB5Gc@aws-1-us-east-1.pooler.supabase.com:5432/postgres?sslmode=require"

# Supabase (Server-side)
SUPABASE_SERVICE_ROLE_KEY="eyJhbGci..."
```

---

## Phase 2: Prisma Schema Setup

### 2.1 Initialize Prisma

```bash
npx prisma init --datasource-provider postgresql
```

### 2.2 Configure `prisma/schema.prisma`

```prisma
generator client {
  provider        = "prisma-client-js"
  previewFeatures = ["driverAdapters"]
}

datasource db {
  provider  = "postgresql"
  url       = env("DATABASE_URL")
  directUrl = env("DIRECT_URL")
}

// ============================================
// ENUMS
// ============================================

enum UserRole {
  user
  admin
  manager
}

enum ContactStatus {
  active
  inactive
  lead
}

enum DealStage {
  lead
  qualified
  proposal
  negotiation
  won
  lost
}

enum TaskPriority {
  low
  medium
  high
  urgent
}

enum TaskStatus {
  todo
  in_progress
  completed
  cancelled
}

enum ActivityType {
  note
  call
  email
  meeting
  task_created
  task_completed
  deal_stage_change
  contact_created
  company_created
}

// ============================================
// MODELS
// ============================================

model Profile {
  id         String    @id @db.Uuid
  email      String
  full_name  String?
  avatar_url String?
  role       UserRole  @default(user)
  phone      String?
  timezone   String    @default("UTC")
  created_at DateTime  @default(now()) @db.Timestamptz
  updated_at DateTime  @updatedAt @db.Timestamptz

  // Relations
  owned_companies   Company[]  @relation("CompanyOwner")
  created_companies Company[]  @relation("CompanyCreator")
  owned_contacts    Contact[]  @relation("ContactOwner")
  created_contacts  Contact[]  @relation("ContactCreator")
  owned_deals       Deal[]     @relation("DealOwner")
  created_deals     Deal[]     @relation("DealCreator")
  owned_tasks       Task[]     @relation("TaskOwner")
  assigned_tasks    Task[]     @relation("TaskAssignee")
  created_tasks     Task[]     @relation("TaskCreator")
  activities        Activity[]

  @@map("profiles")
}

model Company {
  id                  String   @id @default(uuid()) @db.Uuid
  name                String
  industry            String?
  size                String?
  website             String?
  phone               String?
  email               String?
  address_street      String?
  address_city        String?
  address_state       String?
  address_postal_code String?
  address_country     String?
  description         String?
  logo_url            String?
  owner_id            String?  @db.Uuid
  created_by          String?  @db.Uuid
  created_at          DateTime @default(now()) @db.Timestamptz
  updated_at          DateTime @updatedAt @db.Timestamptz

  // Relations
  owner      Profile?   @relation("CompanyOwner", fields: [owner_id], references: [id], onDelete: SetNull)
  creator    Profile?   @relation("CompanyCreator", fields: [created_by], references: [id], onDelete: SetNull)
  contacts   Contact[]
  deals      Deal[]
  tasks      Task[]
  activities Activity[]

  @@index([owner_id])
  @@index([name])
  @@map("companies")
}

model Contact {
  id                  String        @id @default(uuid()) @db.Uuid
  first_name          String
  last_name           String
  email               String?
  phone               String?
  mobile              String?
  job_title           String?
  department          String?
  company_id          String?       @db.Uuid
  avatar_url          String?
  linkedin_url        String?
  twitter_url         String?
  address_street      String?
  address_city        String?
  address_state       String?
  address_postal_code String?
  address_country     String?
  notes               String?
  status              ContactStatus @default(active)
  lead_source         String?
  owner_id            String?       @db.Uuid
  created_by          String?       @db.Uuid
  created_at          DateTime      @default(now()) @db.Timestamptz
  updated_at          DateTime      @updatedAt @db.Timestamptz

  // Relations
  company    Company?   @relation(fields: [company_id], references: [id], onDelete: SetNull)
  owner      Profile?   @relation("ContactOwner", fields: [owner_id], references: [id], onDelete: SetNull)
  creator    Profile?   @relation("ContactCreator", fields: [created_by], references: [id], onDelete: SetNull)
  deals      Deal[]
  tasks      Task[]
  activities Activity[]

  @@index([company_id])
  @@index([owner_id])
  @@index([email])
  @@index([last_name, first_name])
  @@map("contacts")
}

model Deal {
  id                  String    @id @default(uuid()) @db.Uuid
  title               String
  description         String?
  stage               DealStage @default(lead)
  value               Decimal   @default(0) @db.Decimal(15, 2)
  currency            String    @default("USD")
  probability         Int       @default(0)
  expected_close_date DateTime? @db.Date
  actual_close_date   DateTime? @db.Date
  company_id          String?   @db.Uuid
  contact_id          String?   @db.Uuid
  owner_id            String?   @db.Uuid
  created_by          String?   @db.Uuid
  lost_reason         String?
  notes               String?
  stage_updated_at    DateTime  @default(now()) @db.Timestamptz
  created_at          DateTime  @default(now()) @db.Timestamptz
  updated_at          DateTime  @updatedAt @db.Timestamptz

  // Relations
  company    Company?   @relation(fields: [company_id], references: [id], onDelete: SetNull)
  contact    Contact?   @relation(fields: [contact_id], references: [id], onDelete: SetNull)
  owner      Profile?   @relation("DealOwner", fields: [owner_id], references: [id], onDelete: SetNull)
  creator    Profile?   @relation("DealCreator", fields: [created_by], references: [id], onDelete: SetNull)
  tasks      Task[]
  activities Activity[]

  @@index([stage])
  @@index([company_id])
  @@index([contact_id])
  @@index([owner_id])
  @@index([expected_close_date])
  @@map("deals")
}

model Task {
  id           String       @id @default(uuid()) @db.Uuid
  title        String
  description  String?
  priority     TaskPriority @default(medium)
  status       TaskStatus   @default(todo)
  due_date     DateTime?    @db.Timestamptz
  due_time     DateTime?    @db.Time
  reminder_at  DateTime?    @db.Timestamptz
  completed_at DateTime?    @db.Timestamptz
  deal_id      String?      @db.Uuid
  contact_id   String?      @db.Uuid
  company_id   String?      @db.Uuid
  assignee_id  String?      @db.Uuid
  owner_id     String?      @db.Uuid
  created_by   String?      @db.Uuid
  created_at   DateTime     @default(now()) @db.Timestamptz
  updated_at   DateTime     @updatedAt @db.Timestamptz

  // Relations
  deal       Deal?      @relation(fields: [deal_id], references: [id], onDelete: SetNull)
  contact    Contact?   @relation(fields: [contact_id], references: [id], onDelete: SetNull)
  company    Company?   @relation(fields: [company_id], references: [id], onDelete: SetNull)
  assignee   Profile?   @relation("TaskAssignee", fields: [assignee_id], references: [id], onDelete: SetNull)
  owner      Profile?   @relation("TaskOwner", fields: [owner_id], references: [id], onDelete: SetNull)
  creator    Profile?   @relation("TaskCreator", fields: [created_by], references: [id], onDelete: SetNull)
  activities Activity[]

  @@index([assignee_id])
  @@index([deal_id])
  @@index([contact_id])
  @@index([due_date])
  @@index([status])
  @@map("tasks")
}

model Activity {
  id          String       @id @default(uuid()) @db.Uuid
  type        ActivityType
  title       String
  description String?
  metadata    Json         @default("{}")
  deal_id     String?      @db.Uuid
  contact_id  String?      @db.Uuid
  company_id  String?      @db.Uuid
  task_id     String?      @db.Uuid
  user_id     String?      @db.Uuid
  created_at  DateTime     @default(now()) @db.Timestamptz

  // Relations
  deal    Deal?    @relation(fields: [deal_id], references: [id], onDelete: Cascade)
  contact Contact? @relation(fields: [contact_id], references: [id], onDelete: Cascade)
  company Company? @relation(fields: [company_id], references: [id], onDelete: Cascade)
  task    Task?    @relation(fields: [task_id], references: [id], onDelete: Cascade)
  user    Profile? @relation(fields: [user_id], references: [id], onDelete: SetNull)

  @@index([deal_id])
  @@index([contact_id])
  @@index([company_id])
  @@index([user_id])
  @@index([created_at(sort: Desc)])
  @@map("activities")
}
```

### 2.3 Run Migrations

```bash
# Generate and apply migrations
npx prisma migrate dev --name init

# Generate Prisma Client
npx prisma generate
```

### 2.4 Supabase Additional SQL

Run in Supabase SQL Editor for features Prisma doesn't support:

```sql
-- Enable RLS on all tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE deals ENABLE ROW LEVEL SECURITY;
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE activities ENABLE ROW LEVEL SECURITY;

-- RLS Policies (authenticated users can CRUD)
CREATE POLICY "Authenticated access" ON profiles FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Authenticated access" ON companies FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Authenticated access" ON contacts FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Authenticated access" ON deals FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Authenticated access" ON tasks FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Authenticated access" ON activities FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.profiles (id, email, full_name)
    VALUES (NEW.id, NEW.email, NEW.raw_user_meta_data->>'full_name');
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Enable Realtime
ALTER PUBLICATION supabase_realtime ADD TABLE profiles;
ALTER PUBLICATION supabase_realtime ADD TABLE companies;
ALTER PUBLICATION supabase_realtime ADD TABLE contacts;
ALTER PUBLICATION supabase_realtime ADD TABLE deals;
ALTER PUBLICATION supabase_realtime ADD TABLE tasks;
ALTER PUBLICATION supabase_realtime ADD TABLE activities;
```

---

## Phase 3: Project Structure

```
src/
├── app/
│   ├── (auth)/
│   │   ├── login/
│   │   │   └── page.tsx
│   │   ├── register/
│   │   │   └── page.tsx
│   │   └── forgot-password/
│   │       └── page.tsx
│   ├── (dashboard)/
│   │   ├── layout.tsx              # ThemedLayout wrapper
│   │   ├── page.tsx                # Dashboard
│   │   ├── companies/
│   │   │   ├── page.tsx            # List
│   │   │   ├── create/page.tsx
│   │   │   ├── [id]/page.tsx       # Show
│   │   │   └── [id]/edit/page.tsx
│   │   ├── contacts/
│   │   │   ├── page.tsx
│   │   │   ├── create/page.tsx
│   │   │   ├── [id]/page.tsx
│   │   │   └── [id]/edit/page.tsx
│   │   ├── deals/
│   │   │   ├── page.tsx
│   │   │   ├── pipeline/page.tsx   # Kanban view
│   │   │   ├── create/page.tsx
│   │   │   ├── [id]/page.tsx
│   │   │   └── [id]/edit/page.tsx
│   │   ├── tasks/
│   │   │   ├── page.tsx
│   │   │   ├── create/page.tsx
│   │   │   ├── [id]/page.tsx
│   │   │   └── [id]/edit/page.tsx
│   │   └── calendar/
│   │       └── page.tsx
│   ├── api/
│   │   └── [...path]/route.ts      # Optional API routes
│   ├── layout.tsx                  # Root layout with Refine
│   └── globals.css
├── components/
│   ├── ui/                         # shadcn base components
│   ├── refine/                     # Refine-specific components
│   │   ├── layout/
│   │   ├── views/
│   │   ├── buttons/
│   │   ├── data-table/
│   │   └── forms/
│   ├── dashboard/                  # Dashboard widgets
│   ├── contacts/
│   ├── companies/
│   ├── deals/
│   ├── tasks/
│   └── calendar/
├── lib/
│   ├── prisma.ts                   # Prisma client singleton
│   ├── supabase/
│   │   ├── client.ts               # Browser client
│   │   ├── server.ts               # Server client
│   │   └── middleware.ts           # Auth middleware
│   └── utils.ts                    # cn() utility
├── providers/
│   ├── auth-provider.ts            # Supabase auth
│   ├── refine-provider.tsx         # Client wrapper
│   └── theme-provider.tsx          # Dark/light theme
├── types/
│   └── index.ts                    # TypeScript interfaces
└── middleware.ts                   # Next.js auth middleware
```

---

## Phase 4: Implementation Steps

### Step 1: Core Setup
- [ ] Initialize Next.js project
- [ ] Install all dependencies
- [ ] Initialize shadcn and install components
- [ ] Set up Prisma schema and run migrations
- [ ] Create Prisma client singleton (`src/lib/prisma.ts`)
- [ ] Create Supabase clients (browser + server)
- [ ] Create auth provider (`src/providers/auth-provider.ts`)
- [ ] Create theme provider (`src/providers/theme-provider.tsx`)
- [ ] Configure root layout with Refine

### Step 2: Database Setup
- [ ] Run Prisma migrations
- [ ] Run additional Supabase SQL (RLS, triggers, realtime)
- [ ] Test database connections

### Step 3: Authentication
- [ ] Login page with shadcn form
- [ ] Register page
- [ ] Forgot password page
- [ ] Middleware for protected routes

### Step 4: Layout
- [ ] ThemedLayout with sidebar
- [ ] Header with user menu and theme toggle
- [ ] Sidebar navigation
- [ ] Breadcrumb component

### Step 5: Dashboard
- [ ] Stats cards (totals)
- [ ] Pipeline overview chart (Recharts)
- [ ] Recent activities widget
- [ ] Upcoming tasks widget

### Step 6: Companies Module
- [ ] Companies list with DataTable
- [ ] Company create/edit forms
- [ ] Company show page

### Step 7: Contacts Module
- [ ] Contacts list with DataTable + filters
- [ ] Contact create/edit forms with company selector
- [ ] Contact show page

### Step 8: Deals Module
- [ ] Deals list with DataTable
- [ ] Pipeline board view (Kanban)
- [ ] Deal create/edit forms
- [ ] Deal show page

### Step 9: Tasks Module
- [ ] Tasks list with filters
- [ ] Task create/edit forms
- [ ] Task completion toggle

### Step 10: Calendar
- [ ] Calendar view component
- [ ] Display tasks with due dates
- [ ] Event click to show/edit

### Step 11: Polish
- [ ] Enable liveProvider for real-time
- [ ] Activity logging
- [ ] Loading states and skeletons
- [ ] Responsive design
- [ ] Dark/light mode testing

---

## Key Files Reference

### `src/lib/prisma.ts`

```typescript
import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma = globalForPrisma.prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
```

### `src/lib/supabase/client.ts`

```typescript
import { createBrowserClient } from "@supabase/ssr";

export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}
```

### `src/lib/supabase/server.ts`

```typescript
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          } catch {}
        },
      },
    }
  );
}
```

### `src/providers/auth-provider.ts`

```typescript
import { AuthProvider } from "@refinedev/core";
import { createClient } from "@/lib/supabase/client";

export const authProvider: AuthProvider = {
  login: async ({ email, password }) => {
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) return { success: false, error: { name: "LoginError", message: error.message } };
    return { success: true, redirectTo: "/" };
  },

  register: async ({ email, password, fullName }) => {
    const supabase = createClient();
    const { error } = await supabase.auth.signUp({
      email, password,
      options: { data: { full_name: fullName } },
    });
    if (error) return { success: false, error: { name: "RegisterError", message: error.message } };
    return { success: true, redirectTo: "/login" };
  },

  logout: async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    return { success: true, redirectTo: "/login" };
  },

  forgotPassword: async ({ email }) => {
    const supabase = createClient();
    const { error } = await supabase.auth.resetPasswordForEmail(email);
    if (error) return { success: false, error: { name: "ForgotPasswordError", message: error.message } };
    return { success: true };
  },

  check: async () => {
    const supabase = createClient();
    const { data } = await supabase.auth.getSession();
    if (data?.session) return { authenticated: true };
    return { authenticated: false, redirectTo: "/login" };
  },

  getIdentity: async () => {
    const supabase = createClient();
    const { data } = await supabase.auth.getUser();
    if (data?.user) {
      const { data: profile } = await supabase
        .from("profiles").select("*").eq("id", data.user.id).single();
      return {
        id: data.user.id,
        email: data.user.email,
        name: profile?.full_name || data.user.email,
        avatar: profile?.avatar_url,
      };
    }
    return null;
  },

  onError: async (error) => {
    if (error?.status === 401 || error?.status === 403) {
      return { logout: true, redirectTo: "/login" };
    }
    return { error };
  },
};
```

### `src/app/layout.tsx`

```typescript
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { RefineProvider } from "@/providers/refine-provider";
import { ThemeProvider } from "@/providers/theme-provider";
import { Toaster } from "@/components/ui/sonner";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Refine CRM",
  description: "Customer Relationship Management",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.className}>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <RefineProvider>{children}</RefineProvider>
          <Toaster richColors position="top-right" />
        </ThemeProvider>
      </body>
    </html>
  );
}
```

### `src/providers/refine-provider.tsx`

```typescript
"use client";

import { Refine } from "@refinedev/core";
import routerProvider from "@refinedev/nextjs-router";
import { dataProvider, liveProvider } from "@refinedev/supabase";
import { createClient } from "@/lib/supabase/client";
import { authProvider } from "./auth-provider";

const supabaseClient = createClient();

export function RefineProvider({ children }: { children: React.ReactNode }) {
  return (
    <Refine
      dataProvider={dataProvider(supabaseClient)}
      liveProvider={liveProvider(supabaseClient)}
      authProvider={authProvider}
      routerProvider={routerProvider}
      resources={[
        { name: "dashboard", list: "/", meta: { label: "Dashboard", icon: "LayoutDashboard" } },
        {
          name: "companies",
          list: "/companies",
          show: "/companies/:id",
          create: "/companies/create",
          edit: "/companies/:id/edit",
          meta: { label: "Companies", icon: "Building2", canDelete: true },
        },
        {
          name: "contacts",
          list: "/contacts",
          show: "/contacts/:id",
          create: "/contacts/create",
          edit: "/contacts/:id/edit",
          meta: { label: "Contacts", icon: "Users", canDelete: true },
        },
        {
          name: "deals",
          list: "/deals",
          show: "/deals/:id",
          create: "/deals/create",
          edit: "/deals/:id/edit",
          meta: { label: "Deals", icon: "Handshake", canDelete: true },
        },
        {
          name: "tasks",
          list: "/tasks",
          show: "/tasks/:id",
          create: "/tasks/create",
          edit: "/tasks/:id/edit",
          meta: { label: "Tasks", icon: "CheckSquare", canDelete: true },
        },
        { name: "calendar", list: "/calendar", meta: { label: "Calendar", icon: "Calendar" } },
      ]}
      options={{
        syncWithLocation: true,
        warnWhenUnsavedChanges: true,
        liveMode: "auto",
      }}
    >
      {children}
    </Refine>
  );
}
```

### `src/middleware.ts`

```typescript
import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function middleware(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          supabaseResponse = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  const { data: { user } } = await supabase.auth.getUser();

  // Protect dashboard routes
  if (!user && !request.nextUrl.pathname.startsWith("/login") &&
      !request.nextUrl.pathname.startsWith("/register") &&
      !request.nextUrl.pathname.startsWith("/forgot-password")) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    return NextResponse.redirect(url);
  }

  // Redirect authenticated users away from auth pages
  if (user && (request.nextUrl.pathname.startsWith("/login") ||
      request.nextUrl.pathname.startsWith("/register"))) {
    const url = request.nextUrl.clone();
    url.pathname = "/";
    return NextResponse.redirect(url);
  }

  return supabaseResponse;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|api).*)"],
};
```

---

## Notes

- **Prisma** manages schema migrations and provides type-safe database access
- **Supabase** handles authentication, real-time subscriptions, and RLS policies
- Use Supabase MCP server (already configured) for database operations during development
- All list views use server-side pagination via Refine hooks
- Real-time enabled via `liveProvider={liveProvider(supabaseClient)}`
- Theme support via CSS variables in `globals.css`
- Mark all client components with `"use client"` directive
