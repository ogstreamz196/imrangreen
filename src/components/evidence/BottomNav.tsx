import { ClipboardCheck, Coins, FileStack, Files, Home, ListChecks, Plus } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

export type MainTab = "home" | "documents" | "timeline" | "finances" | "review";

/** Dock items: five pages plus "Packet", which opens the packet builder. */
export type NavItemId = MainTab | "packet";

const tabs: { id: NavItemId; label: string; short?: string; icon: typeof Home }[] = [
  { id: "home", label: "Home", icon: Home },
  { id: "documents", label: "Documents", short: "Docs", icon: Files },
  { id: "timeline", label: "Timeline", icon: ListChecks },
  { id: "finances", label: "Finances", icon: Coins },
  { id: "review", label: "Review", icon: ClipboardCheck },
  { id: "packet", label: "Packet", icon: FileStack },
];

export function BottomNav({
  tab,
  packetOpen = false,
  onTab,
  onAdd,
}: {
  tab: MainTab;
  /** The packet builder is a sheet, not a page, so it is lit while open. */
  packetOpen?: boolean;
  onTab: (t: NavItemId) => void;
  onAdd: () => void;
}) {
  const isActive = (id: NavItemId) => (id === "packet" ? packetOpen : !packetOpen && tab === id);
  const left = tabs.slice(0, 3);
  const right = tabs.slice(3);

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-8px_30px_var(--border)] backdrop-blur-xl lg:hidden"
      aria-label="Main navigation"
    >
      <div className="mx-auto grid max-w-md grid-cols-[minmax(0,1fr)_4rem_minmax(0,1fr)] items-end gap-1 px-2 pt-2 max-[359px]:grid-cols-[minmax(0,1fr)_48px_minmax(0,1fr)] max-[359px]:gap-0 max-[359px]:px-0">
        <div className="grid min-w-0 grid-cols-3 items-end">
          {left.map((t) => (
            <TabButton key={t.id} t={t} active={isActive(t.id)} onClick={() => onTab(t.id)} />
          ))}
        </div>
        <div className="flex h-[60px] shrink-0 justify-center">
          <Button
            onClick={onAdd}
            aria-label="Add evidence or case information"
            size="icon"
            className="-mt-7 size-16 rounded-full border-4 border-card shadow-[0_8px_20px_color-mix(in_oklab,var(--primary)_35%,transparent)] focus-visible:ring-2 focus-visible:ring-offset-2 transition-transform active:scale-90 max-[359px]:-mt-4 max-[359px]:size-[48px]"
          >
            <Plus className="size-7 stroke-[2.5]" />
          </Button>
        </div>
        <div className="grid min-w-0 grid-cols-3 items-end">
          {right.map((t) => (
            <TabButton key={t.id} t={t} active={isActive(t.id)} onClick={() => onTab(t.id)} />
          ))}
        </div>
      </div>
    </nav>
  );
}

function TabButton({
  t,
  active,
  onClick,
}: {
  t: { id: NavItemId; label: string; short?: string; icon: typeof Home };
  active: boolean;
  onClick: () => void;
}) {
  const Icon = t.icon;
  return (
    <Button
      variant="ghost"
      onClick={onClick}
      aria-label={t.label}
      aria-current={active ? "page" : undefined}
      className={cn(
        "group relative h-[60px] min-w-0 flex-col gap-0.5 rounded-lg px-0 text-[10px] font-extrabold transition-colors focus-visible:ring-2 focus-visible:ring-inset",
        active ? "text-primary" : "text-muted-foreground hover:bg-muted hover:text-foreground",
      )}
    >
      <span
        className={cn(
          "grid h-8 w-11 place-items-center rounded-lg transition-colors group-active:bg-muted",
          active && "bg-accent",
        )}
      >
        <Icon className={cn("size-5", active && "stroke-[2.5]")} />
      </span>
      <span className="max-w-full truncate tracking-tight max-[359px]:text-[9px] max-[359px]:tracking-[-0.035em]">
        {t.short ?? t.label}
      </span>
      <span
        aria-hidden="true"
        className={cn(
          "absolute bottom-0 h-0.5 w-5 rounded-full bg-primary transition-opacity",
          active ? "opacity-100" : "opacity-0",
        )}
      />
    </Button>
  );
}

export { tabs as mainTabs };
