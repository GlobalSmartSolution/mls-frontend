// src/types/listing.ts

export interface ListingAddress {
  streetNumber?: string;
  streetName?: string;
  streetSuffix?: string;
  unitNumber?: string;
  city?: string;
  state?: string;
  zip?: string;
  neighborhood?: string;
  country?: string;
}

export interface ListingDetails {
  propertyType?: string;
  style?: string;
  numBedrooms?: number;
  numBedroomsPlus?: number;
  numBathrooms?: number;
  numBathroomsHalf?: number;
  sqft?: number;
  yearBuilt?: number;
  heating?: string;
  airConditioning?: string;
  exteriorConstruction1?: string;
  exteriorConstruction2?: string;
  flooringType?: string;
  foundationType?: string;
  roofMaterial?: string;
  waterSource?: string;
  sewer?: string;
  patio?: string;
  extras?: string;
  description?: string;
}

export interface ListingCondoFees {
  maintenance?: number;
}

export interface ListingCondominium {
  fees?: ListingCondoFees;
  includes?: string[];
}

export interface ListingLot {
  size?: string;
  area?: number;
  units?: string;
  features?: string;
}

export interface ListingNearby {
  schools?: string[];
  transit?: string[];
  amenities?: string[];
}

export interface ListingRoom {
  description?: string;
  level?: string;
}

export interface ListingAgentBrokerage {
  name?: string;
}

export interface ListingAgent {
  agentId?: string;
  name?: string;
  email?: string;
  phones?: string[];
  brokerage?: ListingAgentBrokerage;
}

export interface ListingOffice {
  brokerageName?: string;
  brokeragePhone?: string;
  brokerageAddress?: string;
}

export interface ListingEstimate {
  value?: number;
  low?: number;
  high?: number;
  confidence?: number; // 0–1
}

export interface ListingTimestamps {
  listingUpdated?: string;
  photosUpdated?: string;
}

export interface ListingImageInsightsSummaryQualityQualitative {
  overall?: string;
}

export interface ListingImageInsightsSummaryQualityQuantitative {
  overall?: number;
}

export interface ListingImageInsightsSummaryQuality {
  qualitative?: ListingImageInsightsSummaryQualityQualitative;
  quantitative?: ListingImageInsightsSummaryQualityQuantitative;
}

export interface ListingImageInsightsSummary {
  quality?: ListingImageInsightsSummaryQuality;
}

export interface ListingImageInsights {
  summary?: ListingImageInsightsSummary;
}

export interface Listing {
  mlsNumber?: string;
  resource?: string;
  class?: string;
  type?: string;
  standardStatus?: string;
  status?: string;
  listPrice?: number;
  originalListPrice?: number;
  listDate?: string;
  simpleDaysOnMarket?: number;
  daysOnMarket?: number;

  address?: ListingAddress;
  details?: ListingDetails;
  condominium?: ListingCondominium;
  lot?: ListingLot;
  nearby?: ListingNearby;
  images?: string[];
  rooms?: ListingRoom[];
  agents?: ListingAgent[];
  office?: ListingOffice;
  estimate?: ListingEstimate;
  timestamps?: ListingTimestamps;
  imageInsights?: ListingImageInsights;

  // Any extra fields Repliers might send
  [key: string]: any;
}

