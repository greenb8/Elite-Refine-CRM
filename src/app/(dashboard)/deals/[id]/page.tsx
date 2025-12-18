"use client";

import { useShow } from "@refinedev/core";
import { ShowView, ShowViewHeader } from "@/components/refine-ui/views/show-view";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import {
  DollarSign,
  Building2,
  User,
  Calendar,
  TrendingUp,
  FileText,
} from "lucide-react";
import Link from "next/link";

interface Company {
  id: string;
  name: string;
}

interface Contact {
  id: string;
  first_name: string;
  last_name: string;
  email: string | null;
}

interface Deal {
  id: string;
  title: string;
  description: string | null;
  stage: "lead" | "qualified" | "proposal" | "negotiation" | "won" | "lost";
  value: number;
  currency: string;
  probability: number;
  expected_close_date: string | null;
  actual_close_date: string | null;
  company_id: string | null;
  company: Company | null;
  contact_id: string | null;
  contact: Contact | null;
  lost_reason: string | null;
  notes: string | null;
  stage_updated_at: string;
  created_at: string;
  updated_at: string;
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

export default function DealShowPage() {
  const { query } = useShow<Deal>({
    resource: "deals",
    meta: {
      select: "*, company:companies(id, name), contact:contacts(id, first_name, last_name, email)",
    },
  });

  const { data, isLoading } = query;
  const deal = data?.data;

  if (isLoading) {
    return (
      <ShowView>
        <ShowViewHeader title="Deal Details" />
        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader>
              <Skeleton className="h-6 w-32" />
            </CardHeader>
            <CardContent className="space-y-4">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
            </CardContent>
          </Card>
        </div>
      </ShowView>
    );
  }

  const weightedValue = deal ? (deal.value * deal.probability) / 100 : 0;

  return (
    <ShowView>
      <ShowViewHeader title={deal?.title || "Deal Details"} />

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <DollarSign className="h-5 w-5" />
              Deal Value
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-sm text-muted-foreground">Total Value</p>
              <p className="text-3xl font-bold text-primary">
                {deal ? formatCurrency(deal.value, deal.currency) : "-"}
              </p>
            </div>

            <div>
              <p className="text-sm text-muted-foreground">Weighted Value</p>
              <p className="text-xl font-semibold">
                {deal ? formatCurrency(weightedValue, deal.currency) : "-"}
              </p>
            </div>

            <div>
              <p className="text-sm text-muted-foreground mb-2">
                Probability: {deal?.probability}%
              </p>
              <Progress value={deal?.probability || 0} />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              Stage
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-4">
              {deal?.stage && (
                <Badge
                  variant={stageColors[deal.stage] || "default"}
                  className="text-lg px-4 py-2"
                >
                  {stageLabels[deal.stage] || deal.stage}
                </Badge>
              )}
            </div>

            {deal?.stage_updated_at && (
              <div>
                <p className="text-sm text-muted-foreground">Stage Updated</p>
                <p className="font-medium">
                  {new Date(deal.stage_updated_at).toLocaleDateString()}
                </p>
              </div>
            )}

            {deal?.stage === "lost" && deal.lost_reason && (
              <div>
                <p className="text-sm text-muted-foreground">Lost Reason</p>
                <p className="font-medium text-destructive">{deal.lost_reason}</p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              Timeline
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {deal?.expected_close_date && (
              <div>
                <p className="text-sm text-muted-foreground">Expected Close</p>
                <p className="font-medium">
                  {new Date(deal.expected_close_date).toLocaleDateString()}
                </p>
              </div>
            )}

            {deal?.actual_close_date && (
              <div>
                <p className="text-sm text-muted-foreground">Actual Close</p>
                <p className="font-medium">
                  {new Date(deal.actual_close_date).toLocaleDateString()}
                </p>
              </div>
            )}

            <div>
              <p className="text-sm text-muted-foreground">Created</p>
              <p className="font-medium">
                {deal?.created_at
                  ? new Date(deal.created_at).toLocaleDateString()
                  : "-"}
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Building2 className="h-5 w-5" />
              Related Records
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {deal?.company && (
              <div>
                <p className="text-sm text-muted-foreground">Company</p>
                <Link
                  href={`/companies/${deal.company.id}`}
                  className="font-medium text-primary hover:underline"
                >
                  {deal.company.name}
                </Link>
              </div>
            )}

            {deal?.contact && (
              <div>
                <p className="text-sm text-muted-foreground">Contact</p>
                <Link
                  href={`/contacts/${deal.contact.id}`}
                  className="font-medium text-primary hover:underline"
                >
                  {deal.contact.first_name} {deal.contact.last_name}
                </Link>
                {deal.contact.email && (
                  <p className="text-sm text-muted-foreground">
                    {deal.contact.email}
                  </p>
                )}
              </div>
            )}

            {!deal?.company && !deal?.contact && (
              <p className="text-muted-foreground text-sm">
                No related records
              </p>
            )}
          </CardContent>
        </Card>

        {deal?.description && (
          <Card className="md:col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Description
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="whitespace-pre-wrap">{deal.description}</p>
            </CardContent>
          </Card>
        )}

        {deal?.notes && (
          <Card className="md:col-span-2">
            <CardHeader>
              <CardTitle>Notes</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="whitespace-pre-wrap">{deal.notes}</p>
            </CardContent>
          </Card>
        )}
      </div>
    </ShowView>
  );
}
