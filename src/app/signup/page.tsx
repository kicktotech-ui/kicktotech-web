import type { Metadata } from "next";
import { Suspense } from "react";
import { SignupView } from "@/components/views/SignupView";

export const metadata: Metadata = {
  title: "Sign Up",
  description: "Create your Kick To Tech account.",
};

export default function SignupPage() {
  return <Suspense><SignupView /></Suspense>;
}
