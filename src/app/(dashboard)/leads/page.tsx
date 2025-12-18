"use client";

import { useList } from "@refinedev/core";
import { useRouter } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { CreateButton } from "@/components/refine-ui/buttons/create";
import { List, Building2, User } from "lucide-react";
import Link from "next/link";

interface Contact {
  id: string;
  first_name: string;
  last_name: string;
  email: string | null;
  phone: string | null;
  company_id: string | null;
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
  description: string | null;
  created_at: string;
}

const STAGES = [
  { key: "new", label: "New", color: "bg-gray-500" },
  { key: "contacted", label: "Contacted", color: "bg-blue-500" },
  { key: "site_visit_scheduled", label: "Site Visit", color: "bg-yellow-500" },
  { key: "estimate_sent", label: "Estimate Sent", color: "bg-purple-500" },
  { key: "follow_up", label: "Follow Up", color: "bg-orange-500" },
  { key: "won", label: "Won", color: "bg-green-500" },
  { key: "lost", label: "Lost", color: "bg-red-500" },
];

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
  if (!source) return null;
  return source
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

function LeadCard({ lead, onClick }: { lead: Lead; onClick: () => void }) {
  const contactName = `${lead.contact.first_name} ${lead.contact.last_name}`;

  return (
    <Card
      className="cursor-pointer hover:shadow-md transition-shadow"
      onClick={onClick}
    >
      <CardContent className="p-4">
        <h4 className="font-medium mb-2 line-clamp-1">{contactName}</h4>
        {lead.estimated_value && (
          <p className="text-lg font-bold text-primary mb-2">
            {formatCurrency(lead.estimated_value)}
          </p>
        )}
        {lead.contact.company && (
          <p className="text-sm text-muted-foreground mb-1 flex items-center gap-1">
            <Building2 className="h-3 w-3" />
            {lead.contact.company.name}
          </p>
        )}
        {lead.service_interest && (
          <p className="text-sm text-muted-foreground mb-2 line-clamp-1">
            {lead.service_interest}
          </p>
        )}
        <div className="flex items-center justify-between">
          <Badge variant="outline" className="text-xs">
            Score: {lead.score}
          </Badge>
          {lead.source && (
            <span className="text-xs text-muted-foreground">
              {formatSource(lead.source)}
            </span>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

function StageColumn({
  stage,
  leads,
  totalValue,
  isLoading,
  onLeadClick,
}: {
  stage: { key: string; label: string; color: string };
  leads: Lead[];
  totalValue: number;
  isLoading: boolean;
  onLeadClick: (id: string) => void;
}) {
  return (
    <div className="flex-shrink-0 w-80">
      <div className="bg-muted rounded-lg p-4 h-full">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className={`w-3 h-3 rounded-full ${stage.color}`} />
            <h3 className="font-semibold">{stage.label}</h3>
            <Badge variant="secondary" className="ml-1">
              {leads.length}
            </Badge>
          </div>
        </div>
        <p className="text-sm text-muted-foreground mb-4">
          Total: {formatCurrency(totalValue)}
        </p>
        <div className="space-y-3">
          {isLoading ? (
            <>
              <Skeleton className="h-32 w-full" />
              <Skeleton className="h-32 w-full" />
            </>
          ) : leads.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-8">
              No leads in this stage
            </p>
          ) : (
            leads.map((lead) => (
              <LeadCard
                key={lead.id}
                lead={lead}
                onClick={() => onLeadClick(lead.id)}
              />
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export default function LeadsKanbanPage() {
  const router = useRouter();

  const { query } = useList<Lead>({
    resource: "leads",
    pagination: { pageSize: 100 },
    sorters: [{ field: "created_at", order: "desc" }],
    meta: {
      select: "*, contact:contacts(id, first_name, last_name, email, phone, company_id, company:companies(id, name))",
    },
  });

  const leads = query.data?.data ?? [];
  const isLoading = query.isLoading;

  const leadsByStage = STAGES.reduce(
    (acc, stage) => {
      acc[stage.key] = leads.filter((lead) => lead.status === stage.key);
      return acc;
    },
    {} as Record<string, Lead[]>
  );

  const totalsByStage = STAGES.reduce(
    (acc, stage) => {
      acc[stage.key] = leadsByStage[stage.key].reduce(
        (sum, lead) => sum + (lead.estimated_value || 0),
        0
      );
      return acc;
    },
    {} as Record<string, number>
  );

  const handleLeadClick = (id: string) => {
    router.push(`/leads/${id}`);
  };

  return (
    <div className="flex flex-col gap-4 h-full">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Leads Pipeline</h1>
          <p className="text-muted-foreground">
            Track leads through your sales process
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" asChild>
            <Link href="/leads/list">
              <List className="mr-2 h-4 w-4" />
              List View
            </Link>
          </Button>
          <CreateButton resource="leads" />
        </div>
      </div>

      <ScrollArea className="flex-1 -mx-4 px-4">
        <div className="flex gap-4 pb-4" style={{ minWidth: "fit-content" }}>
          {STAGES.map((stage) => (
            <StageColumn
              key={stage.key}
              stage={stage}
              leads={leadsByStage[stage.key] || []}
              totalValue={totalsByStage[stage.key] || 0}
              isLoading={isLoading}
              onLeadClick={handleLeadClick}
            />
          ))}
        </div>
        <ScrollBar orientation="horizontal" />
      </ScrollArea>
    </div>
  );
}
