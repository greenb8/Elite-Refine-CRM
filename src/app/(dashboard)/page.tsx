"use client";

import { useList } from "@refinedev/core";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Building2,
  Users,
  Handshake,
  CheckSquare,
  TrendingUp,
  DollarSign,
} from "lucide-react";

export default function DashboardPage() {
  const { query: companiesQuery } = useList({
    resource: "companies",
    pagination: { pageSize: 1 },
    meta: { select: "id" },
  });

  const { query: contactsQuery } = useList({
    resource: "contacts",
    pagination: { pageSize: 1 },
    meta: { select: "id" },
  });

  const { query: dealsQuery } = useList({
    resource: "deals",
    pagination: { pageSize: 1 },
    meta: { select: "id, value, stage" },
  });

  const { query: tasksQuery } = useList({
    resource: "tasks",
    pagination: { pageSize: 1 },
    filters: [{ field: "status", operator: "ne", value: "completed" }],
    meta: { select: "id" },
  });

  const companiesData = companiesQuery.data;
  const contactsData = contactsQuery.data;
  const dealsData = dealsQuery.data;
  const tasksData = tasksQuery.data;

  const stats = [
    {
      title: "Total Companies",
      value: companiesData?.total ?? 0,
      icon: Building2,
      description: "Active companies in CRM",
      loading: companiesQuery.isLoading,
    },
    {
      title: "Total Contacts",
      value: contactsData?.total ?? 0,
      icon: Users,
      description: "People in your network",
      loading: contactsQuery.isLoading,
    },
    {
      title: "Active Deals",
      value: dealsData?.total ?? 0,
      icon: Handshake,
      description: "Deals in pipeline",
      loading: dealsQuery.isLoading,
    },
    {
      title: "Open Tasks",
      value: tasksData?.total ?? 0,
      icon: CheckSquare,
      description: "Tasks pending completion",
      loading: tasksQuery.isLoading,
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground">
          Welcome back! Here&apos;s an overview of your CRM.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.title}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
              <stat.icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              {stat.loading ? (
                <Skeleton className="h-8 w-20" />
              ) : (
                <div className="text-2xl font-bold">{stat.value}</div>
              )}
              <p className="text-xs text-muted-foreground">{stat.description}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              Pipeline Overview
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Lead</span>
                <span className="text-sm text-muted-foreground">
                  {(dealsData?.data as Array<{ stage: string }>)?.filter((d) => d.stage === "lead").length ?? 0} deals
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Qualified</span>
                <span className="text-sm text-muted-foreground">
                  {(dealsData?.data as Array<{ stage: string }>)?.filter((d) => d.stage === "qualified").length ?? 0} deals
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Proposal</span>
                <span className="text-sm text-muted-foreground">
                  {(dealsData?.data as Array<{ stage: string }>)?.filter((d) => d.stage === "proposal").length ?? 0} deals
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Negotiation</span>
                <span className="text-sm text-muted-foreground">
                  {(dealsData?.data as Array<{ stage: string }>)?.filter((d) => d.stage === "negotiation").length ?? 0} deals
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <DollarSign className="h-5 w-5" />
              Deal Value
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="text-center">
                <div className="text-3xl font-bold">
                  ${(dealsData?.data as Array<{ value: number; stage: string }>)?.reduce(
                    (sum, deal) =>
                      deal.stage !== "lost" ? sum + Number(deal.value || 0) : sum,
                    0
                  )?.toLocaleString() ?? 0}
                </div>
                <p className="text-sm text-muted-foreground">
                  Total pipeline value
                </p>
              </div>
              <div className="flex justify-between text-sm">
                <div className="text-center">
                  <div className="font-semibold text-green-600">
                    ${(dealsData?.data as Array<{ value: number; stage: string }>)
                      ?.filter((d) => d.stage === "won")
                      .reduce(
                        (sum, deal) =>
                          sum + Number(deal.value || 0),
                        0
                      )
                      ?.toLocaleString() ?? 0}
                  </div>
                  <span className="text-muted-foreground">Won</span>
                </div>
                <div className="text-center">
                  <div className="font-semibold text-red-600">
                    ${(dealsData?.data as Array<{ value: number; stage: string }>)
                      ?.filter((d) => d.stage === "lost")
                      .reduce(
                        (sum, deal) =>
                          sum + Number(deal.value || 0),
                        0
                      )
                      ?.toLocaleString() ?? 0}
                  </div>
                  <span className="text-muted-foreground">Lost</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
