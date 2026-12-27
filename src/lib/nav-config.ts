import {
  Activity,
  BarChart3,
  Bell,
  Calendar,
  Compass,
  Crown,
  Database,
  FileText,
  Flag,
  Handshake,
  Home,
  Image as ImageIcon,
  LayoutDashboard,
  LifeBuoy,
  Lock,
  Mail,
  MapPin,
  Megaphone,
  MessageSquare,
  Newspaper,
  PlusCircle,
  Scale,
  Settings,
  ShieldCheck,
  Sliders,
  Smartphone,
  Sparkles,
  Trophy,
  User,
  Users,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import { canAccessAdmin, canAccessPartnerPortal, isAdminRole } from "@/lib/utils";

export interface NavLeafItem {
  id: string;
  label: string;
  to: string;
  search?: Record<string, string>;
  icon: LucideIcon;
  exact?: boolean;
  keywords?: readonly string[];
  children?: NavLeafItem[];
}

export interface EnterpriseNavGroup {
  id: string;
  label: string;
  items: NavLeafItem[];
}

export function buildEnterpriseNavGroups({
  role,
  myProfilePath,
}: {
  role?: string | null | undefined;
  myProfilePath: string;
}): EnterpriseNavGroup[] {
  const isAdmin = isAdminRole(role);
  const canModerate = canAccessAdmin(role);
  const canPartner = canAccessPartnerPortal(role);

  const groups: EnterpriseNavGroup[] = [
    {
      id: "feed",
      label: "Explore & Feed",
      items: [
        {
          id: "home",
          label: "Feed",
          to: "/",
          icon: Home,
          exact: true,
          keywords: ["home", "stream", "posts", "updates"],
        },
        {
          id: "news",
          label: "Newsroom",
          to: "/news",
          icon: FileText,
          keywords: ["articles", "dispatches", "stories"],
        },
        {
          id: "leaderboard",
          label: "Leaderboard",
          to: "/leaderboard",
          icon: Trophy,
          keywords: ["rankings", "riders", "distance"],
        },
      ],
    },
    {
      id: "community",
      label: "Community & Social",
      items: [
        {
          id: "clubs",
          label: "Clubs",
          to: "/clubs",
          icon: Users,
          keywords: ["groups", "crew", "communities"],
        },
        {
          id: "rides",
          label: "Events & Rides",
          to: "/rides",
          icon: Compass,
          keywords: ["events", "trips", "support", "help"],
        },
        {
          id: "trip-planner",
          label: "Trip Planner",
          to: "/trip-planner",
          icon: MapPin,
          keywords: ["route", "itinerary", "checkpoints", "navigate"],
        },
        {
          id: "messages",
          label: "Social & Chats",
          to: "/messages",
          icon: MessageSquare,
          keywords: ["chat", "dm", "inbox", "connections", "discover"],
        },
      ],
    },
    {
      id: "garage",
      label: "Digital Garage & Profile",
      items: [
        {
          id: "garage",
          label: "Digital Garage",
          to: "/garage",
          icon: Wrench,
          keywords: ["bikes", "motorcycles", "maintenance", "service", "odometer"],
        },
        {
          id: "profile",
          label: "My Profile",
          to: myProfilePath,
          icon: User,
          keywords: ["account", "stats", "achievements", "backpack"],
        },
        {
          id: "plans",
          label: "REVV.SHOP & Plans",
          to: "/plans",
          icon: Crown,
          keywords: ["subscription", "tiers", "billing", "cosmetics", "perks"],
        },
      ],
    },
    {
      id: "account",
      label: "Trust & Settings",
      items: [
        {
          id: "security",
          label: "Security",
          to: "/security",
          icon: ShieldCheck,
          keywords: ["safety", "encryption", "iso27001"],
        },
        {
          id: "privacy",
          label: "Privacy & Legal",
          to: "/privacy",
          icon: Lock,
          keywords: ["terms", "gdpr", "compliance", "policy"],
        },
      ],
    },
  ];

  if (canPartner) {
    groups.push({
      id: "partner",
      label: "Partner Portal",
      items: [
        {
          id: "partner-dashboard",
          label: "Partner Overview",
          to: "/partner/dashboard",
          icon: Handshake,
          keywords: ["booking pass", "verify", "partner"],
        },
        {
          id: "partner-create",
          label: "New Program",
          to: "/partner/programs/create",
          icon: PlusCircle,
          keywords: ["create perk", "campaign", "booking pass"],
        },
      ],
    });
  }

  if (canModerate) {
    groups.push({
      id: "cms-insights",
      label: "CMS · Insights & Ops",
      items: [
        {
          id: "admin-overview",
          label: "Overview Dashboard",
          to: "/admin",
          search: { tab: "overview" },
          icon: LayoutDashboard,
          keywords: ["dashboard", "kpi", "metrics"],
        },
        ...(isAdmin
          ? [
              {
                id: "admin-analytics",
                label: "Telemetry & Devices",
                to: "/analytics",
                icon: BarChart3,
                keywords: ["dau", "wau", "mau", "cohorts", "devices", "ios", "android", "login"],
              },
              {
                id: "admin-trips",
                label: "Trip Records",
                to: "/trip-records",
                icon: MapPin,
                keywords: ["rides", "logs", "telemetry"],
              },
              {
                id: "admin-health",
                label: "System Health",
                to: "/admin",
                search: { tab: "maintenance" },
                icon: Activity,
                keywords: ["maintenance", "status", "downtime"],
              },
            ]
          : []),
      ],
    });

    groups.push({
      id: "cms-content",
      label: "CMS · Content & Editorial",
      items: [
        {
          id: "admin-news",
          label: "News CMS",
          to: "/admin",
          search: { tab: "news" },
          icon: Newspaper,
          keywords: ["publish", "editorial", "articles"],
        },
        ...(isAdmin
          ? [
              {
                id: "admin-events",
                label: "Global Events",
                to: "/admin",
                search: { tab: "events" },
                icon: Calendar,
                keywords: ["rally", "beta", "season"],
              },
              {
                id: "admin-banners",
                label: "Top Banners",
                to: "/admin",
                search: { tab: "banners" },
                icon: ImageIcon,
                keywords: ["hero", "promo", "wysiwyg"],
              },
            ]
          : []),
        {
          id: "mod-event-queue",
          label: "Event Review Queue",
          to: "/trip-planner",
          search: { tab: "review" },
          icon: Compass,
          keywords: ["submitted events", "approve"],
        },
        ...(isAdmin
          ? [
              {
                id: "admin-broadcast",
                label: "Push Broadcast",
                to: "/admin",
                search: { tab: "broadcast" },
                icon: Megaphone,
                keywords: ["notification", "push", "fcm"],
              },
            ]
          : []),
      ],
    });
  }

  if (isAdmin) {
    groups.push({
      id: "cms-people",
      label: "CMS · Users & Monetization",
      items: [
        {
          id: "admin-users",
          label: "Users & RBAC",
          to: "/admin",
          search: { tab: "users" },
          icon: Users,
          keywords: ["roles", "permissions", "accounts", "devices"],
        },
        {
          id: "admin-subscriptions",
          label: "Subscriptions & Tiers",
          to: "/admin",
          search: { tab: "subscriptions" },
          icon: Crown,
          keywords: ["billing", "revenue", "paid"],
        },
        {
          id: "admin-cosmetics",
          label: "Cosmetics & Pricing",
          to: "/admin",
          search: { tab: "cosmetics" },
          icon: Sparkles,
          keywords: ["frames", "badges", "shop", "speedometer"],
        },
      ],
    });
  }

  if (canModerate) {
    groups.push({
      id: "cms-trust",
      label: "CMS · Trust & Support",
      items: [
        {
          id: "admin-partners",
          label: "Partner Moderation",
          to: "/admin",
          search: { tab: "partners" },
          icon: Handshake,
          keywords: ["approve", "boost", "programs"],
        },
        ...(isAdmin
          ? [
              {
                id: "admin-reports",
                label: "Reports & Safety",
                to: "/admin",
                search: { tab: "reports" },
                icon: Flag,
                keywords: ["abuse", "moderation", "flagged"],
              },
              {
                id: "admin-support",
                label: "Support Inbox",
                to: "/admin",
                search: { tab: "support" },
                icon: LifeBuoy,
                keywords: ["tickets", "helpdesk"],
              },
              {
                id: "admin-legal",
                label: "Privacy & Legal CMS",
                to: "/admin",
                search: { tab: "legal" },
                icon: Scale,
                keywords: ["policy", "terms", "compliance"],
              },
            ]
          : []),
      ],
    });
  }

  if (isAdmin) {
    groups.push({
      id: "cms-master",
      label: "CMS · Master Data & Config",
      items: [
        {
          id: "master-brands",
          label: "Brands & Models",
          to: "/admin",
          search: { tab: "master", sub: "brands" },
          icon: Wrench,
          keywords: ["motorcycles", "catalog", "garage"],
        },
        {
          id: "master-components",
          label: "Maintenance Components",
          to: "/admin",
          search: { tab: "master", sub: "components" },
          icon: Sliders,
          keywords: ["wear", "intervals", "parts"],
        },
        {
          id: "master-menus",
          label: "App Menus (Mobile)",
          to: "/admin",
          search: { tab: "master", sub: "menus" },
          icon: Smartphone,
          keywords: ["quick actions", "shortcuts", "mobile"],
        },
        {
          id: "master-notifications",
          label: "Notification Templates",
          to: "/admin",
          search: { tab: "master", sub: "notifications" },
          icon: Bell,
          keywords: ["templates", "push"],
        },
        {
          id: "master-emails",
          label: "Email Templates",
          to: "/admin",
          search: { tab: "master", sub: "emails" },
          icon: Mail,
          keywords: ["templates", "otp", "html"],
        },
        {
          id: "master-settings",
          label: "General Settings",
          to: "/admin",
          search: { tab: "master", sub: "settings" },
          icon: Settings,
          keywords: ["config", "quotas", "system"],
        },
        {
          id: "admin-master-hub",
          label: "All Master Data",
          to: "/admin",
          search: { tab: "master", sub: "brands" },
          icon: Database,
          keywords: ["database", "master"],
        },
      ],
    });
  }

  return groups;
}

export function flattenNavItems(groups: readonly EnterpriseNavGroup[]): NavLeafItem[] {
  const flat: NavLeafItem[] = [];
  for (const g of groups) {
    for (const item of g.items) {
      flat.push(item);
      if (item.children) {
        for (const child of item.children) {
          flat.push(child);
        }
      }
    }
  }
  return flat;
}
