export interface WhatsAppTextRequest {
  to: string
  text: string
  preview_url?: boolean
}

export interface WhatsAppTemplateRequest {
  to: string
  template_name: string
  language_code?: string
  components?: Record<string, unknown>[]
}

export interface WhatsAppMediaRequest {
  to: string
  media_url: string
  media_type: 'image' | 'video' | 'audio' | 'document'
  caption?: string
}

export interface WhatsAppLocationRequest {
  to: string
  latitude: number
  longitude: number
  name?: string
  address?: string
}

export interface WhatsAppContactRequest {
  to: string
  contacts: Record<string, unknown>[]
}

export interface WhatsAppSendResponse {
  success: boolean
  to?: string
  sent_at?: string
  message_id?: string
  error?: string
}

export interface WhatsAppBulkRequest {
  recipients: string[]
  text: string
  preview_url?: boolean
}

export interface WhatsAppBulkResponse {
  total: number
  success_count: number
  failed_count: number
  results: WhatsAppSendResponse[]
}
