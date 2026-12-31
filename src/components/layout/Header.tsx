"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import { Menu, Search, User, LogOut } from "lucide-react";
import { SidebarNav } from "./SidebarNav";
import { SearchModal } from "@/components/shared/SearchModal";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { Sheet, SheetTrigger } from "@/components/ui/sheet";
import { normalizeHref } from "@/lib/utils";
import { Logo } from "@/components/shared/Logo";

interface NavItem {
  _id: string;
  label: string;
  href: string;
}

export function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [navItems, setNavItems] = useState<any[]>([]);
  const [isMobile, setIsMobile] = useState(false);
  const pathname = usePathname();
  const { data: session, status } = useSession();

  // Extract gender from the first path segment if it matches one of the departments
  const pathSegments = pathname.split("/").filter(Boolean);
  const activeGender = ["woman", "man", "kids"].includes(pathSegments[0]) ? pathSegments[0] : null;

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(max-width: 767px)");
    const handleChange = (e: MediaQueryListEvent | MediaQueryList) => setIsMobile(e.matches);
    handleChange(mediaQuery);
    mediaQuery.addEventListener("change", handleChange);
    return () => mediaQuery.removeEventListener("change", handleChange);
  }, []);

  useEffect(() => {
    const fetchNavItems = async () => {
      try {
        // 1. First check if custom admin navigation items exist for header-main
        const res = await fetch("/api/v1/nav-items?position=header-main");
        const json = await res.json();
        const items = json.data || [];
        if (items.length > 0) {
          setNavItems(items);
          return;
        }

        // 2. Fallback to active gender or category list
        if (activeGender) {
          const catRes = await fetch(`/api/v1/categories?gender=${activeGender}`);
          const catJson = await catRes.json();
          const categories = catJson.data || [];
          const mapped = categories.map((cat: any) => {
            const cleanSlug = (cat.slug || "").replace(/^\/+/, "");
            const href = cleanSlug.startsWith(`${activeGender}/`)
              ? `/${cleanSlug}`
              : `/${activeGender}/${cleanSlug}`;
            return {
              _id: cat._id,
              label: cat.name,
              href: normalizeHref(href),
            };
          });
          setNavItems(mapped);
        } else {
          const catRes = await fetch("/api/v1/categories");
          const catJson = await catRes.json();
          const categories = catJson.data || [];
          const genders = Array.from(new Set(categories.map((c: any) => c.gender))) as string[];
          const mapped = genders.map((gender) => ({
            _id: gender,
            label: gender.charAt(0).toUpperCase() + gender.slice(1),
            href: `/${gender}`,
          }));
          setNavItems(mapped);
        }
      } catch {
        setNavItems([]);
      }
    };
    fetchNavItems();
  }, [activeGender]);

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-50 bg-background text-ivory border-b-2 border-brand transition-shadow duration-300 ${
          scrolled ? "shadow-lg shadow-black/20" : ""
        }`}
      >
        {/* Mobile Header Layout */}
        <div className="flex md:hidden items-center justify-between px-4 h-[54px] w-full">
          {/* Left: Logo */}
          <Link href="/" className="flex items-center" aria-label="ZFR home">
            <Logo className="h-[22px]" />
          </Link>

          {/* Right: Search, Cart, Menu */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setSearchOpen(true)}
              className="p-2 hover:opacity-75 transition-opacity focus:outline-none"
              aria-label="Search"
            >
              <Search className="w-5 h-5" />
            </button>
            {isMobile && <CartDrawer />}
            <Sheet open={sidebarOpen} onOpenChange={setSidebarOpen}>
              <SheetTrigger
                className="p-2 hover:opacity-75 transition-opacity focus:outline-none"
                aria-label="Open menu"
              >
                <Menu className="w-5 h-5" />
              </SheetTrigger>
              {isMobile && <SidebarNav onClose={() => setSidebarOpen(false)} />}
            </Sheet>
          </div>
        </div>

        {/* Desktop Header Layout */}
        <div className="hidden md:flex items-center justify-between px-6 lg:px-12 h-[54px]">
          {/* Left: Logo + Nav */}
          <div className="flex items-center gap-8">
            <Link href="/" aria-label="ZFR home">
              <Logo className="h-6" />
            </Link>

            <nav className="flex items-center gap-1 text-sm">
              {navItems.map((item) => (
                <Link
                  key={item._id}
                  href={normalizeHref(item.href)}
                  className="px-3 py-1.5 rounded-full text-ivory/90 hover:bg-secondary hover:text-ivory transition-colors"
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>

          {/* Right: Icons */}
          <div className="flex items-center gap-3">
            <Sheet open={sidebarOpen} onOpenChange={setSidebarOpen}>
              <SheetTrigger className="p-1 hover:opacity-70 transition-opacity" aria-label="Open menu">
                <Menu className="w-5 h-5" />
              </SheetTrigger>
              {!isMobile && <SidebarNav onClose={() => setSidebarOpen(false)} />}
            </Sheet>

            <button onClick={() => setSearchOpen(true)} className="p-1 hover:opacity-70 transition-opacity" aria-label="Search">
              <Search className="w-5 h-5" />
            </button>

            {status === "authenticated" && session?.user ? (
              <div className="flex items-center gap-3">
                <Link href="/profile" className="text-sm hover:opacity-70 transition-opacity">
                  {session.user.name}
                </Link>
                <button
                  onClick={() => signOut({ callbackUrl: "/" })}
                  className="p-1 hover:opacity-70 transition-opacity"
                  aria-label="Log out"
                >
                  <LogOut className="w-5 h-5" />
                </button>
              </div>
            ) : (
              <Link href="/login" className="p-1 hover:opacity-70 transition-opacity" aria-label="Account">
                <User className="w-5 h-5" />
              </Link>
            )}

            {!isMobile && <CartDrawer />}
          </div>
        </div>
      </header>
      <SearchModal isOpen={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}
