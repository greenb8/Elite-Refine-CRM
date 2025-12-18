"use client";

import { SignUpForm } from "@/components/refine-ui/form/sign-up-form";

export default function RegisterPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold tracking-tight">Create Account</h1>
          <p className="mt-2 text-muted-foreground">
            Enter your details to create a new account
          </p>
        </div>
        <SignUpForm />
      </div>
    </div>
  );
}
