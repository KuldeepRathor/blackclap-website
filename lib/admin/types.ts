// Mirrors app/modules/admin/schemas.py in blackclap_backend.

export interface Page<T> {
  items: T[];
  total: number;
  page: number;
  page_size: number;
}

export interface Admin {
  id: string;
  email: string;
  name: string;
  last_login_at: string | null;
}

export interface LoginResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
  admin: Admin;
}

export interface DailyCount {
  date: string;
  count: number;
}

export interface Stats {
  users_total: number;
  users_active: number;
  users_banned: number;
  users_deleted: number;
  posts_total: number;
  comments_total: number;
  messages_total: number;
  reports_pending: number;
  signups_daily: DailyCount[];
  posts_daily: DailyCount[];
}

export interface AdminUserItem {
  id: string;
  username: string;
  email: string;
  display_name: string | null;
  avatar_url: string | null;
  is_active: boolean;
  is_banned: boolean;
  created_at: string;
  deleted_at: string | null;
}

export interface AdminUserDetail extends AdminUserItem {
  bio: string | null;
  banned_at: string | null;
  ban_reason: string | null;
  post_count: number;
  follower_count: number;
  following_count: number;
  reports_against: number;
  reports_filed: number;
}

export type ReportStatus = "pending" | "resolved" | "dismissed";
export type TargetType = "user" | "post" | "comment";
export type ResolveAction = "none" | "remove_content" | "ban_user";

export interface AdminReport {
  id: string;
  reporter_id: string;
  reporter_username: string | null;
  target_type: TargetType;
  target_id: string;
  target_preview: string | null;
  target_thumbnail: string | null;
  target_owner_id: string | null;
  target_owner_username: string | null;
  target_removed: boolean;
  reason: string;
  details: string | null;
  status: ReportStatus;
  created_at: string;
  resolved_at: string | null;
  resolved_by_name: string | null;
  resolution_action: string | null;
  admin_note: string | null;
}

export interface AdminPost {
  id: string;
  user_id: string;
  username: string;
  caption: string | null;
  media_type: string;
  thumbnail_url: string | null;
  media_count: number;
  created_at: string;
  deleted_at: string | null;
}

export interface AdminComment {
  id: string;
  post_id: string;
  user_id: string;
  username: string;
  content: string;
  parent_id: string | null;
  created_at: string;
}

export interface AuditLog {
  id: string;
  admin_id: string;
  admin_name: string;
  action: string;
  target_type: string;
  target_id: string;
  details: Record<string, unknown> | null;
  created_at: string;
}

export type ActionResult = { ok: true } | { ok: false; error: string };
