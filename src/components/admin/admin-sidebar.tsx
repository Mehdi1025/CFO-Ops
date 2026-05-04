"use client";

import {
  Avatar,
  AvatarFallback,
} from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import {
  Activity,
  ClipboardList,
  Crosshair,
  HeartPulse,
  History,
  LayoutDashboard,
  LineChart,
  Radar,
  Settings,
  Sparkles,
  Users,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV = [
  { href: "/dashboard", label: "Vue d'ensemble", icon: LayoutDashboard },
  { href: "/suivi", label: "Performance", icon: LineChart },
  { href: "/live-feed", label: "Fil d'Actualité", icon: Activity },
  { href: "/team-health", label: "Santé & Énergie", icon: HeartPulse },
  { href: "/team-radar", label: "Team Radar", icon: Radar },
  { href: "/impact-explorer", label: "Impact Explorer", icon: Sparkles },
  { href: "/war-room", label: "War Room", icon: Crosshair },
  { href: "/sprint-review", label: "Sprint Review", icon: ClipboardList },
  { href: "#", label: "Historique", icon: History },
  { href: "#", label: "Paramètres", icon: Settings },
  { href: "#", label: "Équipe", icon: Users },
] as const;

export function AdminSidebar() {
  const pathname = usePathname();

  return (
    <aside className="fixed left-0 top-0 z-40 flex h-screen w-[250px] flex-col border-r border-white/10 bg-background shadow-[inset_-1px_0_0_0_rgba(255,255,255,0.04)]">
      <div className="flex h-14 shrink-0 items-center border-b border-white/10 px-6">
        <span className="text-sm font-semibold tracking-tight text-foreground">
          CFO Supervision
        </span>
      </div>

      <nav className="flex flex-1 flex-col gap-1 overflow-y-auto p-4">
        <p className="mb-2 px-3 text-sm font-medium text-muted-foreground">
          Menu
        </p>
        {NAV.map(({ href, label, icon: Icon }) => {
          const active =
            href !== "#" &&
            (pathname === href || pathname.startsWith(`${href}/`));

          return (
            <Link
              key={label}
              href={href}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-200",
                active
                  ? "bg-muted/40 text-foreground"
                  : "text-muted-foreground hover:bg-muted/30 hover:text-foreground",
              )}
              aria-current={active ? "page" : undefined}
            >
              <Icon
                className={cn(
                  "size-4 shrink-0",
                  active ? "text-emerald-500" : "text-muted-foreground",
                )}
                aria-hidden
              />
              {label}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto border-t border-white/10 p-4">
        <div
          className={cn(
            "flex items-center gap-3 rounded-xl border border-white/10 bg-muted/20 px-4 py-3",
            "transition-all duration-200 hover:bg-muted/30",
          )}
        >
          <Avatar size="sm">
            <AvatarFallback className="bg-primary/15 text-xs font-semibold text-primary">
              MB
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-foreground">Mahdi Bachiri</p>
            <p className="truncate text-sm text-muted-foreground">CFO</p>
          </div>
        </div>
      </div>
    </aside>
  );
}
