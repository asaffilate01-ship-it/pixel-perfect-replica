import { Link } from "@tanstack/react-router";
import { BookOpen, Bot, BriefcaseBusiness, Coins, Ellipsis, FileText, FolderKanban, LayoutDashboard, Sparkles } from "lucide-react";

import { Sheet, SheetClose, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import "./workspace-mobile-nav.css";

const PRIMARY = [
  { to: "/dashboard", label: "Home", icon: LayoutDashboard },
  { to: "/cases", label: "Cases", icon: FolderKanban },
  { to: "/funding", label: "Funding", icon: Coins },
  { to: "/copilot", label: "Reva AI", icon: Bot },
] as const;

const MORE = [
  { to: "/opportunities", label: "Opportunities", icon: Sparkles },
  { to: "/applications", label: "Applications", icon: FileText },
  { to: "/projects", label: "Projects", icon: BriefcaseBusiness },
  { to: "/regeneration", label: "Regeneration guide", icon: BookOpen },
] as const;

const ITEMS = [
  PRIMARY[0], PRIMARY[1], MORE[0], PRIMARY[2], MORE[1], MORE[2], PRIMARY[3], MORE[3],
] as const;

const mobileLink = "flex min-h-14 min-w-0 flex-col items-center justify-center gap-1 rounded-xl px-0.5 py-1 text-xs font-semibold text-muted-foreground transition-colors hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [&.active]:bg-secondary [&.active]:text-primary";

export function WorkspaceNav() {
  return (
    <>
      <div className="mb-8 hidden overflow-x-auto rounded-2xl border border-border bg-card p-2 shadow-card md:block">
        <nav className="flex min-w-max gap-1" aria-label="DOMUREVA workspace">
          {ITEMS.map(({ to, label, icon: Icon }) => (
            <Link key={to} to={to} className="inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-muted-foreground transition-colors hover:bg-secondary hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [&.active]:bg-navy [&.active]:text-navy-foreground">
              <Icon className="size-4" aria-hidden="true" /> {label}
            </Link>
          ))}
        </nav>
      </div>
      <nav aria-label="Mobile workspace" className="domureva-mobile-workspace-nav fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card shadow-card md:hidden">
        <div className="mx-auto grid max-w-xl grid-cols-5 gap-1 px-2 py-1">
          {PRIMARY.map(({ to, label, icon: Icon }) => (
            <Link key={to} to={to} className={mobileLink}>
              <Icon className="size-5" aria-hidden="true" />
              <span>{label}</span>
            </Link>
          ))}
          <Sheet>
            <SheetTrigger asChild>
              <button type="button" className={mobileLink}>
                <Ellipsis className="size-5" aria-hidden="true" /> <span>More</span>
              </button>
            </SheetTrigger>
            <SheetContent side="bottom" className="max-h-[85dvh] overflow-y-auto rounded-t-3xl pb-[calc(1.5rem+env(safe-area-inset-bottom,0px))]">
              <SheetHeader>
                <SheetTitle>Explore your workspace</SheetTitle>
                <SheetDescription>Choose the next step in your property regeneration journey.</SheetDescription>
              </SheetHeader>
              <div className="mt-5 grid gap-2 sm:grid-cols-2">
                {MORE.map(({ to, label, icon: Icon }) => (
                  <SheetClose key={to} asChild>
                    <Link to={to} className="flex min-h-14 items-center gap-3 rounded-2xl border border-border px-4 py-3 text-sm font-semibold text-primary hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                      <Icon className="size-5 shrink-0 text-accent" aria-hidden="true" /> {label}
                    </Link>
                  </SheetClose>
                ))}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </nav>
    </>
  );
}
