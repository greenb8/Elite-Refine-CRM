"use client";

import { useState, useEffect } from "react";
import { useForm } from "@refinedev/react-hook-form";
import { useShow } from "@refinedev/core";
import { useParams } from "next/navigation";
import { EditView, EditViewHeader } from "@/components/refine-ui/views/edit-view";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Slider } from "@/components/ui/slider";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { User, Building2 } from "lucide-react";
import Link from "next/link";

interface Contact {
  id: string;
  first_name: string;
  last_name: string;
  email: string | null;
  phone: string | null;
  company: {
    id: string;
    name: string;
  } | null;
}

interface Lead {
  id: string;
  contact_id: string;
  contact: Contact;
  status: string;
  source: string | null;
  score: number;
  service_interest: string | null;
  estimated_value: number | null;
  description: string | null;
}

const LEAD_STATUSES = [
  { value: "new", label: "New" },
  { value: "contacted", label: "Contacted" },
  { value: "site_visit_scheduled", label: "Site Visit Scheduled" },
  { value: "estimate_sent", label: "Estimate Sent" },
  { value: "follow_up", label: "Follow Up" },
  { value: "won", label: "Won" },
  { value: "lost", label: "Lost" },
];

const LEAD_SOURCES = [
  { value: "website", label: "Website" },
  { value: "referral", label: "Referral" },
  { value: "linkedin", label: "LinkedIn" },
  { value: "cold_call", label: "Cold Call" },
  { value: "trade_show", label: "Trade Show" },
  { value: "advertisement", label: "Advertisement" },
  { value: "email_campaign", label: "Email Campaign" },
  { value: "other", label: "Other" },
];

export default function LeadEditPage() {
  const { id } = useParams();
  const [score, setScore] = useState(50);

  const { query } = useShow<Lead>({
    resource: "leads",
    id: id as string,
    meta: {
      select: "*, contact:contacts(id, first_name, last_name, email, phone, company:companies(id, name))",
    },
  });

  const lead = query?.data?.data;

  const {
    refineCore: { onFinish, formLoading },
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm({
    refineCoreProps: {
      resource: "leads",
      action: "edit",
      id: id as string,
    },
  });

  // Update score and form values when lead data loads
  useEffect(() => {
    if (lead) {
      setScore(lead.score || 50);
      setValue("status", lead.status);
      setValue("source", lead.source || "");
      setValue("service_interest", lead.service_interest || "");
      setValue("estimated_value", lead.estimated_value?.toString() || "");
      setValue("description", lead.description || "");
    }
  }, [lead, setValue]);

  const onSubmit = (data: Record<string, unknown>) => {
    onFinish({
      ...data,
      score,
      estimated_value: data.estimated_value ? parseFloat(data.estimated_value as string) : null,
    });
  };

  if (query.isLoading) {
    return (
      <EditView>
        <div className="space-y-6">
          <Skeleton className="h-10 w-1/3" />
          <Skeleton className="h-64" />
          <Skeleton className="h-64" />
        </div>
      </EditView>
    );
  }

  if (!lead) {
    return (
      <EditView>
        <p>Lead not found</p>
      </EditView>
    );
  }

  const contact = lead.contact;
  const contactName = `${contact.first_name} ${contact.last_name}`;

  return (
    <EditView>
      <EditViewHeader
        title={`Edit Lead: ${contactName}`}
        resource="leads"
      />

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Contact Information (Read-only) */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="h-5 w-5" />
              Contact Information
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between p-4 bg-muted rounded-lg">
              <div>
                <p className="font-medium">{contactName}</p>
                {contact.email && (
                  <p className="text-sm text-muted-foreground">{contact.email}</p>
                )}
                {contact.company && (
                  <p className="text-sm text-muted-foreground flex items-center gap-1 mt-1">
                    <Building2 className="h-3 w-3" />
                    {contact.company.name}
                  </p>
                )}
              </div>
              <Button variant="outline" size="sm" asChild>
                <Link href={`/contacts/${contact.id}`}>View Contact</Link>
              </Button>
            </div>
            <p className="text-sm text-muted-foreground mt-2">
              To change the contact, create a new lead instead.
            </p>
          </CardContent>
        </Card>

        {/* Lead Information */}
        <Card>
          <CardHeader>
            <CardTitle>Lead Information</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-6 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="status">Status</Label>
                <Select
                  value={lead.status}
                  onValueChange={(v) => setValue("status", v)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    {LEAD_STATUSES.map((s) => (
                      <SelectItem key={s.value} value={s.value}>
                        {s.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="source">Source</Label>
                <Select
                  value={lead.source || ""}
                  onValueChange={(v) => setValue("source", v)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select source" />
                  </SelectTrigger>
                  <SelectContent>
                    {LEAD_SOURCES.map((s) => (
                      <SelectItem key={s.value} value={s.value}>
                        {s.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Lead Score: {score}</Label>
                <Slider
                  value={[score]}
                  onValueChange={(v) => setScore(v[0])}
                  max={100}
                  step={5}
                  className="mt-2"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="estimated_value">Estimated Value ($)</Label>
                <Input
                  id="estimated_value"
                  type="number"
                  step="0.01"
                  {...register("estimated_value")}
                  placeholder="0.00"
                />
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="service_interest">Service Interest</Label>
                <Input
                  id="service_interest"
                  {...register("service_interest")}
                  placeholder="What service are they interested in?"
                />
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="description">Notes</Label>
                <Textarea
                  id="description"
                  {...register("description")}
                  rows={3}
                  placeholder="Additional notes about this lead..."
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-end gap-2">
          <Button variant="outline" type="button" asChild>
            <Link href={`/leads/${lead.id}`}>Cancel</Link>
          </Button>
          <Button type="submit" disabled={formLoading}>
            {formLoading ? "Saving..." : "Save Changes"}
          </Button>
        </div>
      </form>
    </EditView>
  );
}
