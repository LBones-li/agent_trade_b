export interface EmailSendRequest {
  to: string
  subject: string
  body: string
  html?: string
  service_type?: 'smtp' | 'gmail' | 'outlook'
}

export interface EmailBulkRecipient {
  email: string
  variables?: Record<string, string>
}

export interface EmailBulkSendRequest {
  recipients: EmailBulkRecipient[]
  subject: string
  body: string
  html?: string
  service_type?: 'smtp' | 'gmail' | 'outlook'
}

export interface EmailSendResponse {
  success: boolean
  to?: string
  sent_at?: string
  error?: string
  message_id?: string
}

export interface EmailBulkResponse {
  total: number
  success_count: number
  failed_count: number
  results: EmailSendResponse[]
}
