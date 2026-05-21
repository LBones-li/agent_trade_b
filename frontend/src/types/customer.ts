export interface Customer {
  id: number
  username: string
  platform: 'tiktok' | 'instagram' | 'youtube' | 'facebook'
  email?: string
  whatsapp?: string
  phone?: string
  country?: string
  category?: string
  follower_count?: number
  status: 'new' | 'contacted' | 'engaged' | 'converted' | 'lost'
  intent_level?: 'low' | 'medium' | 'high' | 'very_high'
  tags?: string[]
  source_data_json?: Record<string, any>
  created_at: string
  updated_at: string
  last_contacted_at?: string
}

export interface CustomerCreate {
  username: string
  platform: string
  email?: string
  whatsapp?: string
  phone?: string
  country?: string
  category?: string
  follower_count?: number
  source_data_json?: Record<string, any>
}

export interface CustomerUpdate {
  email?: string
  whatsapp?: string
  phone?: string
  country?: string
  category?: string
  status?: string
  intent_level?: string
  tags?: string[]
}

export interface CustomerSearchFilters {
  page?: number
  page_size?: number
  platform?: string
  country?: string
  category?: string
  status?: string
  intent_level?: string
  search?: string
}

export interface CustomerStats {
  total: number
  by_status: Record<string, number>
  by_platform: Record<string, number>
  by_country: Array<{ country: string; count: number }>
  by_intent: Record<string, number>
}

export interface HighIntentLead {
  id: number
  name: string
  username: string
  intent: 'low' | 'medium' | 'high' | 'very_high'
  last_activity: string
}
