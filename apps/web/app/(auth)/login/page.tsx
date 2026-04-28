// app/(auth)/login/page.tsx
// Login page — renders the LoginForm component

import { Metadata } from "next";
import LoginForm from "@/components/auth/LoginForm";

export const metadata: Metadata = {
  title: "Sign In",
  description: "Sign in to MeetNow to start or join video meetings.",
};

export default function LoginPage() {
  return <LoginForm />;
}
