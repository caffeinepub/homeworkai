import { Link, useRouterState } from "@tanstack/react-router";
import { BookmarkCheck, Crown, Home } from "lucide-react";

export function BottomNav() {
  const { location } = useRouterState();
  const path = location.pathname;

  const tabs = [
    { to: "/", icon: Home, label: "Home", ocid: "nav.home_tab" },
    {
      to: "/saved",
      icon: BookmarkCheck,
      label: "Saved",
      ocid: "nav.saved_tab",
    },
    { to: "/premium", icon: Crown, label: "Premium", ocid: "nav.premium_tab" },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 flex justify-center">
      <div
        className="w-full max-w-[420px] glass flex items-center justify-around py-2 bottom-nav-safe"
        style={{ borderTop: "1px solid oklch(var(--border) / 0.5)" }}
      >
        {tabs.map(({ to, icon: Icon, label, ocid }) => {
          const isActive = to === "/" ? path === "/" : path.startsWith(to);
          return (
            <Link
              key={to}
              to={to}
              data-ocid={ocid}
              className="flex flex-col items-center gap-1 px-5 py-1 rounded-xl transition-colors"
            >
              <Icon
                size={22}
                className={isActive ? "text-primary" : "text-muted-foreground"}
              />
              <span
                className={`text-xs font-medium ${
                  isActive ? "text-primary" : "text-muted-foreground"
                }`}
              >
                {label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
