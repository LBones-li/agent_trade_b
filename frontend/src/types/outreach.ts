export type OutreachStatus = 'pending' | 'scheduled' | 'sent' | 'delivered' | 'opened' | 'replied' | 'failed' | 'bounced'

export interface OutreachLog {
  id: string
  customer_id: number
  channel: 'email' | 'whatsapp'
  status: OutreachStatus
  message_id?: string
  subject?: string
  content: string
  template_id?: string
  account_id?: number
  account_type?: string
  scheduled_at?: string
  sent_at?: string
  delivered_at?: string
  opened_at?: string
  clicked_at?: string
  replied_at?: string
  bounced_at?: string
  error_msg?: string
  retry_count: number
  max_retries: number
  cost: number
  created_at: string
  updated_at: string
}

export interface OutreachCreate {
  customer_id: number
  channel: 'email' | 'whatsapp'
  subject?: string
  content: string
  template_id?: string
  account_id?: number
  scheduled_at?: string
}

export interface OutreachFilters {
  page?: number
  page_size?: number
  customer_id?: number
  channel?: string
  status?: string
}

export interface OutreachStats {
  total: number
  by_status: Record<string, number>
  by_channel: Record<string, number>
}
