import { authRequest } from "./api-core";
import type { BannerFontFamily } from "./api-cosmetics-admin";

export type PartnerProgramCategory =
  "training" | "track_day" | "coaching" | "brand_collab" | "workshop";

export type PartnerGeoScope = "local_radius" | "city" | "country" | "global";

export type PartnerProgramStatus = "PENDING_REVIEW" | "LIVE" | "REJECTED" | "ENDED";

export interface PartnerProgramItem {
  id: string;
  partner_user_id: string;
  partner_name: string;
  category: PartnerProgramCategory | string;
  program_type: "booking_pass" | string;
  title: string;
  subtitle?: string | null;
  description: string;
  banner_url: string;
  font_family: BannerFontFamily | string;
  geo_scope: PartnerGeoScope | string;
  city?: string | null;
  country_code?: string | null;
  center_lat?: number | null;
  center_lng?: number | null;
  radius_km?: number | null;
  currency_code?: string;
  normal_price_amount?: number | null;
  member_price_amount?: number | null;
  normal_price_label?: string | null;
  member_price_label?: string | null;
  action_url?: string | null;
  expires_at: string;
  max_quota?: number | null;
  claimed_count: number;
  impressions_count: number;
  is_boosted: boolean;
  status: PartnerProgramStatus | string;
  rejection_reason?: string | null;
  created_at: string;
  updated_at: string;
  distance_km?: number | null;
  my_pass_code?: string | null;
  my_pass_status?: string | null;
}

export interface PartnerDashboardResponse {
  total_impressions: number;
  total_claims: number;
  verified_redemptions: number;
  active_boosts: number;
  programs: PartnerProgramItem[];
}

export interface CreatePartnerProgramPayload {
  partner_name?: string;
  category: PartnerProgramCategory;
  title: string;
  subtitle?: string | null;
  description: string;
  banner_url: string;
  font_family: BannerFontFamily;
  geo_scope: PartnerGeoScope;
  city?: string | null;
  country_code?: string | null;
  center_lat?: number | null;
  center_lng?: number | null;
  radius_km?: number | null;
  currency_code?: string;
  normal_price_amount?: number | null;
  member_price_amount?: number | null;
  normal_price_label?: string | null;
  member_price_label?: string | null;
  action_url?: string | null;
  expires_at: string;
  max_quota?: number | null;
  is_boosted?: boolean;
}

export interface VerifyPartnerPassResponse {
  pass_id: string;
  pass_code: string;
  program_id: string;
  program_title: string;
  rider_username: string;
  rider_name: string;
  status: string;
  verified_at: string;
}

export async function fetchPartnerDashboard(): Promise<PartnerDashboardResponse> {
  return authRequest<PartnerDashboardResponse>("/partner/dashboard");
}

export async function createPartnerProgram(
  payload: CreatePartnerProgramPayload,
): Promise<PartnerProgramItem> {
  return authRequest<PartnerProgramItem>("/partner/programs", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function verifyPartnerPass(passCode: string): Promise<VerifyPartnerPassResponse> {
  return authRequest<VerifyPartnerPassResponse>("/partner/verify-pass", {
    method: "POST",
    body: JSON.stringify({ pass_code: passCode.trim().toUpperCase() }),
  });
}

export async function fetchAdminPartnerPrograms(status?: string): Promise<PartnerProgramItem[]> {
  const qs = status && status !== "ALL" ? `?status=${encodeURIComponent(status)}` : "";
  return authRequest<PartnerProgramItem[]>(`/admin/partner-programs${qs}`);
}

export async function reviewAdminPartnerProgram(
  id: string,
  payload: {
    status?: PartnerProgramStatus;
    is_boosted?: boolean;
    review_note?: string | null;
    title?: string;
    subtitle?: string | null;
    description?: string;
    normal_price_label?: string | null;
    member_price_label?: string | null;
    external_url?: string | null;
    max_quota?: number | null;
  },
): Promise<PartnerProgramItem> {
  return authRequest<PartnerProgramItem>(
    `/admin/partner-programs/${encodeURIComponent(id)}/review`,
    {
      method: "PATCH",
      body: JSON.stringify(payload),
    },
  );
}
