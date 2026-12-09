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
      label: "Community & Rides",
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
          label: "Routes & Radar",
          to: "/rides",
          icon: Compass,
          keywords: ["events", "trips", "support", "help"],
        },
        {
          id: "trip-planner",
          label: "Trip Planner",
          to: "/trip-planner",
          icon: MapPin,
          keywords: ["route", "itinerary", "checkpoints"],
        },
        {
          id: "messages",
          label: "Messages",
          to: "/messages",
          icon: MessageSquare,
          keywords: ["chat", "dm", "inbox"],
        },
      ],
    },
    {
      id: "garage",
      label: "Garage & Account",
      items: [
        {
          id: "garage",
          label: "Digital Garage",
          to: "/garage",
          icon: Wrench,
          keywords: ["bikes", "motorcycles", "maintenance", "service"],
        },
        {
          id: "profile",
          label: "My Profile",
          to: myProfilePath,
          icon: User,
          keywords: ["account", "stats", "achievements"],
        },
        {
          id: "plans",
          label: "Plans & Perks",
          to: "/plans",
          icon: Crown,
          keywords: ["subscription", "tiers", "billing"],
        },
        {
          id: "security",
          label: "Security",
          to: "/security",
          icon: ShieldCheck,
          keywords: ["safety", "encryption", "privacy"],
        },
        {
          id: "privacy",
          label: "Privacy & Legal",
          to: "/privacy",
          icon: Lock,
          keywords: ["terms", "gdpr", "compliance"],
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
      id: "editorial",
      label: "Editorial & Moderation",
      items: [
        {
          id: "admin-overview",
          label: "Console Overview",
          to: "/admin",
          search: { tab: "overview" },
          icon: LayoutDashboard,
          keywords: ["dashboard", "kpi", "metrics"],
        },
        {
          id: "admin-news",
          label: "News CMS",
          to: "/admin",
          search: { tab: "news" },
          icon: Newspaper,
          keywords: ["publish", "editorial"],
        },
        {
          id: "admin-partners",
          label: "Partner Moderation",
          to: "/admin",
          search: { tab: "partners" },
          icon: Handshake,
          keywords: ["approve", "boost", "programs"],
        },
        {
          id: "mod-event-queue",
          label: "Event Review Queue",
          to: "/trip-planner",
          search: { tab: "review" },
          icon: Compass,
          keywords: ["submitted events", "approve"],
        },
      ],
    });
  }

  if (isAdmin) {
    groups.push({
      id: "platform",
      label: "Platform Administration",
      items: [
        {
          id: "admin-users",
          label: "Users & RBAC",
          to: "/admin",
          search: { tab: "users" },
          icon: Users,
          keywords: ["roles", "permissions", "accounts"],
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
          keywords: ["frames", "badges", "shop"],
        },
        {
          id: "admin-events",
          label: "Global Events",
          to: "/admin",
          search: { tab: "events" },
          icon: Calendar,
        },
        {
          id: "admin-banners",
          label: "Top Banners",
          to: "/admin",
          search: { tab: "banners" },
          icon: ImageIcon,
          keywords: ["hero", "promo", "wysiwyg"],
        },
        {
          id: "admin-broadcast",
          label: "Push Broadcast",
          to: "/admin",
          search: { tab: "broadcast" },
          icon: Megaphone,
        },
        {
          id: "admin-trips",
          label: "Trip Records",
          to: "/trip-records",
          icon: MapPin,
          keywords: ["rides", "logs", "telemetry"],
        },
        {
          id: "admin-analytics",
          label: "Telemetry Analytics",
          to: "/analytics",
          icon: BarChart3,
          keywords: ["dau", "wau", "mau", "cohorts"],
        },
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
        },
        {
          id: "admin-legal",
          label: "Privacy & Legal CMS",
          to: "/admin",
          search: { tab: "legal" },
          icon: Scale,
        },
        {
          id: "admin-health",
          label: "System Health",
          to: "/admin",
          search: { tab: "maintenance" },
          icon: Activity,
        },
        {
          id: "admin-master",
          label: "Master Data",
          to: "/admin",
          search: { tab: "master", sub: "brands" },
          icon: Database,
          children: [
            {
              id: "master-brands",
              label: "Brands & Models",
              to: "/admin",
              search: { tab: "master", sub: "brands" },
              icon: Wrench,
            },
            {
              id: "master-components",
              label: "Components",
              to: "/admin",
              search: { tab: "master", sub: "components" },
              icon: Sliders,
            },
            {
              id: "master-notifications",
              label: "Notification Templates",
              to: "/admin",
              search: { tab: "master", sub: "notifications" },
              icon: Bell,
            },
            {
              id: "master-emails",
              label: "Email Templates",
              to: "/admin",
              search: { tab: "master", sub: "emails" },
              icon: Mail,
            },
            {
              id: "master-settings",
              label: "General Settings",
              to: "/admin",
              search: { tab: "master", sub: "settings" },
              icon: Settings,
            },
            {
              id: "master-menus",
              label: "App Menus",
              to: "/admin",
              search: { tab: "master", sub: "menus" },
              icon: Settings,
            },
          ],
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
