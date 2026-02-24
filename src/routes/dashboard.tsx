import {
  createFileRoute,
  Link,
  Outlet,
  useRouterState,
} from "@tanstack/react-router";
import { cn } from "~/lib/utils";
import { GearSix, SquaresFour, CaretLeft, CaretRight, FilmSlate } from "@phosphor-icons/react";
import type { Icon } from "@phosphor-icons/react";
import { authClient } from "~/lib/auth-client";
import { redirect } from "@tanstack/react-router";
import { DashboardBackground } from "~/components/DashboardBackground";
import { useState } from "react";
import { Button } from "~/components/ui/button";
import { isAuthBypassed } from "~/config/devAuth";

export const Route = createFileRoute("/dashboard")({
  beforeLoad: async () => {
    if (isAuthBypassed) return;

    const session = await authClient.getSession();
    if (!session) {
      throw redirect({
        to: "/sign-in",
        search: { redirect: "/dashboard" },
      });
    }
  },
  component: DashboardLayout,
});

interface NavItem {
  title: string;
  href: string;
  icon: Icon;
}

const navItems: NavItem[] = [
  {
    title: "Overview",
    href: "/dashboard",
    icon: SquaresFour,
  },
  {
    title: "Studio",
    href: "/dashboard/studio",
    icon: FilmSlate,
  },
  {
    title: "Settings",
    href: "/dashboard/settings",
    icon: GearSix,
  },
];

function DashboardLayout() {
  const routerState = useRouterState();
  const currentPath = routerState.location.pathname;
  const [isCollapsed, setIsCollapsed] = useState(false);

  return (
    <div className="relative flex h-full min-h-0 overflow-hidden">
      <DashboardBackground />

      {/* Sidebar */}
      <aside
        className={cn(
          "hidden md:flex flex-col border-r border-white/5 bg-background/30 backdrop-blur-md supports-backdrop-filter:bg-background/20 z-20 transition-all duration-300 ease-in-out",
          isCollapsed ? "w-20" : "w-64"
        )}
      >
        <div
          className={cn(
            "flex items-center p-4 pb-2",
            isCollapsed ? "justify-center" : "justify-end"
          )}
        >
          <Button
            variant="ghost"
            size="icon"
            className="h-6 w-6 text-muted-foreground hover:text-foreground"
            onClick={() => setIsCollapsed(!isCollapsed)}
          >
            {isCollapsed ? (
              <CaretRight size={16} />
            ) : (
              <CaretLeft size={16} />
            )}
          </Button>
        </div>
        <nav className="flex-1 space-y-1 p-4 pt-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive =
              item.href === "/dashboard"
                ? currentPath === "/dashboard"
                : currentPath.startsWith(item.href);

            return (
              <Link
                key={item.href}
                to={item.href}
                className={cn(
                  "flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200",
                  isActive
                    ? "bg-primary/20 text-primary border border-primary/20 shadow-[0_0_20px_rgba(var(--primary),0.1)]"
                    : "text-muted-foreground hover:text-foreground hover:bg-white/5",
                  isCollapsed && "justify-center px-2"
                )}
                title={isCollapsed ? item.title : undefined}
              >
                <Icon
                  size={20}
                  className={cn(
                    "transition-transform",
                    isActive && "scale-110"
                  )}
                />
                {!isCollapsed && (
                  <span className="animate-in fade-in duration-200 whitespace-nowrap overflow-hidden">
                    {item.title}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>
      </aside>

      {/* Main Content */}
      <div className="relative z-10 flex-1 min-h-0 overflow-auto">
        <Outlet />
      </div>
    </div>
  );
}
