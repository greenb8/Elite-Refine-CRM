"use client";

import { useList, useUpdate } from "@refinedev/core";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { CreateButton } from "@/components/refine-ui/buttons/create";
import { List, Plus } from "lucide-react";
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
}

const STAGES = [
  { key: "lead", label: "Lead", color: "bg-gray-500" },
  { key: "qualified", label: "Qualified", color: "bg-blue-500" },
  { key: "proposal", label: "Proposal", color: "bg-yellow-500" },
  { key: "negotiation", label: "Negotiation", color: "bg-purple-500" },
  { key: "won", label: "Won", color: "bg-green-500" },
  { key: "lost", label: "Lost", color: "bg-red-500" },
];

function formatCurrency(value: number, currency: string) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
}

function DealCard({ deal, onClick }: { deal: Deal; onClick: () => void }) {
  return (
    <Card
      className="cursor-pointer hover:shadow-md transition-shadow"
      onClick={onClick}
    >
      <CardContent className="p-4">
        <h4 className="font-medium mb-2 line-clamp-1">{deal.title}</h4>
        <p className="text-lg font-bold text-primary mb-2">
          {formatCurrency(deal.value, deal.currency)}
        </p>
        {deal.company && (
          <p className="text-sm text-muted-foreground mb-1">
            {deal.company.name}
          </p>
        )}
        {deal.contact && (
          <p className="text-sm text-muted-foreground mb-2">
            {deal.contact.first_name} {deal.contact.last_name}
          </p>
        )}
        <div className="flex items-center justify-between">
          <Badge variant="outline" className="text-xs">
            {deal.probability}% probability
          </Badge>
          {deal.expected_close_date && (
            <span className="text-xs text-muted-foreground">
              {new Date(deal.expected_close_date).toLocaleDateString()}
            </span>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

function StageColumn({
  stage,
  deals,
  totalValue,
  isLoading,
  onDealClick,
}: {
  stage: { key: string; label: string; color: string };
  deals: Deal[];
  totalValue: number;
  isLoading: boolean;
  onDealClick: (id: string) => void;
}) {
  return (
    <div className="shrink-0 w-80">
      <div className="bg-muted rounded-lg p-4 h-full">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className={`w-3 h-3 rounded-full ${stage.color}`} />
            <h3 className="font-semibold">{stage.label}</h3>
            <Badge variant="secondary" className="ml-1">
              {deals.length}
            </Badge>
          </div>
        </div>
        <p className="text-sm text-muted-foreground mb-4">
          Total: {formatCurrency(totalValue, "USD")}
        </p>
        <div className="space-y-3">
          {isLoading ? (
            <>
              <Skeleton className="h-32 w-full" />
              <Skeleton className="h-32 w-full" />
            </>
          ) : deals.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-8">
              No deals in this stage
            </p>
          ) : (
            deals.map((deal) => (
              <DealCard
                key={deal.id}
                deal={deal}
                onClick={() => onDealClick(deal.id)}
              />
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export default function DealsPipelinePage() {
  const router = useRouter();

  const { query } = useList<Deal>({
    resource: "deals",
    pagination: { pageSize: 100 },
    sorters: [{ field: "created_at", order: "desc" }],
    meta: {
      select: "*, company:companies(id, name), contact:contacts(id, first_name, last_name)",
    },
  });

  const deals = query.data?.data ?? [];
  const isLoading = query.isLoading;

  const dealsByStage = STAGES.reduce(
    (acc, stage) => {
      acc[stage.key] = deals.filter((deal) => deal.stage === stage.key);
      return acc;
    },
    {} as Record<string, Deal[]>
  );

  const totalsByStage = STAGES.reduce(
    (acc, stage) => {
      acc[stage.key] = dealsByStage[stage.key].reduce(
        (sum, deal) => sum + (deal.value || 0),
        0
      );
      return acc;
    },
    {} as Record<string, number>
  );

  const handleDealClick = (id: string) => {
    router.push(`/deals/${id}`);
  };

  return (
    <div className="flex flex-col gap-4 h-full">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Pipeline</h1>
          <p className="text-muted-foreground">
            Visual overview of your deals by stage
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" asChild>
            <Link href="/deals">
              <List className="mr-2 h-4 w-4" />
              List View
            </Link>
          </Button>
          <CreateButton resource="deals" />
        </div>
      </div>

      <ScrollArea className="flex-1 -mx-4 px-4">
        <div className="flex gap-4 pb-4" style={{ minWidth: "fit-content" }}>
          {STAGES.map((stage) => (
            <StageColumn
              key={stage.key}
              stage={stage}
              deals={dealsByStage[stage.key] || []}
              totalValue={totalsByStage[stage.key] || 0}
              isLoading={isLoading}
              onDealClick={handleDealClick}
            />
          ))}
        </div>
        <ScrollBar orientation="horizontal" />
      </ScrollArea>
    </div>
  );
}
