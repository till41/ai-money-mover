
export interface PageContent {
  id: number;
  title: string;
  chapter: string;
  content: string;
  imageUrl?: string;
  videoUrl?: string;
}

export enum AppTab {
  COVER = 'COVER',
  READER = 'READER',
  COCKPIT = 'COCKPIT',
  DIRECTOR = 'DIRECTOR',
  CONSULTANT = 'CONSULTANT'
}

export type SubscriptionStatus = 'ACTIVE' | 'EXPIRED' | 'INACTIVE' | 'PENDING';

export interface UserAccount {
  isActivated: boolean;
  activationDate?: number;
  subscriptionStatus: SubscriptionStatus;
  subscriptionExpiry?: number;
  autoRenew: boolean;
  password?: string;
  profile?: {
    firstName: string;
    lastName: string;
    email: string;
  };
}

export interface GalleryItem {
  id: string;
  mediaId: string;
  audioMediaId?: string;
  prompt: string;
  type: 'image' | 'video' | 'audio' | 'kinetic';
}

export interface InfluencerProfile {
  id: string;
  name: string;
  niche: string;
  age: number | string;
  height: string;
  origin: string;
  hobbies: string;
  traits: string;
  appearance: string;
  voice: string;
  avatarMediaId?: string;
  gallery: GalleryItem[];
  model?: string;
  type?: string;
  vision: {
    backstory: string;
    monetizationGoal: string;
    usp?: string;
    triggers?: string;
    pricing?: string;
  };
  webPresence?: {
    css: string;
    html: string;
    lastGenerated: number;
  };
  whopSetup?: {
    storeName: string;
    tagline: string;
    description: string;
    bannerPrompt: string;
    pricingTiers: {
      name: string;
      price: string;
      features: string[];
    }[];
  };
}

export interface PaymentDetails {
  planId: string;
  price: number | string;
  label: string;
}
