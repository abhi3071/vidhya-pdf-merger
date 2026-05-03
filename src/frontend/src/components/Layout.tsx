import { cn } from "@/lib/utils";
import { CalendarDays, Clock, Timer } from "lucide-react";
import type { ReactNode } from "react";
import type { Tab } from "../App";

interface LayoutProps {
  children: ReactNode;
  activeTab: Tab;
  onTabChange: (tab: Tab) => void;
}

const tabs: { id: Tab; label: string; Icon: typeof Clock }[] = [
  { id: "duration", label: "Duration", Icon: Clock },
  { id: "days", label: "Days", Icon: CalendarDays },
  { id: "combined", label: "Day & Duration", Icon: Timer },
];

export function Layout({ children, activeTab, onTabChange }: LayoutProps) {
  return (
    <div className="min-h-dvh flex flex-col bg-background">
      {/* Header */}
      <header className="bg-primary text-primary-foreground sticky top-0 z-30 shadow-md">
        <div className="max-w-2xl mx-auto px-4 h-14 flex items-center gap-3">
          {/* Logo */}
          <div className="flex items-center gap-2 select-none">
            <span
              className="font-display text-3xl font-bold leading-none italic"
              aria-hidden="true"
            >
              v
            </span>
            <span className="text-sm font-medium tracking-wide opacity-95 leading-tight">
              day and time calculator
            </span>
          </div>
        </div>

        {/* Tab bar */}
        <div className="border-t border-primary-foreground/20">
          <div className="max-w-2xl mx-auto flex">
            {tabs.map(({ id, label, Icon }) => (
              <button
                key={id}
                type="button"
                data-ocid={`tab.${id}`}
                onClick={() => onTabChange(id)}
                className={cn(
                  "flex-1 flex flex-col items-center gap-0.5 py-2 text-xs font-medium transition-smooth border-b-2",
                  activeTab === id
                    ? "border-primary-foreground text-primary-foreground"
                    : "border-transparent text-primary-foreground/60 hover:text-primary-foreground/85",
                )}
                aria-current={activeTab === id ? "page" : undefined}
              >
                <Icon className="w-4 h-4" aria-hidden="true" />
                <span>{label}</span>
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1 max-w-2xl w-full mx-auto px-4 py-6">
        {children}
      </main>

      {/* Footer */}
      <footer className="bg-muted/40 border-t border-border py-4 px-4 text-center">
        <p className="text-xs text-muted-foreground">
          © {new Date().getFullYear()}.{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(
              typeof window !== "undefined" ? window.location.hostname : "",
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-primary transition-colors"
          >
            Built with love using caffeine.ai
          </a>
        </p>
      </footer>
    </div>
  );
}
