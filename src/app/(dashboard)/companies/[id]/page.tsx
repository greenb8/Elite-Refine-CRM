"use client";

import { useShow } from "@refinedev/core";
import { ShowView, ShowViewHeader } from "@/components/refine-ui/views/show-view";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Building2, Globe, Mail, Phone, MapPin } from "lucide-react";

interface Company {
  id: string;
  name: string;
  industry: string | null;
  size: string | null;
  website: string | null;
  email: string | null;
  phone: string | null;
  description: string | null;
  address_street: string | null;
  address_city: string | null;
  address_state: string | null;
  address_postal_code: string | null;
  address_country: string | null;
  created_at: string;
  updated_at: string;
}

export default function CompanyShowPage() {
  const { query } = useShow<Company>({
    resource: "companies",
  });

  const { data, isLoading } = query;
  const company = data?.data;

  if (isLoading) {
    return (
      <ShowView>
        <ShowViewHeader title="Company Details" />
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

  const hasAddress =
    company?.address_street ||
    company?.address_city ||
    company?.address_state ||
    company?.address_postal_code ||
    company?.address_country;

  return (
    <ShowView>
      <ShowViewHeader title={company?.name || "Company Details"} />

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Building2 className="h-5 w-5" />
              Company Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-sm text-muted-foreground">Name</p>
              <p className="font-medium">{company?.name}</p>
            </div>

            {company?.industry && (
              <div>
                <p className="text-sm text-muted-foreground">Industry</p>
                <p className="font-medium">{company.industry}</p>
              </div>
            )}

            {company?.size && (
              <div>
                <p className="text-sm text-muted-foreground">Company Size</p>
                <Badge variant="secondary">{company.size} employees</Badge>
              </div>
            )}

            {company?.description && (
              <div>
                <p className="text-sm text-muted-foreground">Description</p>
                <p className="text-sm">{company.description}</p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Mail className="h-5 w-5" />
              Contact Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {company?.email && (
              <div className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-muted-foreground" />
                <a
                  href={`mailto:${company.email}`}
                  className="text-primary hover:underline"
                >
                  {company.email}
                </a>
              </div>
            )}

            {company?.phone && (
              <div className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-muted-foreground" />
                <a
                  href={`tel:${company.phone}`}
                  className="text-primary hover:underline"
                >
                  {company.phone}
                </a>
              </div>
            )}

            {company?.website && (
              <div className="flex items-center gap-2">
                <Globe className="h-4 w-4 text-muted-foreground" />
                <a
                  href={company.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary hover:underline"
                >
                  {company.website}
                </a>
              </div>
            )}

            {!company?.email && !company?.phone && !company?.website && (
              <p className="text-muted-foreground text-sm">
                No contact information available
              </p>
            )}
          </CardContent>
        </Card>

        {hasAddress && (
          <Card className="md:col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MapPin className="h-5 w-5" />
                Address
              </CardTitle>
            </CardHeader>
            <CardContent>
              <address className="not-italic">
                {company?.address_street && <p>{company.address_street}</p>}
                <p>
                  {[
                    company?.address_city,
                    company?.address_state,
                    company?.address_postal_code,
                  ]
                    .filter(Boolean)
                    .join(", ")}
                </p>
                {company?.address_country && <p>{company.address_country}</p>}
              </address>
            </CardContent>
          </Card>
        )}

        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle>Record Information</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 md:grid-cols-2">
            <div>
              <p className="text-sm text-muted-foreground">Created</p>
              <p className="font-medium">
                {company?.created_at
                  ? new Date(company.created_at).toLocaleDateString()
                  : "-"}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Last Updated</p>
              <p className="font-medium">
                {company?.updated_at
                  ? new Date(company.updated_at).toLocaleDateString()
                  : "-"}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </ShowView>
  );
}
