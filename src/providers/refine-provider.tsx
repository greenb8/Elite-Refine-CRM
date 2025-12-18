"use client";

import { Refine } from "@refinedev/core";
import routerProvider from "@refinedev/nextjs-router";
import { dataProvider, liveProvider } from "@refinedev/supabase";
import { createClient } from "@/utils/supabase/client";
import { authProvider } from "./auth-provider";
import {
  LayoutDashboard,
  Building2,
  Users,
  Target,
  Handshake,
  CheckSquare,
  Calendar,
} from "lucide-react";

const supabaseClient = createClient();

export function RefineProvider({ children }: { children: React.ReactNode }) {
  return (
    <Refine
      dataProvider={dataProvider(supabaseClient)}
      liveProvider={liveProvider(supabaseClient)}
      authProvider={authProvider}
      routerProvider={routerProvider}
      resources={[
        {
          name: "dashboard",
          list: "/",
          meta: {
            label: "Dashboard",
            icon: <LayoutDashboard className="h-4 w-4" />,
          },
        },
        {
          name: "companies",
          list: "/companies",
          show: "/companies/:id",
          create: "/companies/create",
          edit: "/companies/:id/edit",
          meta: {
            label: "Companies",
            icon: <Building2 className="h-4 w-4" />,
            canDelete: true,
          },
        },
        {
          name: "contacts",
          list: "/contacts",
          show: "/contacts/:id",
          create: "/contacts/create",
          edit: "/contacts/:id/edit",
          meta: {
            label: "Contacts",
            icon: <Users className="h-4 w-4" />,
            canDelete: true,
          },
        },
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
        {
          name: "deals",
          list: "/deals",
          show: "/deals/:id",
          create: "/deals/create",
          edit: "/deals/:id/edit",
          meta: {
            label: "Deals",
            icon: <Handshake className="h-4 w-4" />,
            canDelete: true,
          },
        },
        {
          name: "tasks",
          list: "/tasks",
          show: "/tasks/:id",
          create: "/tasks/create",
          edit: "/tasks/:id/edit",
          meta: {
            label: "Tasks",
            icon: <CheckSquare className="h-4 w-4" />,
            canDelete: true,
          },
        },
        {
          name: "calendar",
          list: "/calendar",
          meta: {
            label: "Calendar",
            icon: <Calendar className="h-4 w-4" />,
          },
        },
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
