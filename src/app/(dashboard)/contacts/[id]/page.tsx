"use client";

import { useState } from "react";
import { useShow, useList, useCreate, useDelete } from "@refinedev/core";
import { ShowView, ShowViewHeader } from "@/components/refine-ui/views/show-view";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  User,
  Mail,
  Phone,
  Smartphone,
  Building2,
  Briefcase,
  MapPin,
  Linkedin,
  Twitter,
  Target,
  Plus,
  Trash2,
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
  phone: string | null;
  mobile: string | null;
  job_title: string | null;
  department: string | null;
  company_id: string | null;
  company: Company | null;
  avatar_url: string | null;
  linkedin_url: string | null;
  twitter_url: string | null;
  address_street: string | null;
  address_city: string | null;
  address_state: string | null;
  address_postal_code: string | null;
  address_country: string | null;
  notes: string | null;
  status: "active" | "inactive" | "lead";
  lead_source: string | null;
  created_at: string;
  updated_at: string;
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
  status: string;
  source: string | null;
  score: number;
  service_interest: string | null;
  estimated_value: number | null;
  created_at: string;
}

const statusColors: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
  active: "default",
  inactive: "secondary",
  lead: "outline",
};

const leadStatusColors: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
  new: "outline",
  contacted: "secondary",
  site_visit_scheduled: "secondary",
  estimate_sent: "default",
  follow_up: "secondary",
  won: "default",
  lost: "destructive",
};

const leadStatusLabels: Record<string, string> = {
  new: "New",
  contacted: "Contacted",
  site_visit_scheduled: "Site Visit",
  estimate_sent: "Estimate Sent",
  follow_up: "Follow Up",
  won: "Won",
  lost: "Lost",
};

function AddPropertyDialog({
  contactId,
  onSuccess,
}: {
  contactId: string;
  onSuccess: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { mutateAsync: createProperty } = useCreate();

  const [formData, setFormData] = useState({
    property_name: "",
    address_type: "service",
    street: "",
    city: "",
    state: "",
    postal_code: "",
    country: "USA",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await createProperty({
        resource: "properties",
        values: {
          contact_id: contactId,
          address_type: formData.address_type,
          is_primary: false,
          property_name: formData.property_name || null,
          street: formData.street,
          city: formData.city,
          state: formData.state || null,
          postal_code: formData.postal_code || null,
          country: formData.country,
        },
      });
      setOpen(false);
      setFormData({
        property_name: "",
        address_type: "service",
        street: "",
        city: "",
        state: "",
        postal_code: "",
        country: "USA",
      });
      onSuccess();
    } catch (error) {
      console.error("Error creating property:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <Plus className="h-4 w-4 mr-1" />
          Add Address
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add New Address</DialogTitle>
          <DialogDescription>
            Add a billing or service address for this contact.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="property_name">Property Name</Label>
              <Input
                id="property_name"
                value={formData.property_name}
                onChange={(e) =>
                  setFormData({ ...formData, property_name: e.target.value })
                }
                placeholder="e.g., Main Office"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="address_type">Type</Label>
              <Select
                value={formData.address_type}
                onValueChange={(v) =>
                  setFormData({ ...formData, address_type: v })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="service">Service</SelectItem>
                  <SelectItem value="billing">Billing</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="street">Street Address *</Label>
            <Input
              id="street"
              value={formData.street}
              onChange={(e) =>
                setFormData({ ...formData, street: e.target.value })
              }
              required
            />
          </div>
          <div className="grid gap-4 grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="city">City *</Label>
              <Input
                id="city"
                value={formData.city}
                onChange={(e) =>
                  setFormData({ ...formData, city: e.target.value })
                }
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="state">State</Label>
              <Input
                id="state"
                value={formData.state}
                onChange={(e) =>
                  setFormData({ ...formData, state: e.target.value })
                }
              />
            </div>
          </div>
          <div className="grid gap-4 grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="postal_code">Postal Code</Label>
              <Input
                id="postal_code"
                value={formData.postal_code}
                onChange={(e) =>
                  setFormData({ ...formData, postal_code: e.target.value })
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="country">Country</Label>
              <Input
                id="country"
                value={formData.country}
                onChange={(e) =>
                  setFormData({ ...formData, country: e.target.value })
                }
              />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Adding..." : "Add Address"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function PropertyCard({
  property,
  onDelete,
}: {
  property: Property;
  onDelete: () => void;
}) {
  const { mutateAsync: deleteProperty } = useDelete();
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = async () => {
    if (!confirm("Are you sure you want to delete this address?")) return;
    setIsDeleting(true);
    try {
      await deleteProperty({
        resource: "properties",
        id: property.id,
      });
      onDelete();
    } catch (error) {
      console.error("Error deleting property:", error);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="border rounded-lg p-4">
      <div className="flex items-start justify-between mb-2">
        <div className="flex items-center gap-2">
          <MapPin className="h-4 w-4 text-muted-foreground" />
          <span className="font-medium">
            {property.property_name ||
              `${property.address_type.charAt(0).toUpperCase() + property.address_type.slice(1)} Address`}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <Badge
            variant={
              property.address_type === "billing" ? "secondary" : "outline"
            }
          >
            {property.address_type}
          </Badge>
          {property.is_primary && <Badge variant="default">Primary</Badge>}
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 text-destructive"
            onClick={handleDelete}
            disabled={isDeleting}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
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

export default function ContactShowPage() {
  const { query } = useShow<Contact>({
    resource: "contacts",
    meta: {
      select: "*, company:companies(id, name)",
    },
  });

  const { data, isLoading, refetch: refetchContact } = query;
  const contact = data?.data;

  // Fetch properties for this contact
  const { query: propertiesQuery } = useList<Property>({
    resource: "properties",
    filters: contact?.id
      ? [{ field: "contact_id", operator: "eq", value: contact.id }]
      : [],
    pagination: { pageSize: 50 },
    queryOptions: {
      enabled: !!contact?.id,
    },
  });
  const refetchProperties = propertiesQuery.refetch;

  // Fetch leads for this contact
  const { query: leadsQuery } = useList<Lead>({
    resource: "leads",
    filters: contact?.id
      ? [{ field: "contact_id", operator: "eq", value: contact.id }]
      : [],
    pagination: { pageSize: 50 },
    sorters: [{ field: "created_at", order: "desc" }],
    queryOptions: {
      enabled: !!contact?.id,
    },
  });

  const properties = propertiesQuery.data?.data ?? [];
  const propertiesLoading = propertiesQuery.isLoading;
  const leads = leadsQuery.data?.data ?? [];
  const leadsLoading = leadsQuery.isLoading;

  if (isLoading) {
    return (
      <ShowView>
        <ShowViewHeader title="Contact Details" />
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

  const fullName = `${contact?.first_name || ""} ${contact?.last_name || ""}`.trim();
  const initials = `${contact?.first_name?.[0] || ""}${contact?.last_name?.[0] || ""}`.toUpperCase();

  const hasAddress =
    contact?.address_street ||
    contact?.address_city ||
    contact?.address_state ||
    contact?.address_postal_code ||
    contact?.address_country;

  const hasSocial = contact?.linkedin_url || contact?.twitter_url;

  return (
    <ShowView>
      <ShowViewHeader title={fullName || "Contact Details"} />

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="h-5 w-5" />
              Personal Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-4">
              <Avatar className="h-16 w-16">
                {contact?.avatar_url && (
                  <AvatarImage src={contact.avatar_url} />
                )}
                <AvatarFallback className="text-lg">{initials}</AvatarFallback>
              </Avatar>
              <div>
                <p className="text-lg font-medium">{fullName}</p>
                {contact?.status && (
                  <Badge variant={statusColors[contact.status] || "default"}>
                    {contact.status.charAt(0).toUpperCase() +
                      contact.status.slice(1)}
                  </Badge>
                )}
              </div>
            </div>

            {contact?.lead_source && (
              <div>
                <p className="text-sm text-muted-foreground">Lead Source</p>
                <p className="font-medium">{contact.lead_source}</p>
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
            {contact?.email && (
              <div className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-muted-foreground" />
                <a
                  href={`mailto:${contact.email}`}
                  className="text-primary hover:underline"
                >
                  {contact.email}
                </a>
              </div>
            )}

            {contact?.phone && (
              <div className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-muted-foreground" />
                <a
                  href={`tel:${contact.phone}`}
                  className="text-primary hover:underline"
                >
                  {contact.phone}
                </a>
              </div>
            )}

            {contact?.mobile && (
              <div className="flex items-center gap-2">
                <Smartphone className="h-4 w-4 text-muted-foreground" />
                <a
                  href={`tel:${contact.mobile}`}
                  className="text-primary hover:underline"
                >
                  {contact.mobile}
                </a>
              </div>
            )}

            {!contact?.email && !contact?.phone && !contact?.mobile && (
              <p className="text-muted-foreground text-sm">
                No contact information available
              </p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Briefcase className="h-5 w-5" />
              Work Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {contact?.company && (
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

            {contact?.job_title && (
              <div>
                <p className="text-sm text-muted-foreground">Job Title</p>
                <p className="font-medium">{contact.job_title}</p>
              </div>
            )}

            {contact?.department && (
              <div>
                <p className="text-sm text-muted-foreground">Department</p>
                <p className="font-medium">{contact.department}</p>
              </div>
            )}

            {!contact?.company && !contact?.job_title && !contact?.department && (
              <p className="text-muted-foreground text-sm">
                No work information available
              </p>
            )}
          </CardContent>
        </Card>

        {hasSocial && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Linkedin className="h-5 w-5" />
                Social Profiles
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {contact?.linkedin_url && (
                <div className="flex items-center gap-2">
                  <Linkedin className="h-4 w-4 text-muted-foreground" />
                  <a
                    href={contact.linkedin_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary hover:underline"
                  >
                    LinkedIn Profile
                  </a>
                </div>
              )}

              {contact?.twitter_url && (
                <div className="flex items-center gap-2">
                  <Twitter className="h-4 w-4 text-muted-foreground" />
                  <a
                    href={contact.twitter_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary hover:underline"
                  >
                    Twitter Profile
                  </a>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Properties/Addresses Section */}
        <Card className="md:col-span-2">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <MapPin className="h-5 w-5" />
                Properties / Addresses
              </CardTitle>
              {contact?.id && (
                <AddPropertyDialog
                  contactId={contact.id}
                  onSuccess={() => refetchProperties()}
                />
              )}
            </div>
          </CardHeader>
          <CardContent>
            {propertiesLoading ? (
              <div className="space-y-2">
                <Skeleton className="h-24 w-full" />
                <Skeleton className="h-24 w-full" />
              </div>
            ) : properties.length === 0 ? (
              <p className="text-muted-foreground text-center py-8">
                No addresses on file. Add a billing or service address.
              </p>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {properties.map((property) => (
                  <PropertyCard
                    key={property.id}
                    property={property}
                    onDelete={() => refetchProperties()}
                  />
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Leads Section */}
        <Card className="md:col-span-2">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Target className="h-5 w-5" />
                Leads
              </CardTitle>
              <Button variant="outline" size="sm" asChild>
                <Link href="/leads/create">
                  <Plus className="h-4 w-4 mr-1" />
                  Create Lead
                </Link>
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {leadsLoading ? (
              <div className="space-y-2">
                <Skeleton className="h-16 w-full" />
                <Skeleton className="h-16 w-full" />
              </div>
            ) : leads.length === 0 ? (
              <p className="text-muted-foreground text-center py-8">
                No leads associated with this contact.
              </p>
            ) : (
              <div className="space-y-3">
                {leads.map((lead) => (
                  <Link
                    key={lead.id}
                    href={`/leads/${lead.id}`}
                    className="block border rounded-lg p-4 hover:bg-muted transition-colors"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium">
                          {lead.service_interest || "Lead"}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          Score: {lead.score} | Created:{" "}
                          {new Date(lead.created_at).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        {lead.estimated_value && (
                          <span className="font-medium">
                            $
                            {lead.estimated_value.toLocaleString("en-US", {
                              minimumFractionDigits: 0,
                            })}
                          </span>
                        )}
                        <Badge
                          variant={leadStatusColors[lead.status] || "default"}
                        >
                          {leadStatusLabels[lead.status] || lead.status}
                        </Badge>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {hasAddress && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MapPin className="h-5 w-5" />
                Primary Address (Legacy)
              </CardTitle>
            </CardHeader>
            <CardContent>
              <address className="not-italic">
                {contact?.address_street && <p>{contact.address_street}</p>}
                <p>
                  {[
                    contact?.address_city,
                    contact?.address_state,
                    contact?.address_postal_code,
                  ]
                    .filter(Boolean)
                    .join(", ")}
                </p>
                {contact?.address_country && <p>{contact.address_country}</p>}
              </address>
            </CardContent>
          </Card>
        )}

        {contact?.notes && (
          <Card className={hasAddress ? "" : "md:col-span-2"}>
            <CardHeader>
              <CardTitle>Notes</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="whitespace-pre-wrap">{contact.notes}</p>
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
                {contact?.created_at
                  ? new Date(contact.created_at).toLocaleDateString()
                  : "-"}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Last Updated</p>
              <p className="font-medium">
                {contact?.updated_at
                  ? new Date(contact.updated_at).toLocaleDateString()
                  : "-"}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </ShowView>
  );
}
