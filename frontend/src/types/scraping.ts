export interface ScrapingParams {
  keywords: string[]
  platforms: ('tiktok' | 'instagram' | 'youtube' | 'facebook')[]
  countries: string[]
  min_followers: number
  limit: number
  account_types?: ('creator' | 'brand' | 'mcn' | 'retailer')[]
}

export interface ScrapedCustomer {
  username: string
  platform: string
  follower_count: number
  verified: boolean
  bio?: string
  country?: string
  profile_url?: string
  avatar?: string
  account_type?: string
  email?: string
  whatsapp?: string
  raw_data?: Record<string, unknown>
}

export interface ScrapingResult {
  customers: ScrapedCustomer[]
  total: number
  duplicates_removed: number
  filtered: number
}
