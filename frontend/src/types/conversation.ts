export interface Conversation {
  id: string
  customer_id: number
  platform: 'email' | 'whatsapp' | 'instagram_dm' | 'tiktok_dm'
  platform_conversation_id?: string
  status: 'active' | 'paused' | 'closed' | 'archived'
  current_intent?: string
  intent_confidence: number
  intent_level?: 'low' | 'medium' | 'high' | 'very_high'
  ai_handled: boolean
  manual_takeover: boolean
  takeover_reason?: string
  tags: string[]
  custom_fields: Record<string, any>
  created_at: string
  updated_at: string
  last_message_at: string
}

export interface Message {
  id: string
  conversation_id: string
  role: 'user' | 'system' | 'assistant'
  content: string
  platform_message_id?: string
  ai_generated: boolean
  intent_detected?: string
  suggested_actions: string[]
  attachments: Attachment[]
  sent_at: string
  read_at: string | null
  failed_at: string | null
  error_message?: string
}

export interface Attachment {
  id: string
  type: 'image' | 'video' | 'document' | 'audio'
  url: string
  name: string
  size: number
  mime_type: string
}

export interface ConversationListItem {
  id: string
  customer_id: number
  customer_name: string
  customer_avatar?: string
  platform: string
  status: string
  last_message: string
  last_message_at: string
  intent_level?: string
  unread_count: number
  awaiting_reply: boolean
  manual_takeover: boolean
}

export interface ConversationStats {
  total: number
  active: number
  high_intent: number
  awaiting_reply: number
  ai_handled: number
  manual_takeovers: number
  avg_response_time: number
}

export interface SendMessageRequest {
  conversation_id: string
  content: string
  attachments?: Attachment[]
}

export interface ConversationSearchFilters {
  platform?: string
  status?: string
  intent_level?: string
  has_unread?: boolean
  date_from?: string
  date_to?: string
  search?: string
}
