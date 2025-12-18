"use client";

import { useShow, useList } from "@refinedev/core";
import { useParams } from "next/navigation";
import { ShowView, ShowViewHeader } from "@/components/refine-ui/views/show-view";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import {
  User,
  Building2,
  Mail,
  Phone,
  Target,
  DollarSign,
  Calendar,
  MapPin,
  ExternalLink,
} from "lucide-react";

interface Contact {
  id: string;
  first_name: string;
  last_name: string;
  email: string | null;
  phone: string | null;
  mobile: string | null;
  job_title: string | null;
  company_id: string | null;
  company: {
    id: string;
    name: string;
  } | null;
}

interface Property {
  id: string;
  contact_id: string;
  address_type: "billing" | "service";
  is_primary: boolean;
  property_name: string | null;
  street: string;
  city: string;
  state: string | null;
  postal_code: string | null;
  country: string;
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
  converted_at: string | null;
  converted_deal_id: string | null;
  created_at: string;
  updated_at: string;
}

const statusColors: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
  new: "outline",
  contacted: "secondary",
  site_visit_scheduled: "secondary",
  estimate_sent: "default",
  follow_up: "secondary",
  won: "default",
  lost: "destructive",
};

const statusLabels: Record<string, string> = {
  new: "New",
  contacted: "Contacted",
  site_visit_scheduled: "Site Visit Scheduled",
  estimate_sent: "Estimate Sent",
  follow_up: "Follow Up",
  won: "Won",
  lost: "Lost",
};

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
  if (!source) return "-";
  return source
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

function PropertyCard({ property }: { property: Property }) {
  return (
    <div className="border rounded-lg p-4">
      <div className="flex items-start justify-between mb-2">
        <div className="flex items-center gap-2">
          <MapPin className="h-4 w-4 text-muted-foreground" />
          <span className="font-medium">
            {property.property_name || `${property.address_type.charAt(0).toUpperCase() + property.address_type.slice(1)} Address`}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant={property.address_type === "billing" ? "secondary" : "outline"}>
            {property.address_type}
          </Badge>
          {property.is_primary && (
            <Badge variant="default">Primary</Badge>
          )}
        </div>
      </div>
      <p className="text-sm text-muted-foreground">
        {property.street}
        <br />
        {property.city}
        {property.state && `, ${property.state}`}
        {property.postal_code && ` ${property.postal_code}`}
        <br />
        {property.country}
      </p>
    </div>
  );
}

export default function LeadShowPage() {
  const { id } = useParams();

  const { query: showQuery } = useShow<Lead>({
    resource: "leads",
    id: id as string,
    meta: {
      select: "*, contact:contacts(id, first_name, last_name, email, phone, mobile, job_title, company_id, company:companies(id, name))",
    },
  });

  const lead = showQuery?.data?.data;

  // Fetch properties for this contact
  const { query: propertiesQuery } = useList<Property>({
    resource: "properties",
    filters: lead?.contact_id
      ? [{ field: "contact_id", operator: "eq", value: lead.contact_id }]
      : [],
    pagination: { pageSize: 50 },
    queryOptions: {
      enabled: !!lead?.contact_id,
    },
  });

  const properties = propertiesQuery.data?.data ?? [];

  if (showQuery.isLoading) {
    return (
      <ShowView>
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-muted rounded w-1/4" />
          <div className="h-64 bg-muted rounded" />
        </div>
      </ShowView>
    );
  }

  if (!lead) {
    return (
      <ShowView>
        <p>Lead not found</p>
      </ShowView>
    );
  }

  const contact = lead.contact;
  const contactName = `${contact.first_name} ${contact.last_name}`;

  return (
    <ShowView>
      <ShowViewHeader title={contactName} resource="leads" />

      <div className="flex items-center gap-3 -mt-2 mb-4">
        <Badge variant={statusColors[lead.status] || "default"}>
          {statusLabels[lead.status] || lead.status}
        </Badge>
        {lead.service_interest && (
          <span className="text-muted-foreground">{lead.service_interest}</span>
        )}
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Contact Information */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5" />
                Contact Information
              </CardTitle>
              <Button variant="ghost" size="sm" asChild>
                <Link href={`/contacts/${contact.id}`}>
                  <ExternalLink className="h-4 w-4 mr-1" />
                  View Contact
                </Link>
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-sm text-muted-foreground">Name</p>
              <p className="font-medium">{contactName}</p>
            </div>
            {contact.job_title && (
              <div>
                <p className="text-sm text-muted-foreground">Job Title</p>
                <p>{contact.job_title}</p>
              </div>
            )}
            {contact.company && (
              <div className="flex items-center gap-2">
                <Building2 className="h-4 w-4 text-muted-foreground" />
                <Link
                  href={`/companies/${contact.company.id}`}
                  className="text-primary hover:underline"
                >
                  {contact.company.name}
                </Link>
              </div>
            )}
            {contact.email && (
              <div className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-muted-foreground" />
                <a href={`mailto:${contact.email}`} className="text-primary hover:underline">
                  {contact.email}
                </a>
              </div>
            )}
            {contact.phone && (
              <div className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-muted-foreground" />
                <a href={`tel:${contact.phone}`} className="hover:underline">
                  {contact.phone}
                </a>
              </div>
            )}
            {contact.mobile && (
              <div className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-muted-foreground" />
                <a href={`tel:${contact.mobile}`} className="hover:underline">
                  {contact.mobile} (mobile)
                </a>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Lead Details */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="h-5 w-5" />
              Lead Details
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Score</p>
                <p className="font-medium text-lg">{lead.score}/100</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Source</p>
                <p>{formatSource(lead.source)}</p>
              </div>
            </div>
            {lead.estimated_value && (
              <div className="flex items-center gap-2">
                <DollarSign className="h-4 w-4 text-muted-foreground" />
                <span className="font-medium text-lg">
                  {formatCurrency(lead.estimated_value)}
                </span>
                <span className="text-sm text-muted-foreground">estimated value</span>
              </div>
            )}
            {lead.service_interest && (
              <div>
                <p className="text-sm text-muted-foreground">Service Interest</p>
                <p>{lead.service_interest}</p>
              </div>
            )}
            {lead.description && (
              <>
                <Separator />
                <div>
                  <p className="text-sm text-muted-foreground mb-2">Notes</p>
                  <p className="whitespace-pre-wrap">{lead.description}</p>
                </div>
              </>
            )}
          </CardContent>
        </Card>

        {/* Properties/Addresses */}
        <Card className="md:col-span-2">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <MapPin className="h-5 w-5" />
                Service Addresses
              </CardTitle>
              <Button variant="outline" size="sm" asChild>
                <Link href={`/contacts/${contact.id}`}>
                  Manage Addresses
                </Link>
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {properties.length === 0 ? (
              <p className="text-muted-foreground text-center py-4">
                No addresses on file
              </p>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {properties.map((property) => (
                  <PropertyCard key={property.id} property={property} />
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Record Information */}
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              Record Information
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Created</p>
                <p>{new Date(lead.created_at).toLocaleDateString()}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Last Updated</p>
                <p>{new Date(lead.updated_at).toLocaleDateString()}</p>
              </div>
              {lead.converted_at && (
                <div>
                  <p className="text-sm text-muted-foreground">Converted</p>
                  <p>{new Date(lead.converted_at).toLocaleDateString()}</p>
                </div>
              )}
              {lead.converted_deal_id && (
                <div>
                  <p className="text-sm text-muted-foreground">Deal</p>
                  <Link
                    href={`/deals/${lead.converted_deal_id}`}
                    className="text-primary hover:underline"
                  >
                    View Deal
                  </Link>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </ShowView>
  );
}
