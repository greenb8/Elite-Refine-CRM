"use client";

import { useState } from "react";
import { useForm } from "@refinedev/react-hook-form";
import { useList, useCreate } from "@refinedev/core";
import { useRouter } from "next/navigation";
import { CreateView, CreateViewHeader } from "@/components/refine-ui/views/create-view";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Slider } from "@/components/ui/slider";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";

interface Company {
  id: string;
  name: string;
}

interface Contact {
  id: string;
  first_name: string;
  last_name: string;
  email: string | null;
  company_id: string | null;
  company: Company | null;
}

const LEAD_STATUSES = [
  { value: "new", label: "New" },
  { value: "contacted", label: "Contacted" },
  { value: "site_visit_scheduled", label: "Site Visit Scheduled" },
  { value: "estimate_sent", label: "Estimate Sent" },
  { value: "follow_up", label: "Follow Up" },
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

export default function LeadCreatePage() {
  const router = useRouter();
  const [contactMode, setContactMode] = useState<"new" | "existing">("new");
  const [selectedContactId, setSelectedContactId] = useState<string | null>(null);
  const [score, setScore] = useState(50);
  const [addProperty, setAddProperty] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm();

  const { mutateAsync: createContact } = useCreate();
  const { mutateAsync: createLead } = useCreate();
  const { mutateAsync: createProperty } = useCreate();

  // Fetch existing contacts
  const { query: contactsQuery } = useList<Contact>({
    resource: "contacts",
    pagination: { pageSize: 100 },
    sorters: [{ field: "first_name", order: "asc" }],
    meta: {
      select: "id, first_name, last_name, email, company_id, company:companies(id, name)",
    },
  });

  // Fetch companies for new contact
  const { query: companiesQuery } = useList<Company>({
    resource: "companies",
    pagination: { pageSize: 100 },
    sorters: [{ field: "name", order: "asc" }],
  });

  const contacts = contactsQuery.data?.data ?? [];
  const companies = companiesQuery.data?.data ?? [];

  const onSubmit = async (data: Record<string, unknown>) => {
    setIsSubmitting(true);
    try {
      let contactId = selectedContactId;

      // If creating a new contact, create it first
      if (contactMode === "new") {
        const contactResult = await createContact({
          resource: "contacts",
          values: {
            first_name: data.first_name,
            last_name: data.last_name,
            email: data.email || null,
            phone: data.phone || null,
            company_id: data.company_id || null,
            status: "lead",
          },
        });
        contactId = (contactResult.data as { id: string }).id;
      }

      if (!contactId) {
        throw new Error("Contact ID is required");
      }

      // Create the lead
      const leadResult = await createLead({
        resource: "leads",
        values: {
          contact_id: contactId,
          status: data.status || "new",
          source: data.source || null,
          score: score,
          service_interest: data.service_interest || null,
          estimated_value: data.estimated_value ? parseFloat(data.estimated_value as string) : null,
          description: data.description || null,
        },
      });

      // If adding a property, create it
      if (addProperty && data.property_street) {
        await createProperty({
          resource: "properties",
          values: {
            contact_id: contactId,
            address_type: data.property_type || "service",
            is_primary: true,
            property_name: data.property_name || null,
            street: data.property_street,
            city: data.property_city,
            state: data.property_state || null,
            postal_code: data.property_postal_code || null,
            country: data.property_country || "USA",
          },
        });
      }

      router.push(`/leads/${(leadResult.data as { id: string }).id}`);
    } catch (error) {
      console.error("Error creating lead:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <CreateView>
      <CreateViewHeader title="Create Lead" resource="leads" />
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Contact Selection */}
        <Card>
          <CardHeader>
            <CardTitle>Contact Information</CardTitle>
          </CardHeader>
          <CardContent>
            <RadioGroup
              value={contactMode}
              onValueChange={(v) => setContactMode(v as "new" | "existing")}
              className="mb-6"
            >
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="new" id="new" />
                <Label htmlFor="new">Create new contact</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="existing" id="existing" />
                <Label htmlFor="existing">Link to existing contact</Label>
              </div>
            </RadioGroup>

            {contactMode === "new" ? (
              <div className="grid gap-6 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="first_name">First Name *</Label>
                  <Input
                    id="first_name"
                    {...register("first_name", { required: contactMode === "new" })}
                  />
                  {errors.first_name && (
                    <p className="text-sm text-destructive">First name is required</p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="last_name">Last Name *</Label>
                  <Input
                    id="last_name"
                    {...register("last_name", { required: contactMode === "new" })}
                  />
                  {errors.last_name && (
                    <p className="text-sm text-destructive">Last name is required</p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input id="email" type="email" {...register("email")} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone</Label>
                  <Input id="phone" {...register("phone")} />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="company_id">Company</Label>
                  <Select onValueChange={(v) => setValue("company_id", v)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select company (optional)" />
                    </SelectTrigger>
                    <SelectContent>
                      {companies.map((company) => (
                        <SelectItem key={String(company.id)} value={String(company.id)}>
                          {company.name as string}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            ) : (
              <div className="space-y-2">
                <Label htmlFor="existing_contact">Select Contact *</Label>
                <Select
                  value={selectedContactId || ""}
                  onValueChange={(v) => setSelectedContactId(v)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select a contact" />
                  </SelectTrigger>
                  <SelectContent>
                    {contacts.map((contact) => (
                      <SelectItem key={String(contact.id)} value={String(contact.id)}>
                        {contact.first_name} {contact.last_name}
                        {contact.company && ` - ${contact.company.name}`}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {contactMode === "existing" && !selectedContactId && (
                  <p className="text-sm text-muted-foreground">
                    Please select a contact to create a lead
                  </p>
                )}
              </div>
            )}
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
                <Select defaultValue="new" onValueChange={(v) => setValue("status", v)}>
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
                <Select onValueChange={(v) => setValue("source", v)}>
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

        {/* Property/Address (Optional) */}
        <Card>
          <CardHeader>
            <div className="flex items-center space-x-2">
              <Checkbox
                id="add_property"
                checked={addProperty}
                onCheckedChange={(checked) => setAddProperty(checked as boolean)}
              />
              <CardTitle className="cursor-pointer" onClick={() => setAddProperty(!addProperty)}>
                Add Service Address
              </CardTitle>
            </div>
          </CardHeader>
          {addProperty && (
            <CardContent>
              <div className="grid gap-6 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="property_name">Property Name</Label>
                  <Input
                    id="property_name"
                    {...register("property_name")}
                    placeholder="e.g., Main Office, Home"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="property_type">Address Type</Label>
                  <Select defaultValue="service" onValueChange={(v) => setValue("property_type", v)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="service">Service Address</SelectItem>
                      <SelectItem value="billing">Billing Address</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="property_street">Street Address *</Label>
                  <Input
                    id="property_street"
                    {...register("property_street", { required: addProperty })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="property_city">City *</Label>
                  <Input
                    id="property_city"
                    {...register("property_city", { required: addProperty })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="property_state">State</Label>
                  <Input id="property_state" {...register("property_state")} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="property_postal_code">Postal Code</Label>
                  <Input id="property_postal_code" {...register("property_postal_code")} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="property_country">Country</Label>
                  <Input
                    id="property_country"
                    {...register("property_country")}
                    defaultValue="USA"
                  />
                </div>
              </div>
            </CardContent>
          )}
        </Card>

        <div className="flex justify-end">
          <Button
            type="submit"
            disabled={isSubmitting || (contactMode === "existing" && !selectedContactId)}
          >
            {isSubmitting ? "Creating..." : "Create Lead"}
          </Button>
        </div>
      </form>
    </CreateView>
  );
}
