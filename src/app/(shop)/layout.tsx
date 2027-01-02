import { Suspense } from "react";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { RouteLoading } from "@/components/shared/RouteLoading";

export default function ShopLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense fallback={<RouteLoading />}>
      <Header />
      <main>{children}</main>
      <Footer />
    </Suspense>
  );
}
