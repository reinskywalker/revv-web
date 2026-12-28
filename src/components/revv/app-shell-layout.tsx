import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Link, useLocation, useNavigate } from "@tanstack/react-router";
import * as Popover from "@radix-ui/react-popover";
import {
  Bell,
  Check,
  CheckCheck,
  ChevronDown,
  ChevronRight,
  Home,
  LogOut,
  Menu,
  MessageSquare,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  ShieldCheck,
  Sun,
  Trash2,
  User,
  Users,
  Wrench,
  X,
} from "lucide-react";
import { Wordmark } from "./wordmark";
import { RevvAvatar, VerifiedCheckBadge } from "./RevvAvatar";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { CommandPalette } from "./command-palette";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { useAuth } from "@/lib/auth-context";
import { useTheme } from "@/lib/theme-context";
import {
  clearAllMyNotifications,
  deleteNotificationById,
  fetchMyNotifications,
  markAllNotificationsAsRead,
  markNotificationAsRead,
  type WebNotificationItem,
} from "@/lib/api";
import { buildEnterpriseNavGroups, flattenNavItems, type NavLeafItem } from "@/lib/nav-config";
import { cn, isAdminRole, isModeratorRole } from "@/lib/utils";

interface AppShellLayoutProps {
  children: ReactNode;
}

interface NotificationsPopoverProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  notifications: WebNotificationItem[];
  unreadCount: number;
  onMarkAllRead: () => void;
  onClearAll: () => void;
  onOpenNotification: (n: WebNotificationItem) => void;
  onDismissNotification: (e: React.MouseEvent, id: string) => void;
  side?: "bottom" | "right" | "top" | "left";
  align?: "start" | "center" | "end";
  trigger: ReactNode;
}

function NotificationsPopover({
  open,
  onOpenChange,
  notifications,
  unreadCount,
  onMarkAllRead,
  onClearAll,
  onOpenNotification,
  onDismissNotification,
  side = "bottom",
  align = "end",
  trigger,
}: NotificationsPopoverProps) {
  return (
    <Popover.Root open={open} onOpenChange={onOpenChange}>
      <Popover.Trigger asChild>{trigger}</Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          side={side}
          align={align}
          sideOffset={8}
          collisionPadding={12}
          className="z-50 flex max-h-[min(75vh,520px)] w-[min(calc(100vw-1.5rem),380px)] flex-col overflow-hidden rounded-2xl border border-border bg-popover text-popover-foreground shadow-2xl outline-none"
        >
          <div className="flex items-center justify-between border-b border-border px-4 py-3">
            <div className="flex items-center gap-2">
              <Bell className="size-4 text-primary" />
              <h2 className="text-sm font-bold text-foreground">Notifications</h2>
              {unreadCount > 0 && (
                <span className="rounded-full bg-primary/15 px-2 py-0.5 text-[11px] font-bold text-primary">
                  {unreadCount} new
                </span>
              )}
            </div>
            <button
              type="button"
              onClick={() => onOpenChange(false)}
              aria-label="Close notifications"
              className="rounded-lg p-1 text-muted-foreground hover:bg-secondary hover:text-foreground"
            >
              <X className="size-4" />
            </button>
          </div>

          {notifications.length > 0 && (
            <div className="flex items-center justify-between border-b border-border/70 bg-secondary/40 px-4 py-2">
              <button
                type="button"
                onClick={onMarkAllRead}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
              >
                <CheckCheck className="size-3.5" />
                Mark all read
              </button>
              <button
                type="button"
                onClick={onClearAll}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-destructive"
              >
                <Trash2 className="size-3.5" />
                Clear all
              </button>
            </div>
          )}

          <div className="flex-1 overflow-y-auto divide-y divide-border/60">
            {notifications.length === 0 ? (
              <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
                <Bell className="mb-2.5 size-8 text-muted-foreground/45" />
                <p className="text-sm font-bold text-foreground">You're all caught up</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Messages, club mentions, and alerts will show up here.
                </p>
              </div>
            ) : (
              notifications.map((n) => (
                <div
                  key={n.id}
                  onClick={() => onOpenNotification(n)}
                  className={cn(
                    "group relative flex cursor-pointer items-start gap-3 px-4 py-3 transition hover:bg-secondary/50",
                    !n.is_read ? "bg-primary/[0.06]" : "opacity-80",
                  )}
                >
                  <div className="mt-1.5 shrink-0">
                    {!n.is_read ? (
                      <span title="Unread" className="block size-2 rounded-full bg-primary" />
                    ) : (
                      <Check className="size-3.5 text-emerald-600 dark:text-emerald-400" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={cn(
                          "truncate text-xs",
                          !n.is_read
                            ? "font-bold text-foreground"
                            : "font-medium text-foreground/80",
                        )}
                      >
                        {n.title}
                      </span>
                      {!n.is_read && (
                        <span className="shrink-0 rounded-full bg-primary/15 px-1.5 py-0.5 text-[10px] font-bold text-primary">
                          New
                        </span>
                      )}
                    </div>
                    <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                      {n.body}
                    </p>
                    <div className="flex items-center justify-between pt-0.5 text-[11px] text-muted-foreground/80">
                      <span>{new Date(n.created_at).toLocaleString()}</span>
                      {n.actor_username && n.notif_type !== "admin_broadcast" && (
                        <span>@{n.actor_username}</span>
                      )}
                    </div>
                  </div>
                  <button
                    type="button"
                    title="Dismiss"
                    onClick={(e) => onDismissNotification(e, n.id)}
                    className="shrink-0 rounded-md p-1 text-muted-foreground opacity-65 transition hover:bg-destructive/15 hover:text-destructive group-hover:opacity-100"
                  >
                    <X className="size-3.5" />
                  </button>
                </div>
              ))
            )}
          </div>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}

export function AppShellLayout({ children }: AppShellLayoutProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const [desktopNotifOpen, setDesktopNotifOpen] = useState(false);
  const [mobileNotifOpen, setMobileNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState<WebNotificationItem[]>([]);
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({
    feed: true,
    community: true,
    garage: true,
    account: false,
    partner: true,
    "cms-insights": true,
    "cms-content": true,
    "cms-people": false,
    "cms-trust": false,
    "cms-master": false,
  });
  const [subNavOpen, setSubNavOpen] = useState(true);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, isAuthenticated, logout } = useAuth();
  const { resolvedTheme, toggleTheme } = useTheme();

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (localStorage.getItem("revv_subnav_open") === "false") {
      setSubNavOpen(false);
    }
  }, []);

  const toggleSubNav = () => {
    setSubNavOpen((prev) => {
      const next = !prev;
      if (typeof window !== "undefined") {
        localStorage.setItem("revv_subnav_open", next ? "true" : "false");
      }
      return next;
    });
  };

  useEffect(() => {
    if (!isAuthenticated) {
      setNotifications([]);
      return;
    }
    let active = true;
    const load = async () => {
      if (typeof document !== "undefined" && document.visibilityState === "hidden") return;
      try {
        const list = await fetchMyNotifications();
        if (active && Array.isArray(list)) {
          setNotifications(list);
        }
      } catch {
        // ignore transient poll errors
      }
    };
    const onVisibilityChange = () => {
      if (document.visibilityState === "visible") void load();
    };
    void load();
    const timer = setInterval(load, 20000);
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => {
      active = false;
      clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [isAuthenticated]);

  const unreadCount = notifications.filter((n) => !n.is_read).length;

  const handleOpenNotification = async (notif: WebNotificationItem) => {
    if (!notif.is_read) {
      setNotifications((prev) =>
        prev.map((item) => (item.id === notif.id ? { ...item, is_read: true } : item)),
      );
      markNotificationAsRead(notif.id).catch(() => {});
    }
    const customData = notif.payload?.["custom_data"] as Record<string, unknown> | undefined;
    const rawNested = notif.payload?.["data"];
    let nestedData: Record<string, unknown> | undefined;
    if (rawNested && typeof rawNested === "object") {
      nestedData = rawNested as Record<string, unknown>;
    } else if (typeof rawNested === "string" && rawNested.trim().startsWith("{")) {
      try {
        const parsed = JSON.parse(rawNested);
        if (parsed && typeof parsed === "object") {
          nestedData = parsed as Record<string, unknown>;
        }
      } catch {
        // ignore invalid JSON string
      }
    }
    const rawRoute = String(
      notif.payload?.["route"] ||
        notif.payload?.["link"] ||
        customData?.["route"] ||
        customData?.["link"] ||
        nestedData?.["route"] ||
        nestedData?.["link"] ||
        "",
    )
      .trim()
      .replace(/^\/+/, "");
    const tripPlanId = String(
      notif.payload?.["trip_plan_id"] || nestedData?.["trip_plan_id"] || "",
    ).trim();
    const communityId = String(
      notif.payload?.["community_id"] || nestedData?.["community_id"] || "",
    ).trim();
    const action = String(notif.payload?.["action"] || nestedData?.["action"] || "")
      .trim()
      .toLowerCase();

    setDesktopNotifOpen(false);
    setMobileNotifOpen(false);

    if (tripPlanId || rawRoute.startsWith("trip-planner")) {
      const search: Record<string, string> = {};
      if (action === "review" || rawRoute.includes("events-queue")) search["tab"] = "review";
      if (communityId) search["club"] = communityId;
      if (tripPlanId) search["plan"] = tripPlanId;
      void navigate({ to: "/trip-planner", search });
      return;
    }
    if (rawRoute.includes("events-queue") && communityId) {
      void navigate({
        to: "/clubs/$id",
        params: { id: communityId },
        search: { tab: "events", queue: "1" } as never,
      });
      return;
    }
    if (notif.notif_type === "system") {
      void navigate({ to: "/" });
      return;
    }
    if (notif.notif_type === "direct_message" || rawRoute.startsWith("chat/")) {
      void navigate({ to: "/messages" });
      return;
    }
    if (notif.notif_type === "news_highlight" || rawRoute.startsWith("news")) {
      void navigate({ to: "/news" });
      return;
    }
    if (rawRoute.startsWith("communities/") || rawRoute.startsWith("clubs/") || communityId) {
      const clubId =
        communityId ||
        rawRoute
          .replace(/^(communities|clubs)\//, "")
          .split("/")[0]
          ?.trim();
      void navigate(clubId ? { to: "/clubs/$id", params: { id: clubId } } : { to: "/clubs" });
      return;
    }
    if (
      rawRoute.startsWith("communities") ||
      rawRoute.startsWith("clubs") ||
      rawRoute.startsWith("events") ||
      notif.notif_type === "club_event" ||
      notif.notif_type === "club_thread" ||
      notif.notif_type === "channel_mention" ||
      notif.notif_type === "channel_message" ||
      notif.notif_type === "community_notice"
    ) {
      void navigate({ to: "/clubs" });
      return;
    }
    if (
      rawRoute === "garage" ||
      notif.notif_type.startsWith("motorcycle_") ||
      notif.notif_type === "garage_comment" ||
      notif.notif_type === "service_reminder"
    ) {
      void navigate({ to: "/garage" });
      return;
    }
    if (
      rawRoute === "feed" ||
      rawRoute.startsWith("feed/") ||
      notif.notif_type === "post_comment" ||
      notif.notif_type === "post_mention" ||
      notif.notif_type === "club_comment" ||
      notif.notif_type === "club_post_mention"
    ) {
      void navigate({ to: "/" });
      return;
    }
    if (rawRoute.startsWith("profile/")) {
      const targetUser = rawRoute.replace(/^profile\//, "").trim();
      if (targetUser) void navigate({ to: "/id/$username", params: { username: targetUser } });
      return;
    }
    if (
      (notif.notif_type === "friend_request" || notif.notif_type === "friend_accept") &&
      notif.actor_username
    ) {
      void navigate({ to: "/id/$username", params: { username: notif.actor_username } });
    }
  };

  const handleDismissNotification = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    setNotifications((prev) => prev.filter((item) => item.id !== id));
    deleteNotificationById(id).catch(() => {});
  };

  const handleMarkAllRead = async () => {
    setNotifications((prev) => prev.map((item) => ({ ...item, is_read: true })));
    markAllNotificationsAsRead().catch(() => {});
  };

  const handleClearAll = async () => {
    setNotifications([]);
    clearAllMyNotifications().catch(() => {});
  };

  const myProfilePath = user?.username ? `/id/${encodeURIComponent(user.username)}` : "/id/me";
  const isAdministrator = isAdminRole(user?.role);
  const isModerator = isModeratorRole(user?.role);
  const currentPath = location.pathname;
  const currentSearchObj = (location.search ?? {}) as Record<string, string | undefined>;
  const currentTab = currentSearchObj["tab"];
  const currentSub = currentSearchObj["sub"];

  const navGroups = useMemo(
    () => buildEnterpriseNavGroups({ role: user?.role, myProfilePath }),
    [user?.role, myProfilePath],
  );

  const isLeafActive = (item: NavLeafItem): boolean => {
    if (item.to === "/admin") {
      if (currentPath !== "/admin") return false;
      const targetTab =
        item.search?.["tab"] ?? (isModerator && !isAdministrator ? "news" : "overview");
      const effectiveTab = currentTab ?? (isModerator && !isAdministrator ? "news" : "overview");
      if (effectiveTab !== targetTab) return false;
      if (item.search?.["sub"]) return currentSub === item.search["sub"];
      return true;
    }
    if (item.search?.["tab"]) {
      return currentPath === item.to && currentTab === item.search["tab"];
    }
    return item.exact ? currentPath === item.to : currentPath.startsWith(item.to);
  };

  const activeNavLabel = useMemo(() => {
    const match = flattenNavItems(navGroups).find((item) => {
      if (item.to === "/admin") {
        if (currentPath !== "/admin") return false;
        const targetTab =
          item.search?.["tab"] ?? (isModerator && !isAdministrator ? "news" : "overview");
        const effectiveTab = currentTab ?? (isModerator && !isAdministrator ? "news" : "overview");
        if (effectiveTab !== targetTab) return false;
        if (item.search?.["sub"]) return currentSub === item.search["sub"];
        return true;
      }
      return item.exact ? currentPath === item.to : currentPath.startsWith(item.to);
    });
    return match?.label ?? "Workspace";
  }, [navGroups, currentPath, currentTab, currentSub, isModerator, isAdministrator]);

  // Map enterprise nav groups into Zapier/Nimble-style top-level icon rail sections
  const railSections = useMemo(() => {
    const byId = new Map(navGroups.map((g) => [g.id, g]));
    const sections: Array<{
      id: string;
      label: string;
      icon: typeof Home;
      groups: typeof navGroups;
      defaultTo: string;
      defaultSearch?: Record<string, string> | undefined;
    }> = [];

    const feedGroup = byId.get("feed");
    if (feedGroup?.items[0]) {
      sections.push({
        id: "feed",
        label: "Feed",
        icon: Home,
        groups: [feedGroup],
        defaultTo: feedGroup.items[0].to,
        defaultSearch: feedGroup.items[0].search,
      });
    }

    const commGroup = byId.get("community");
    if (commGroup?.items[0]) {
      sections.push({
        id: "community",
        label: "Crew",
        icon: Users,
        groups: [commGroup],
        defaultTo: commGroup.items[0].to,
        defaultSearch: commGroup.items[0].search,
      });
    }

    const garageGroup = byId.get("garage");
    const accountGroup = byId.get("account");
    if (garageGroup?.items[0]) {
      sections.push({
        id: "garage",
        label: "Garage",
        icon: Wrench,
        groups: [garageGroup, ...(accountGroup ? [accountGroup] : [])],
        defaultTo: garageGroup.items[0].to,
        defaultSearch: garageGroup.items[0].search,
      });
    }

    const partnerGroup = byId.get("partner");
    if (partnerGroup?.items[0]) {
      sections.push({
        id: "partner",
        label: "Partner",
        icon: ShieldCheck,
        groups: [partnerGroup],
        defaultTo: partnerGroup.items[0].to,
        defaultSearch: partnerGroup.items[0].search,
      });
    }

    const cmsGroups = [
      byId.get("cms-insights"),
      byId.get("cms-content"),
      byId.get("cms-people"),
      byId.get("cms-trust"),
      byId.get("cms-master"),
    ].filter((g): g is NonNullable<typeof g> => Boolean(g));
    if (cmsGroups.length > 0 && cmsGroups[0]?.items[0]) {
      sections.push({
        id: "cms",
        label: "CMS",
        icon: ShieldCheck,
        groups: cmsGroups,
        defaultTo: cmsGroups[0].items[0].to,
        defaultSearch: cmsGroups[0].items[0].search,
      });
    }

    return sections;
  }, [navGroups]);

  const activeRailId = useMemo(() => {
    for (const sec of railSections) {
      const items = flattenNavItems(sec.groups);
      if (items.some((item) => isLeafActive(item))) {
        return sec.id;
      }
    }
    if (currentPath === "/admin" || currentPath === "/analytics" || currentPath === "/trip-records") {
      return "cms";
    }
    if (currentPath.startsWith("/partner/")) return "partner";
    if (currentPath === "/garage" || currentPath.startsWith("/id") || currentPath === "/plans" || currentPath === "/security" || currentPath === "/privacy") {
      return "garage";
    }
    if (currentPath.startsWith("/clubs") || currentPath === "/rides" || currentPath === "/trip-planner" || currentPath === "/messages") {
      return "community";
    }
    return railSections[0]?.id ?? "feed";
  }, [railSections, currentPath, currentTab, currentSub, isModerator, isAdministrator]);

  const activeRailSection = railSections.find((s) => s.id === activeRailId) ?? railSections[0];

  if (!isAuthenticated || currentPath === "/") {
    return <div className="min-h-screen bg-background text-foreground antialiased">{children}</div>;
  }

  const toggleGroup = (id: string) => {
    setExpandedGroups((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const renderNavTree = (onNavigate?: () => void, collapsed = false) => {
    if (collapsed) {
      const flatItems: NavLeafItem[] = navGroups.flatMap((group) =>
        group.items.map((item) =>
          item.children?.[0]
            ? { ...item, ...item.children[0], id: item.id, icon: item.icon, label: item.label }
            : item,
        ),
      );
      return (
        <div className="space-y-1">
          {flatItems.map((item) => {
            const Icon = item.icon;
            const active =
              item.id === "admin-master"
                ? currentPath === "/admin" && currentTab === "master"
                : isLeafActive(item);
            return (
              <Link
                key={item.id}
                to={item.to}
                search={item.search as never}
                onClick={onNavigate}
                title={item.label}
                aria-label={item.label}
                className={cn(
                  "mx-auto flex h-10 w-10 items-center justify-center rounded-lg transition-colors",
                  active
                    ? "bg-primary/14 text-primary border border-primary/30"
                    : "text-muted-foreground hover:bg-secondary hover:text-foreground",
                )}
              >
                <Icon className="size-[18px] shrink-0" />
              </Link>
            );
          })}
        </div>
      );
    }

    return (
      <div className="space-y-4">
        {navGroups.map((group) => {
          const isGroupOpen = expandedGroups[group.id] ?? true;
          return (
            <div key={group.id} className="space-y-1">
              <button
                type="button"
                onClick={() => toggleGroup(group.id)}
                className="flex w-full items-center justify-between px-2.5 py-1 text-[10px] font-bold uppercase tracking-widest text-muted-foreground/85 transition hover:text-foreground"
              >
                <span>{group.label}</span>
                {isGroupOpen ? (
                  <ChevronDown className="size-3" />
                ) : (
                  <ChevronRight className="size-3" />
                )}
              </button>

              {isGroupOpen && (
                <div className="space-y-0.5">
                  {group.items.map((item) => {
                    const Icon = item.icon;
                    if (item.children && item.children.length > 0) {
                      const isSubOpen = expandedGroups[item.id] ?? currentTab === "master";
                      return (
                        <div key={item.id} className="space-y-0.5">
                          <button
                            type="button"
                            onClick={() => toggleGroup(item.id)}
                            className={cn(
                              "flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-[13px] font-medium transition-colors",
                              currentPath === "/admin" && currentTab === "master"
                                ? "bg-primary/12 text-primary font-semibold"
                                : "text-foreground/80 hover:bg-secondary/80 hover:text-foreground",
                            )}
                          >
                            <span className="flex items-center gap-2.5 min-w-0">
                              <Icon className="size-4 shrink-0" />
                              <span className="truncate">{item.label}</span>
                            </span>
                            {isSubOpen ? (
                              <ChevronDown className="size-3.5" />
                            ) : (
                              <ChevronRight className="size-3.5" />
                            )}
                          </button>
                          {isSubOpen && (
                            <div className="ml-4 space-y-0.5 border-l border-border/70 pl-2">
                              {item.children.map((sub) => {
                                const SubIcon = sub.icon;
                                const subActive = isLeafActive(sub);
                                return (
                                  <Link
                                    key={sub.id}
                                    to={sub.to}
                                    search={sub.search as never}
                                    onClick={onNavigate}
                                    className={cn(
                                      "flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors",
                                      subActive
                                        ? "bg-primary/12 text-primary font-semibold"
                                        : "text-muted-foreground hover:bg-secondary/80 hover:text-foreground",
                                    )}
                                  >
                                    <SubIcon className="size-3.5 shrink-0" />
                                    <span className="truncate">{sub.label}</span>
                                  </Link>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      );
                    }

                    const active = isLeafActive(item);
                    return (
                      <Link
                        key={item.id}
                        to={item.to}
                        search={item.search as never}
                        onClick={onNavigate}
                        className={cn(
                          "flex items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-[13px] font-medium transition-colors",
                          active
                            ? "bg-primary/12 text-primary font-semibold"
                            : "text-foreground/80 hover:bg-secondary/80 hover:text-foreground",
                        )}
                      >
                        <Icon
                          className={cn(
                            "size-4 shrink-0",
                            active ? "text-primary" : "text-muted-foreground",
                          )}
                        />
                        <span className="truncate">{item.label}</span>
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    );
  };

  const isDashboardPage =
    currentPath.startsWith("/id") ||
    currentPath.startsWith("/garage") ||
    currentPath === "/rides" ||
    currentPath === "/messages" ||
    currentPath === "/leaderboard" ||
    currentPath === "/analytics" ||
    currentPath === "/trip-records" ||
    currentPath === "/trip-planner" ||
    currentPath.startsWith("/partner/") ||
    currentPath === "/admin";

  const mobileBottomItems = [
    { id: "feed", label: "Feed", to: "/", icon: Home, exact: true },
    { id: "clubs", label: "Community", to: "/clubs", icon: Users },
    { id: "garage", label: "Garage", to: "/garage", icon: Wrench },
    { id: "messages", label: "Social", to: "/messages", icon: MessageSquare },
    { id: "profile", label: "Profile", to: myProfilePath, icon: User },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground antialiased md:flex-row">
      <CommandPalette open={commandOpen} onOpenChange={setCommandOpen} groups={navGroups} />

      {/* Mobile Top App Bar */}
      <header className="sticky top-0 z-40 flex h-14 w-full items-center justify-between border-b border-border bg-background/95 px-3.5 backdrop-blur-md md:hidden">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open Navigation Menu"
            className="rounded-lg border border-border bg-secondary/60 p-2 text-foreground transition hover:bg-secondary"
          >
            <Menu className="size-4" />
          </button>
          <Link to="/" className="flex items-center">
            <Wordmark className="text-xl" />
          </Link>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setCommandOpen(true)}
            aria-label="Quick search"
            className="inline-flex size-8 items-center justify-center rounded-lg border border-border bg-secondary/60 text-foreground"
          >
            <Search className="size-4" />
          </button>
          <NotificationsPopover
            open={mobileNotifOpen}
            onOpenChange={setMobileNotifOpen}
            notifications={notifications}
            unreadCount={unreadCount}
            onMarkAllRead={handleMarkAllRead}
            onClearAll={handleClearAll}
            onOpenNotification={handleOpenNotification}
            onDismissNotification={handleDismissNotification}
            side="bottom"
            align="end"
            trigger={
              <button
                type="button"
                aria-label="Open Notifications"
                className="relative inline-flex size-8 items-center justify-center rounded-lg border border-border bg-secondary/60 text-foreground"
              >
                <Bell className="size-4" />
                {unreadCount > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-primary-foreground">
                    {unreadCount > 99 ? "99+" : unreadCount}
                  </span>
                )}
              </button>
            }
          />
          {user && (
            <Link
              to={myProfilePath}
              className="flex items-center gap-1 rounded-full border border-border bg-secondary/50 py-0.5 pl-0.5 pr-2 text-xs font-medium"
            >
              <RevvAvatar
                src={user.avatar_url}
                name={user.username ?? "Rider"}
                frameCode={user.equipped_frame_code}
                showVerifiedBadge={user.is_verified_profile}
                size={24}
              />
              <span className="max-w-[68px] truncate">@{user.username}</span>
            </Link>
          )}
        </div>
      </header>

      {/* Mobile Drawer Sheet */}
      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent side="left" className="gap-4">
          <div className="flex items-center justify-between border-b border-border pb-3 pr-8">
            <Link to="/" onClick={() => setMobileOpen(false)}>
              <Wordmark className="text-2xl" />
            </Link>
            <LanguageSwitcher compact />

            <button
              type="button"
              onClick={toggleTheme}
              title={`Switch to ${resolvedTheme === "dark" ? "light" : "dark"} mode`}
              aria-label="Toggle theme"
              className="inline-flex size-8 items-center justify-center rounded-lg border border-border bg-background text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
            >
              {resolvedTheme === "dark" ? (
                <Sun className="size-4" />
              ) : (
                <Moon className="size-4" />
              )}
            </button>
          </div>
          <nav className="flex-1 overflow-y-auto pr-1">
            {renderNavTree(() => setMobileOpen(false))}
          </nav>
          {user && (
            <div className="border-t border-border pt-3 space-y-2.5">
              <div className="flex items-center gap-2.5">
                <RevvAvatar
                  src={user.avatar_url}
                  name={user.first_name || user.username || "Rider"}
                  frameCode={user.equipped_frame_code}
                  showVerifiedBadge={user.is_verified_profile}
                  size={34}
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold text-foreground">
                    {user.first_name || user.username}
                  </p>
                  <p className="truncate text-xs text-muted-foreground">@{user.username}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  logout();
                  setMobileOpen(false);
                }}
                className="flex w-full items-center justify-center gap-2 rounded-lg border border-border bg-secondary py-2 text-xs font-semibold text-foreground/85 hover:bg-destructive/15 hover:text-destructive"
              >
                <LogOut className="size-3.5" />
                Sign Out
              </button>
            </div>
          )}
        </SheetContent>
      </Sheet>

      {/* Desktop Two-Rail Workspace Sidebar (Zapier / Nimble inspired) */}
      <aside className="sticky top-0 z-30 hidden h-screen shrink-0 md:flex">
        {/* Rail 1: Slim Primary Icon Rail */}
        <div className="flex w-[68px] flex-col items-center border-r border-border bg-card py-3">
          <Link
            to="/"
            title="REVV Home"
            className="mb-4 flex size-10 items-center justify-center rounded-xl bg-primary/15 text-base font-black text-primary transition hover:bg-primary/25"
          >
            R<span className="text-foreground">.</span>
          </Link>

          <nav aria-label="Primary sections" className="flex flex-1 flex-col items-center gap-1.5">
            {railSections.map((sec) => {
              const Icon = sec.icon;
              const isActive = sec.id === activeRailId;
              return (
                <Link
                  key={sec.id}
                  to={sec.defaultTo}
                  search={sec.defaultSearch as never}
                  onClick={() => {
                    if (!subNavOpen) setSubNavOpen(true);
                  }}
                  title={sec.label}
                  className={cn(
                    "flex w-[52px] flex-col items-center justify-center gap-1 rounded-xl py-2 text-[10px] font-semibold transition-colors",
                    isActive
                      ? "bg-primary text-primary-foreground shadow-sm"
                      : "text-muted-foreground hover:bg-secondary hover:text-foreground",
                  )}
                >
                  <Icon className="size-[18px] shrink-0" />
                  <span className="leading-none">{sec.label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="flex flex-col items-center gap-2 pt-3 border-t border-border/60 w-full">
            {user && (
              <Link to={myProfilePath} title={`@${user.username}`}>
                <RevvAvatar
                  src={user.avatar_url}
                  name={user.username ?? "Rider"}
                  frameCode={user.equipped_frame_code}
                  showVerifiedBadge={user.is_verified_profile}
                  size={34}
                />
              </Link>
            )}
            <button
              type="button"
              onClick={logout}
              title="Sign Out"
              aria-label="Sign Out"
              className="flex size-9 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-destructive/15 hover:text-destructive"
            >
              <LogOut className="size-4" />
            </button>
          </div>
        </div>

        {/* Rail 2: Contextual Sub-Navigation Panel */}
        {subNavOpen && activeRailSection && (
          <div className="flex w-[228px] flex-col border-r border-border bg-card/85 backdrop-blur-xl">
            <div className="flex h-14 items-center justify-between border-b border-border px-4">
              <div className="min-w-0">
                <Link to="/" className="inline-flex items-center transition-opacity hover:opacity-85">
                  <Wordmark className="text-xl" />
                </Link>
              </div>
              <button
                type="button"
                onClick={toggleSubNav}
                title="Collapse menu panel"
                aria-label="Collapse menu panel"
                className="inline-flex size-7 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
              >
                <PanelLeftClose className="size-4" />
              </button>
            </div>

            <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
              {activeRailSection.groups.map((group) => (
                <div key={group.id} className="space-y-1.5">
                  <div className="px-2.5 pb-0.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground/75">
                    {group.label.replace(/^CMS · /, "")}
                  </div>
                  <div className="space-y-0.5">
                    {group.items.map((item) => {
                      const Icon = item.icon;
                      const active = isLeafActive(item);
                      return (
                        <Link
                          key={item.id}
                          to={item.to}
                          search={item.search as never}
                          className={cn(
                            "flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-[13.5px] leading-snug transition-colors",
                            active
                              ? "bg-primary/14 font-semibold text-primary shadow-[inset_0_0_0_1px_color-mix(in_oklab,var(--primary)_22%,transparent)]"
                              : "font-medium text-foreground/80 hover:bg-secondary/80 hover:text-foreground",
                          )}
                        >
                          <Icon
                            className={cn(
                              "size-4 shrink-0",
                              active ? "text-primary" : "text-muted-foreground",
                            )}
                          />
                          <span className="truncate">{item.label}</span>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              ))}
            </nav>

            {user && (
              <div className="border-t border-border bg-secondary/20 px-3 py-2.5">
                <Link
                  to={myProfilePath}
                  className="group flex items-center gap-2.5 rounded-lg p-1 transition hover:bg-secondary/70"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex min-w-0 items-center gap-1 text-xs font-bold text-foreground group-hover:text-primary">
                      <span className="truncate">{user.first_name || user.username}</span>
                      {user.is_verified_profile && <VerifiedCheckBadge size={13} />}
                    </div>
                    <div className="flex min-w-0 items-center gap-1 text-[11px] text-muted-foreground">
                      <span className="truncate">@{user.username}</span>
                      {isAdministrator && (
                        <ShieldCheck className="inline size-3 shrink-0 text-primary" />
                      )}
                    </div>
                  </div>
                </Link>
              </div>
            )}
          </div>
        )}
      </aside>

      {/* Main Content Area + Desktop Sticky Utility Bar */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 hidden h-14 items-center justify-between gap-4 border-b border-border bg-background/90 px-5 backdrop-blur-md md:flex">
          <div className="flex items-center gap-2.5 text-xs text-muted-foreground">
            {!subNavOpen && (
              <button
                type="button"
                onClick={toggleSubNav}
                title="Expand menu panel"
                aria-label="Expand menu panel"
                className="inline-flex size-8 items-center justify-center rounded-lg border border-border bg-secondary/40 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
              >
                <PanelLeftOpen className="size-4" />
              </button>
            )}
            <span className="text-[13px] font-medium text-muted-foreground">
              {activeRailSection?.label ?? "Workspace"}
            </span>
            <ChevronRight className="size-3.5 text-muted-foreground/50" />
            <span className="font-display text-[13.5px] font-bold text-foreground">
              {activeNavLabel}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setCommandOpen(true)}
              className="inline-flex h-8 items-center gap-2 rounded-lg border border-border bg-secondary/50 px-3 text-xs text-muted-foreground transition-colors hover:border-foreground/25 hover:text-foreground"
            >
              <Search className="size-3.5" />
              <span>Quick jump...</span>
              <kbd className="rounded border border-border bg-background px-1.5 py-0.5 text-[10px]">
                ⌘K
              </kbd>
            </button>

            <LanguageSwitcher compact />

            <button
              type="button"
              onClick={toggleTheme}
              title={`Switch to ${resolvedTheme === "dark" ? "light" : "dark"} mode`}
              aria-label="Toggle theme"
              className="inline-flex size-8 items-center justify-center rounded-lg border border-border bg-background text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
            >
              {resolvedTheme === "dark" ? (
                <Sun className="size-4" />
              ) : (
                <Moon className="size-4" />
              )}
            </button>

            <NotificationsPopover
              open={desktopNotifOpen}
              onOpenChange={setDesktopNotifOpen}
              notifications={notifications}
              unreadCount={unreadCount}
              onMarkAllRead={handleMarkAllRead}
              onClearAll={handleClearAll}
              onOpenNotification={handleOpenNotification}
              onDismissNotification={handleDismissNotification}
              side="bottom"
              align="end"
              trigger={
                <button
                  type="button"
                  aria-label="Open Notifications"
                  className="relative inline-flex size-8 items-center justify-center rounded-lg border border-border bg-background text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                >
                  <Bell className="size-4" />
                  {unreadCount > 0 && (
                    <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-primary-foreground">
                      {unreadCount > 99 ? "99+" : unreadCount}
                    </span>
                  )}
                </button>
              }
            />
          </div>
        </header>

        <main className="min-w-0 flex-1 overflow-y-auto pb-20 md:pb-8">
          <div
            className={cn(
              "animate-fade-in",
              isDashboardPage && "mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8",
            )}
          >
            {children}
          </div>
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Mobile Navigation"
        className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-border bg-card/95 backdrop-blur-md md:hidden"
      >
        {mobileBottomItems.map((item) => {
          const Icon = item.icon;
          const active = item.exact
            ? currentPath === item.to
            : item.id === "profile"
              ? currentPath.startsWith("/id")
              : currentPath.startsWith(item.to);
          return (
            <Link
              key={item.id}
              to={item.to}
              className={cn(
                "flex flex-col items-center justify-center gap-0.5 py-2 text-[11px] font-semibold transition",
                active ? "text-primary" : "text-muted-foreground hover:text-foreground",
              )}
            >
              <Icon className="size-4" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
