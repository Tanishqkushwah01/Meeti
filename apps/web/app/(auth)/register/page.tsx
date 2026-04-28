// app/(auth)/register/page.tsx
// Register page — renders the RegisterForm component

import { Metadata } from "next";
import RegisterForm from "@/components/auth/RegisterForm";

export const metadata: Metadata = {
  title: "Create Account",
  description: "Create a free MeetNow account to start hosting video meetings.",
};

export default function RegisterPage() {
  return <RegisterForm />;
}
