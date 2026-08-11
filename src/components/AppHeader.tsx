"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function AppHeader() {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  };

  const navLink = (href: string, label: string) => {
    const active = pathname === href;
    return (
      <Link
        href={href}
        className={`text-sm px-3 py-1.5 rounded-lg transition-colors ${
          active
            ? "bg-emerald-100 text-emerald-800 font-medium"
            : "text-gray-600 hover:bg-gray-100"
        }`}
      >
        {label}
      </Link>
    );
  };

  return (
    <header className="bg-white border-b">
      <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Expense Document Printer</h1>
          <p className="text-sm text-gray-500">
            Morhum Bir Muktijodha Sadequl Islam Atimkhana
          </p>
        </div>
        <div className="flex items-center gap-2">
          {navLink("/", "New Report")}
          {navLink("/reports", "Reports")}
          <button
            onClick={handleLogout}
            className="text-sm px-3 py-1.5 rounded-lg text-gray-600 hover:bg-gray-100"
          >
            Logout
          </button>
        </div>
      </div>
    </header>
  );
}
