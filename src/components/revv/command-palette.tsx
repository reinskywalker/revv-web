import { useEffect, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Command } from "cmdk";
import { Search } from "lucide-react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import type { EnterpriseNavGroup } from "@/lib/nav-config";

interface CommandPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  groups: readonly EnterpriseNavGroup[];
}

export function CommandPalette({ open, onOpenChange, groups }: CommandPaletteProps) {
  const [query, setQuery] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        onOpenChange(!open);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onOpenChange]);

  const handleSelect = (to: string, search?: Record<string, string>) => {
    onOpenChange(false);
    setQuery("");
    void navigate({ to: to as never, search: search as never });
  };

  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs" />
        <DialogPrimitive.Content
          aria-label="Quick Command Navigation"
          aria-describedby={undefined}
          className="fixed left-1/2 top-[16%] z-50 w-[calc(100%-2rem)] max-w-xl -translate-x-1/2 overflow-hidden rounded-2xl border border-border bg-popover text-popover-foreground shadow-2xl outline-none"
        >
          <DialogPrimitive.Title className="sr-only">
            Quick Command Navigation
          </DialogPrimitive.Title>
          <Command shouldFilter className="flex flex-col">
            <div className="flex items-center gap-2.5 border-b border-border px-4 py-3">
              <Search className="size-4 shrink-0 text-muted-foreground" />
              <Command.Input
                value={query}
                onValueChange={setQuery}
                placeholder="Jump to workspace, tool, or route..."
                className="flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
              />
              <kbd className="hidden rounded border border-border bg-secondary px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground sm:inline-block">
                ESC
              </kbd>
            </div>
            <Command.List className="max-h-[380px] overflow-y-auto p-2">
              <Command.Empty className="py-8 text-center text-xs text-muted-foreground">
                No matching workspace route found.
              </Command.Empty>
              {groups.map((group) => (
                <Command.Group
                  key={group.id}
                  heading={group.label}
                  className="[&_[cmdk-group-heading]]:px-2.5 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-[10px] [&_[cmdk-group-heading]]:font-bold [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-wider [&_[cmdk-group-heading]]:text-muted-foreground"
                >
                  {group.items.flatMap((item) => {
                    const targets = item.children?.length ? [item, ...item.children] : [item];
                    return targets.map((target) => {
                      const Icon = target.icon;
                      return (
                        <Command.Item
                          key={target.id}
                          value={`${group.label} ${target.label} ${(target.keywords ?? []).join(" ")}`}
                          onSelect={() => handleSelect(target.to, target.search)}
                          className="flex cursor-pointer items-center justify-between gap-3 rounded-lg px-2.5 py-2 text-sm text-foreground/90 aria-selected:bg-primary/12 aria-selected:text-primary"
                        >
                          <span className="flex items-center gap-2.5 min-w-0">
                            <Icon className="size-4 shrink-0 text-muted-foreground" />
                            <span className="truncate font-medium">{target.label}</span>
                          </span>
                          <span className="shrink-0 font-mono text-[11px] text-muted-foreground">
                            {target.to}
                            {target.search?.["tab"] ? `?${target.search["tab"]}` : ""}
                          </span>
                        </Command.Item>
                      );
                    });
                  })}
                </Command.Group>
              ))}
            </Command.List>
          </Command>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
