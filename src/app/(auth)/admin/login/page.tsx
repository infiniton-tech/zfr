import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";

export const metadata: Metadata = {
  title: "Admin log in",
  robots: { index: false, follow: false },
};

// Lives in (auth) rather than app/admin so the admin layout, which turns away
// anyone who is not signed in, does not wrap it.
export default function AdminLoginPage() {
  return (
    <>
      <Suspense fallback={null}>
        <SkipIfAdmin />
      </Suspense>
      <AdminLoginForm />
    </>
  );
}

async function SkipIfAdmin() {
  const session = await auth();
  if (session?.user?.role === "admin") redirect("/admin/dashboard");
  return null;
}
