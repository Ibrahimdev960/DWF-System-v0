export type Role =
  | 'ameer'
  | 'finance_secretary'
  | 'field_coordinator'
  | 'committee_member'
  | 'medical_volunteer'
  | 'regional_naib'

export type CampaignStatus = 'active' | 'completed' | 'cancelled'
export type CaseStatus = 'active' | 'completed' | 'closed'
export type TaskStatus = 'pending' | 'in_progress' | 'completed' | 'overdue'
export type DonationChannel = 'easypaisa' | 'bank_transfer' | 'cash' | 'jazzcash'
export type BeneficiaryCategory = 'widow' | 'orphan' | 'sick' | 'laborer' | 'religious_worker' | 'other'
export type BloodGroup = 'A+' | 'A-' | 'B+' | 'B-' | 'AB+' | 'AB-' | 'O+' | 'O-'
export type NotificationType = 'task' | 'campaign' | 'fund' | 'announcement' | 'blood_request'

export interface Database {
  public: {
    Tables: {
      regions: {
        Row: {
          id: string
          name_en: string
          name_ur: string
          created_at: string
        }
        Insert: Omit<Database['public']['Tables']['regions']['Row'], 'id' | 'created_at'>
        Update: Partial<Database['public']['Tables']['regions']['Insert']>
      }
      members: {
        Row: {
          id: string
          full_name_en: string | null
          full_name_ur: string | null
          phone: string
          role: Role
          region_id: string | null
          blood_group: BloodGroup | null
          is_approved: boolean
          avatar_url: string | null
          created_at: string
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['members']['Row'], 'created_at' | 'updated_at'>
        Update: Partial<Database['public']['Tables']['members']['Insert']>
      }
      campaigns: {
        Row: {
          id: string
          title_en: string
          title_ur: string
          description_ur: string | null
          target_families: number
          target_amount_pkr: number
          collected_amount_pkr: number
          families_helped: number
          start_date: string
          end_date: string | null
          status: CampaignStatus
          region_id: string | null
          created_by: string | null
          created_at: string
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['campaigns']['Row'], 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Database['public']['Tables']['campaigns']['Insert']>
      }
      donations: {
        Row: {
          id: string
          campaign_id: string | null
          amount_pkr: number
          channel: DonationChannel
          donor_name: string | null
          donor_phone: string | null
          region_id: string | null
          receipt_number: string
          notes: string | null
          recorded_by: string | null
          donated_at: string
        }
        Insert: Omit<Database['public']['Tables']['donations']['Row'], 'id'>
        Update: Partial<Database['public']['Tables']['donations']['Insert']>
      }
      cases: {
        Row: {
          id: string
          case_code: string
          category: BeneficiaryCategory
          region_id: string | null
          description: string | null
          assigned_to: string | null
          status: CaseStatus
          created_by: string | null
          created_at: string
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['cases']['Row'], 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Database['public']['Tables']['cases']['Insert']>
      }
      distributions: {
        Row: {
          id: string
          case_id: string | null
          campaign_id: string | null
          amount_pkr: number
          region_id: string | null
          distributed_at: string
          notes: string | null
          logged_by: string | null
          created_at: string
        }
        Insert: Omit<Database['public']['Tables']['distributions']['Row'], 'id' | 'created_at'>
        Update: Partial<Database['public']['Tables']['distributions']['Insert']>
      }
      member_tasks: {
        Row: {
          id: string
          title: string
          description: string | null
          assigned_to: string | null
          assigned_by: string | null
          campaign_id: string | null
          due_date: string | null
          status: TaskStatus
          created_at: string
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['member_tasks']['Row'], 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Database['public']['Tables']['member_tasks']['Insert']>
      }
      blood_donors: {
        Row: {
          id: string
          member_id: string | null
          full_name: string
          blood_group: BloodGroup
          phone: string
          region_id: string | null
          is_available: boolean
          last_donated: string | null
          created_at: string
        }
        Insert: Omit<Database['public']['Tables']['blood_donors']['Row'], 'id' | 'created_at'>
        Update: Partial<Database['public']['Tables']['blood_donors']['Insert']>
      }
      notifications: {
        Row: {
          id: string
          recipient_id: string
          title: string
          body: string
          type: NotificationType
          is_read: boolean
          link: string | null
          created_at: string
        }
        Insert: Omit<Database['public']['Tables']['notifications']['Row'], 'id' | 'created_at'>
        Update: Partial<Database['public']['Tables']['notifications']['Insert']>
      }
    }
  }
}
