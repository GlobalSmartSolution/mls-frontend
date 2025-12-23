export type AnalyticsEventType =
  | "page_view"
  | "search_performed"
  | "filters_changed"
  | "listing_view"
  | "listing_favorited";

export interface AnalyticsEvent {
  id: string;
  eventType: AnalyticsEventType;
  sessionId?: string;
  timestamp?: number | string;
  createdAt?: number | string;
  created_at?: number | string;
  path?: string;
  tenantId?: string;
  payload?: Record<string, any>;
  metadata?: Record<string, unknown>;
}
