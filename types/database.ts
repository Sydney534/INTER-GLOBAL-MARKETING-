export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "17.2"
  }
  public: {
    Tables: {
      platform_financial_transactions: {
        Row: { id:string; transaction_group_id:string; account_type:string; account_user_id:string|null; entry_side:string; amount:number; currency:string; source_type:string; source_id:string|null; status:string; provider:string|null; provider_reference:string|null; description:string|null; metadata:Json; created_at:string; posted_at:string|null }
        Insert: { id?:string; transaction_group_id:string; account_type:string; account_user_id?:string|null; entry_side:string; amount:number; currency:string; source_type:string; source_id?:string|null; status?:string; provider?:string|null; provider_reference?:string|null; description?:string|null; metadata?:Json; created_at?:string; posted_at?:string|null }
        Update: { id?:string; transaction_group_id?:string; account_type?:string; account_user_id?:string|null; entry_side?:string; amount?:number; currency?:string; source_type?:string; source_id?:string|null; status?:string; provider?:string|null; provider_reference?:string|null; description?:string|null; metadata?:Json; created_at?:string; posted_at?:string|null }
        Relationships: []
      }
      platform_audit_logs: {
        Row: { id:string; actor_user_id:string|null; action:string; entity_table:string; entity_id:string; changed_fields:string[]; created_at:string }
        Insert: { id?:string; actor_user_id?:string|null; action:string; entity_table:string; entity_id:string; changed_fields?:string[]; created_at?:string }
        Update: { id?:string; actor_user_id?:string|null; action?:string; entity_table?:string; entity_id?:string; changed_fields?:string[]; created_at?:string }
        Relationships: []
      }
      platform_owners: {
        Row: { user_id: string; created_at: string; note: string }
        Insert: { user_id: string; created_at?: string; note?: string }
        Update: { user_id?: string; created_at?: string; note?: string }
        Relationships: []
      }
      user_memberships: {
        Row: { user_id:string; plan:string; billing_interval:string; status:string; current_period_end:string|null; source:string; provider_reference:string|null; created_at:string; updated_at:string }
        Insert: { user_id:string; plan?:string; billing_interval?:string; status?:string; current_period_end?:string|null; source?:string; provider_reference?:string|null; created_at?:string; updated_at?:string }
        Update: { user_id?:string; plan?:string; billing_interval?:string; status?:string; current_period_end?:string|null; source?:string; provider_reference?:string|null; created_at?:string; updated_at?:string }
        Relationships: []
      }
      user_business_entitlements: {
        Row: { user_id: string; max_businesses: number; status: string; source: string; updated_at: string }
        Insert: { user_id: string; max_businesses?: number; status?: string; source?: string; updated_at?: string }
        Update: { user_id?: string; max_businesses?: number; status?: string; source?: string; updated_at?: string }
        Relationships: []
      }
      business_members: {
        Row: {
          business_id: string
          created_at: string
          id: string
          member_role: Database["public"]["Enums"]["igm_business_member_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          business_id: string
          created_at?: string
          id?: string
          member_role?: Database["public"]["Enums"]["igm_business_member_role"]
          user_id: string
        }
        Update: {
          business_id?: string
          created_at?: string
          id?: string
          member_role?: Database["public"]["Enums"]["igm_business_member_role"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "business_members_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
        ]
      }
      businesses: {
        Row: {
          business_type: string | null
          country_code: string | null
          created_at: string
          description: string | null
          industry: string | null
          city: string | null
          region: string | null
          business_address: string | null
          b2b_directory_visible: boolean
          id: string
          logo_url: string | null
          name: string
          owner_user_id: string
          slug: string
          updated_at: string
          verification_status: string
          website_url: string | null
        }
        ComputedFields: never
        Insert: {
          business_type?: string | null
          country_code?: string | null
          created_at?: string
          description?: string | null
          industry?: string | null
          city?: string | null
          region?: string | null
          business_address?: string | null
          b2b_directory_visible?: boolean
          id?: string
          logo_url?: string | null
          name: string
          owner_user_id: string
          slug: string
          updated_at?: string
          verification_status?: string
          website_url?: string | null
        }
        Update: {
          business_type?: string | null
          country_code?: string | null
          created_at?: string
          description?: string | null
          industry?: string | null
          city?: string | null
          region?: string | null
          business_address?: string | null
          b2b_directory_visible?: boolean
          id?: string
          logo_url?: string | null
          name?: string
          owner_user_id?: string
          slug?: string
          updated_at?: string
          verification_status?: string
          website_url?: string | null
        }
        Relationships: []
      }
      business_verification_reviews: {
        Row: { id:string; business_id:string; actor_user_id:string; action:string; previous_status:string; new_status:string; reason:string|null; created_at:string }
        Insert: { id?:string; business_id:string; actor_user_id:string; action:string; previous_status:string; new_status:string; reason?:string|null; created_at?:string }
        Update: { id?:string; business_id?:string; actor_user_id?:string; action?:string; previous_status?:string; new_status?:string; reason?:string|null; created_at?:string }
        Relationships: [{ foreignKeyName:"business_verification_reviews_business_id_fkey"; columns:["business_id"]; isOneToOne:false; referencedRelation:"businesses"; referencedColumns:["id"] }]
      }
      marketplace_digital_assets: {
        Row: { id:string; listing_id:string; owner_user_id:string; storage_path:string; file_name:string; mime_type:string; file_size_bytes:number; created_at:string }
        Insert: { id?:string; listing_id:string; owner_user_id:string; storage_path:string; file_name:string; mime_type:string; file_size_bytes:number; created_at?:string }
        Update: { id?:string; listing_id?:string; owner_user_id?:string; storage_path?:string; file_name?:string; mime_type?:string; file_size_bytes?:number; created_at?:string }
        Relationships: [{ foreignKeyName:"marketplace_digital_assets_listing_id_fkey"; columns:["listing_id"]; isOneToOne:false; referencedRelation:"marketplace_listings"; referencedColumns:["id"] }]
      }
      igm_media_assets: {
        Row: { id:string; entity_type:string; entity_id:string; owner_user_id:string; storage_path:string; alt_text:string; sort_order:number; is_cover:boolean; created_at:string }
        Insert: { id?:string; entity_type:string; entity_id:string; owner_user_id:string; storage_path:string; alt_text?:string; sort_order?:number; is_cover?:boolean; created_at?:string }
        Update: { id?:string; entity_type?:string; entity_id?:string; owner_user_id?:string; storage_path?:string; alt_text?:string; sort_order?:number; is_cover?:boolean; created_at?:string }
        Relationships: []
      }
      igm_listing_images: {
        Row: { id:string; listing_id:string; owner_user_id:string; storage_path:string; alt_text:string; sort_order:number; is_cover:boolean; created_at:string }
        Insert: { id?:string; listing_id:string; owner_user_id:string; storage_path:string; alt_text?:string; sort_order?:number; is_cover?:boolean; created_at?:string }
        Update: { id?:string; listing_id?:string; owner_user_id?:string; storage_path?:string; alt_text?:string; sort_order?:number; is_cover?:boolean; created_at?:string }
        Relationships: [{ foreignKeyName:"igm_listing_images_listing_id_fkey"; columns:["listing_id"]; isOneToOne:false; referencedRelation:"marketplace_listings"; referencedColumns:["id"] }]
      }
      affiliate_campaigns: {
        Row: { id:string; business_id:string; owner_user_id:string; title:string; description:string; destination_url:string; commission_type:string; commission_value:number; currency:string; attribution_window_days:number; status:string; review_reason:string|null; reviewed_by:string|null; reviewed_at:string|null; starts_at:string|null; ends_at:string|null; created_at:string; updated_at:string }
        Insert: { id?:string; business_id:string; owner_user_id:string; title:string; description:string; destination_url:string; commission_type:string; commission_value:number; currency?:string; attribution_window_days?:number; status?:string; review_reason?:string|null; reviewed_by?:string|null; reviewed_at?:string|null; starts_at?:string|null; ends_at?:string|null; created_at?:string; updated_at?:string }
        Update: { id?:string; business_id?:string; owner_user_id?:string; title?:string; description?:string; destination_url?:string; commission_type?:string; commission_value?:number; currency?:string; attribution_window_days?:number; status?:string; review_reason?:string|null; reviewed_by?:string|null; reviewed_at?:string|null; starts_at?:string|null; ends_at?:string|null; created_at?:string; updated_at?:string }
        Relationships: [{ foreignKeyName:"affiliate_campaigns_business_id_fkey"; columns:["business_id"]; isOneToOne:false; referencedRelation:"businesses"; referencedColumns:["id"] }]
      }
      affiliate_applications: {
        Row: { id:string; campaign_id:string; affiliate_user_id:string; message:string|null; status:string; reviewed_by:string|null; reviewed_at:string|null; created_at:string }
        Insert: { id?:string; campaign_id:string; affiliate_user_id:string; message?:string|null; status?:string; reviewed_by?:string|null; reviewed_at?:string|null; created_at?:string }
        Update: { id?:string; campaign_id?:string; affiliate_user_id?:string; message?:string|null; status?:string; reviewed_by?:string|null; reviewed_at?:string|null; created_at?:string }
        Relationships: [{ foreignKeyName:"affiliate_applications_campaign_id_fkey"; columns:["campaign_id"]; isOneToOne:false; referencedRelation:"affiliate_campaigns"; referencedColumns:["id"] }]
      }
      affiliate_links: {
        Row: { id:string; application_id:string; campaign_id:string; affiliate_user_id:string; code:string; created_at:string }
        Insert: { id?:string; application_id:string; campaign_id:string; affiliate_user_id:string; code:string; created_at?:string }
        Update: { id?:string; application_id?:string; campaign_id?:string; affiliate_user_id?:string; code?:string; created_at?:string }
        Relationships: [{ foreignKeyName:"affiliate_links_campaign_id_fkey"; columns:["campaign_id"]; isOneToOne:false; referencedRelation:"affiliate_campaigns"; referencedColumns:["id"] }]
      }
      affiliate_clicks: {
        Row: { id:string; link_id:string; clicked_at:string }
        Insert: { id?:string; link_id:string; clicked_at?:string }
        Update: { id?:string; link_id?:string; clicked_at?:string }
        Relationships: [{ foreignKeyName:"affiliate_clicks_link_id_fkey"; columns:["link_id"]; isOneToOne:false; referencedRelation:"affiliate_links"; referencedColumns:["id"] }]
      }
      affiliate_conversions: {
        Row: { id:string; link_id:string; campaign_id:string; business_id:string; submitted_by:string; external_reference:string|null; sale_amount:number; currency:string; commission_amount:number; status:string; review_note:string|null; reviewed_by:string|null; reviewed_at:string|null; created_at:string }
        Insert: { id?:string; link_id:string; campaign_id:string; business_id:string; submitted_by:string; external_reference?:string|null; sale_amount:number; currency:string; commission_amount:number; status?:string; review_note?:string|null; reviewed_by?:string|null; reviewed_at?:string|null; created_at?:string }
        Update: { id?:string; link_id?:string; campaign_id?:string; business_id?:string; submitted_by?:string; external_reference?:string|null; sale_amount?:number; currency?:string; commission_amount?:number; status?:string; review_note?:string|null; reviewed_by?:string|null; reviewed_at?:string|null; created_at?:string }
        Relationships: [{ foreignKeyName:"affiliate_conversions_link_id_fkey"; columns:["link_id"]; isOneToOne:false; referencedRelation:"affiliate_links"; referencedColumns:["id"] },{ foreignKeyName:"affiliate_conversions_campaign_id_fkey"; columns:["campaign_id"]; isOneToOne:false; referencedRelation:"affiliate_campaigns"; referencedColumns:["id"] },{ foreignKeyName:"affiliate_conversions_business_id_fkey"; columns:["business_id"]; isOneToOne:false; referencedRelation:"businesses"; referencedColumns:["id"] }]
      }
      marketplace_categories: {
        Row: {
          created_at: string
          id: string
          is_active: boolean
          listing_type: Database["public"]["Enums"]["igm_listing_type"] | null
          name: string
          parent_id: string | null
          slug: string
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_active?: boolean
          listing_type?: Database["public"]["Enums"]["igm_listing_type"] | null
          name: string
          parent_id?: string | null
          slug: string
          sort_order?: number
        }
        Update: {
          created_at?: string
          id?: string
          is_active?: boolean
          listing_type?: Database["public"]["Enums"]["igm_listing_type"] | null
          name?: string
          parent_id?: string | null
          slug?: string
          sort_order?: number
        }
        Relationships: [
          {
            foreignKeyName: "marketplace_categories_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "marketplace_categories"
            referencedColumns: ["id"]
          },
        ]
      }
      marketplace_listings: {
        Row: {
          business_id: string | null
          category_id: string | null
          application_deadline: string | null
          work_mode: string | null
          experience_level: string | null
          required_skills: string[]
          compensation_type: string | null
          country_code: string | null
          created_at: string
          currency: string | null
          description: string | null
          id: string
          is_wholesale: boolean
          minimum_order_quantity: number | null
          wholesale_price: number | null
          wholesale_unit: string | null
          lead_time_days: number | null
          listing_type: Database["public"]["Enums"]["igm_listing_type"]
          owner_user_id: string
          price_amount: number | null
          published_at: string | null
          sku: string | null
          track_inventory: boolean
          stock_quantity: number | null
          low_stock_threshold: number
          storefront_featured: boolean
          slug: string
          status: Database["public"]["Enums"]["igm_listing_status"]
          summary: string | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          business_id?: string | null
          category_id?: string | null
          application_deadline?: string | null
          work_mode?: string | null
          experience_level?: string | null
          required_skills?: string[]
          compensation_type?: string | null
          country_code?: string | null
          created_at?: string
          currency?: string | null
          description?: string | null
          id?: string
          is_wholesale?: boolean
          minimum_order_quantity?: number | null
          wholesale_price?: number | null
          wholesale_unit?: string | null
          lead_time_days?: number | null
          listing_type: Database["public"]["Enums"]["igm_listing_type"]
          owner_user_id: string
          price_amount?: number | null
          published_at?: string | null
          sku?: string | null
          track_inventory?: boolean
          stock_quantity?: number | null
          low_stock_threshold?: number
          storefront_featured?: boolean
          slug: string
          status?: Database["public"]["Enums"]["igm_listing_status"]
          summary?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          business_id?: string | null
          category_id?: string | null
          application_deadline?: string | null
          work_mode?: string | null
          experience_level?: string | null
          required_skills?: string[]
          compensation_type?: string | null
          country_code?: string | null
          created_at?: string
          currency?: string | null
          description?: string | null
          id?: string
          is_wholesale?: boolean
          minimum_order_quantity?: number | null
          wholesale_price?: number | null
          wholesale_unit?: string | null
          lead_time_days?: number | null
          listing_type?: Database["public"]["Enums"]["igm_listing_type"]
          owner_user_id?: string
          price_amount?: number | null
          published_at?: string | null
          sku?: string | null
          track_inventory?: boolean
          stock_quantity?: number | null
          low_stock_threshold?: number
          storefront_featured?: boolean
          slug?: string
          status?: Database["public"]["Enums"]["igm_listing_status"]
          summary?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "marketplace_listings_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "marketplace_listings_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "marketplace_categories"
            referencedColumns: ["id"]
          },
        ]
      }
      freelancer_profiles: {
        Row: { user_id:string; headline:string; professional_summary:string; skills:string[]; categories:string[]; languages:string[]; hourly_rate:number|null; currency:string; availability_status:string; years_experience:number|null; is_published:boolean; created_at:string; updated_at:string }
        Insert: { user_id:string; headline?:string; professional_summary?:string; skills?:string[]; categories?:string[]; languages?:string[]; hourly_rate?:number|null; currency?:string; availability_status?:string; years_experience?:number|null; is_published?:boolean; created_at?:string; updated_at?:string }
        Update: { user_id?:string; headline?:string; professional_summary?:string; skills?:string[]; categories?:string[]; languages?:string[]; hourly_rate?:number|null; currency?:string; availability_status?:string; years_experience?:number|null; is_published?:boolean; created_at?:string; updated_at?:string }
        Relationships: []
      }
      freelancer_portfolio_items: {
        Row: { id:string; freelancer_user_id:string; title:string; description:string; category:string|null; project_url:string|null; completed_at:string|null; display_order:number; is_public:boolean; created_at:string; updated_at:string }
        Insert: { id?:string; freelancer_user_id:string; title:string; description?:string; category?:string|null; project_url?:string|null; completed_at?:string|null; display_order?:number; is_public?:boolean; created_at?:string; updated_at?:string }
        Update: { id?:string; freelancer_user_id?:string; title?:string; description?:string; category?:string|null; project_url?:string|null; completed_at?:string|null; display_order?:number; is_public?:boolean; created_at?:string; updated_at?:string }
        Relationships: []
      }
      freelance_service_packages: {
        Row: { id:string; listing_id:string; tier:string; package_name:string; description:string; price_amount:number; currency:string; delivery_days:number; revisions:number; features:string[]; is_active:boolean; created_at:string; updated_at:string }
        Insert: { id?:string; listing_id:string; tier:string; package_name:string; description?:string; price_amount:number; currency?:string; delivery_days?:number; revisions?:number; features?:string[]; is_active?:boolean; created_at?:string; updated_at?:string }
        Update: { id?:string; listing_id?:string; tier?:string; package_name?:string; description?:string; price_amount?:number; currency?:string; delivery_days?:number; revisions?:number; features?:string[]; is_active?:boolean; created_at?:string; updated_at?:string }
        Relationships: [{ foreignKeyName:"freelance_service_packages_listing_id_fkey"; columns:["listing_id"]; isOneToOne:false; referencedRelation:"marketplace_listings"; referencedColumns:["id"] }]
      }
      freelance_project_updates: {
        Row: { id:string; order_id:string; sender_user_id:string; update_type:string; content:string; attachment_url:string|null; created_at:string }
        Insert: { id?:string; order_id:string; sender_user_id:string; update_type?:string; content:string; attachment_url?:string|null; created_at?:string }
        Update: { id?:string; order_id?:string; sender_user_id?:string; update_type?:string; content?:string; attachment_url?:string|null; created_at?:string }
        Relationships: [{ foreignKeyName:"freelance_project_updates_order_id_fkey"; columns:["order_id"]; isOneToOne:false; referencedRelation:"marketplace_orders"; referencedColumns:["id"] }]
      }
      seller_customer_notes: {
        Row: { id:string; seller_user_id:string; customer_user_id:string; note:string; created_at:string; updated_at:string }
        Insert: { id?:string; seller_user_id:string; customer_user_id:string; note:string; created_at?:string; updated_at?:string }
        Update: { id?:string; seller_user_id?:string; customer_user_id?:string; note?:string; created_at?:string; updated_at?:string }
        Relationships: []
      }
      seller_promotions: {
        Row: { id:string; seller_user_id:string; listing_id:string; name:string; discount_type:string; discount_value:number; starts_at:string; ends_at:string; status:string; created_at:string; updated_at:string }
        Insert: { id?:string; seller_user_id:string; listing_id:string; name:string; discount_type:string; discount_value:number; starts_at?:string; ends_at:string; status?:string; created_at?:string; updated_at?:string }
        Update: { id?:string; seller_user_id?:string; listing_id?:string; name?:string; discount_type?:string; discount_value?:number; starts_at?:string; ends_at?:string; status?:string; created_at?:string; updated_at?:string }
        Relationships: []
      }
      seller_storefront_settings: {
        Row: { user_id:string; display_name:string|null; tagline:string|null; announcement:string|null; updated_at:string }
        Insert: { user_id:string; display_name?:string|null; tagline?:string|null; announcement?:string|null; updated_at?:string }
        Update: { user_id?:string; display_name?:string|null; tagline?:string|null; announcement?:string|null; updated_at?:string }
        Relationships: []
      }
      marketplace_enquiries: {
        Row: { id:string; listing_id:string; buyer_user_id:string; seller_user_id:string; status:string; created_at:string; updated_at:string }
        Insert: { id?:string; listing_id:string; buyer_user_id:string; seller_user_id:string; status?:string; created_at?:string; updated_at?:string }
        Update: { id?:string; listing_id?:string; buyer_user_id?:string; seller_user_id?:string; status?:string; created_at?:string; updated_at?:string }
        Relationships: [{ foreignKeyName:"marketplace_enquiries_listing_id_fkey"; columns:["listing_id"]; isOneToOne:false; referencedRelation:"marketplace_listings"; referencedColumns:["id"] }]
      }
      marketplace_enquiry_messages: {
        Row: { id:string; enquiry_id:string; sender_user_id:string; message:string; created_at:string }
        Insert: { id?:string; enquiry_id:string; sender_user_id:string; message:string; created_at?:string }
        Update: { id?:string; enquiry_id?:string; sender_user_id?:string; message?:string; created_at?:string }
        Relationships: [{ foreignKeyName:"marketplace_enquiry_messages_enquiry_id_fkey"; columns:["enquiry_id"]; isOneToOne:false; referencedRelation:"marketplace_enquiries"; referencedColumns:["id"] }]
      }
      marketplace_orders: {
        Row: { id:string; listing_id:string; buyer_user_id:string; seller_user_id:string; quantity:number; unit_price:number|null; total_amount:number|null; currency:string|null; buyer_note:string|null; status:string; created_at:string; updated_at:string; inventory_deducted_at:string|null; promotion_id:string|null; service_package_id:string|null; shipping_carrier:string|null; tracking_number:string|null; tracking_url:string|null; shipped_at:string|null; delivered_at:string|null; delivery_note:string|null }
        Insert: { id?:string; listing_id:string; buyer_user_id:string; seller_user_id:string; quantity?:number; unit_price?:number|null; total_amount?:number|null; currency?:string|null; buyer_note?:string|null; status?:string; created_at?:string; updated_at?:string; inventory_deducted_at?:string|null; promotion_id?:string|null; service_package_id?:string|null; shipping_carrier?:string|null; tracking_number?:string|null; tracking_url?:string|null; shipped_at?:string|null; delivered_at?:string|null; delivery_note?:string|null }
        Update: { id?:string; listing_id?:string; buyer_user_id?:string; seller_user_id?:string; quantity?:number; unit_price?:number|null; total_amount?:number|null; currency?:string|null; buyer_note?:string|null; status?:string; created_at?:string; updated_at?:string; inventory_deducted_at?:string|null; shipping_carrier?:string|null; tracking_number?:string|null; tracking_url?:string|null; shipped_at?:string|null; delivered_at?:string|null; delivery_note?:string|null }
        Relationships: [{ foreignKeyName:"marketplace_orders_listing_id_fkey"; columns:["listing_id"]; isOneToOne:false; referencedRelation:"marketplace_listings"; referencedColumns:["id"] },{ foreignKeyName:"marketplace_orders_service_package_id_fkey"; columns:["service_package_id"]; isOneToOne:false; referencedRelation:"freelance_service_packages"; referencedColumns:["id"] }]
      }
      inventory_movements: {
        Row: { id:string; listing_id:string; order_id:string|null; actor_user_id:string|null; movement_type:string; quantity_change:number; quantity_after:number; note:string|null; created_at:string }
        Insert: { id?:string; listing_id:string; order_id?:string|null; actor_user_id?:string|null; movement_type:string; quantity_change:number; quantity_after:number; note?:string|null; created_at?:string }
        Update: { id?:string; listing_id?:string; order_id?:string|null; actor_user_id?:string|null; movement_type?:string; quantity_change?:number; quantity_after?:number; note?:string|null; created_at?:string }
        Relationships: []
      }
      igm_service_bookings: {
        Row: { id:string; listing_id:string; provider_user_id:string; customer_user_id:string; requested_start_at:string; requested_end_at:string; proposed_start_at:string|null; timezone:string; service_mode:string; location_text:string|null; customer_note:string; status:string; price_amount:number|null; currency:string|null; completed_at:string|null; created_at:string; updated_at:string }
        Insert: { id?:string; listing_id:string; provider_user_id:string; customer_user_id:string; requested_start_at:string; requested_end_at:string; proposed_start_at?:string|null; timezone?:string; service_mode?:string; location_text?:string|null; customer_note?:string; status?:string; price_amount?:number|null; currency?:string|null; completed_at?:string|null; created_at?:string; updated_at?:string }
        Update: { id?:string; listing_id?:string; provider_user_id?:string; customer_user_id?:string; requested_start_at?:string; requested_end_at?:string; proposed_start_at?:string|null; timezone?:string; service_mode?:string; location_text?:string|null; customer_note?:string; status?:string; price_amount?:number|null; currency?:string|null; completed_at?:string|null; created_at?:string; updated_at?:string }
        Relationships: []
      }
      igm_service_booking_messages: {
        Row: { id:string; booking_id:string; sender_user_id:string; body:string; created_at:string }
        Insert: { id?:string; booking_id:string; sender_user_id:string; body:string; created_at?:string }
        Update: { id?:string; booking_id?:string; sender_user_id?:string; body?:string; created_at?:string }
        Relationships: []
      }
      igm_service_reviews: {
        Row: { id:string; booking_id:string; listing_id:string; provider_user_id:string; customer_user_id:string; rating:number; review_text:string; created_at:string }
        Insert: { id?:string; booking_id:string; listing_id:string; provider_user_id:string; customer_user_id:string; rating:number; review_text:string; created_at?:string }
        Update: { id?:string; booking_id?:string; listing_id?:string; provider_user_id?:string; customer_user_id?:string; rating?:number; review_text?:string; created_at?:string }
        Relationships: []
      }
      marketplace_reviews: {
        Row: { id:string; order_id:string; listing_id:string; buyer_user_id:string; seller_user_id:string; rating:number; review_text:string; created_at:string }
        Insert: { id?:string; order_id:string; listing_id:string; buyer_user_id:string; seller_user_id:string; rating:number; review_text:string; created_at?:string }
        Update: { id?:string; order_id?:string; listing_id?:string; buyer_user_id?:string; seller_user_id?:string; rating?:number; review_text?:string; created_at?:string }
        Relationships: []
      }
      notifications: {
        Row: { id:string; user_id:string; actor_user_id:string|null; notification_type:string; title:string; body:string; target_url:string; is_read:boolean; created_at:string }
        Insert: { id?:string; user_id:string; actor_user_id?:string|null; notification_type:string; title:string; body:string; target_url?:string; is_read?:boolean; created_at?:string }
        Update: { id?:string; user_id?:string; actor_user_id?:string|null; notification_type?:string; title?:string; body?:string; target_url?:string; is_read?:boolean; created_at?:string }
        Relationships: []
      }
      opportunity_applications: {
        Row: {
          applicant_user_id: string
          created_at: string
          currency: string | null
          id: string
          listing_id: string
          message: string
          proposed_amount: number | null
          status: Database["public"]["Enums"]["igm_application_status"]
          updated_at: string
        }
        Insert: {
          applicant_user_id: string
          created_at?: string
          currency?: string | null
          id?: string
          listing_id: string
          message: string
          proposed_amount?: number | null
          status?: Database["public"]["Enums"]["igm_application_status"]
          updated_at?: string
        }
        Update: {
          applicant_user_id?: string
          created_at?: string
          currency?: string | null
          id?: string
          listing_id?: string
          message?: string
          proposed_amount?: number | null
          status?: Database["public"]["Enums"]["igm_application_status"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "opportunity_applications_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "marketplace_listings"
            referencedColumns: ["id"]
          },
        ]
      }
      user_opportunity_preferences: {
        Row: { user_id:string; preferred_types:string[]; skills:string[]; keywords:string[]; updated_at:string }
        Insert: { user_id:string; preferred_types?:string[]; skills?:string[]; keywords?:string[]; updated_at?:string }
        Update: { user_id?:string; preferred_types?:string[]; skills?:string[]; keywords?:string[]; updated_at?:string }
        Relationships: []
      }
      saved_opportunities: {
        Row: { id:string; user_id:string; listing_id:string; created_at:string }
        Insert: { id?:string; user_id:string; listing_id:string; created_at?:string }
        Update: { id?:string; user_id?:string; listing_id?:string; created_at?:string }
        Relationships: [{ foreignKeyName:"saved_opportunities_listing_id_fkey"; columns:["listing_id"]; isOneToOne:false; referencedRelation:"marketplace_listings"; referencedColumns:["id"] }]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          bio: string | null
          country_code: string | null
          created_at: string
          date_of_birth: string | null
          privacy_settings: Json
          date_format: string
          full_name: string
          id: string
          number_format: string
          preferred_currency: string
          preferred_language: string
          time_format: string
          timezone: string
          updated_at: string
          username: string | null
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          bio?: string | null
          country_code?: string | null
          created_at?: string
          date_of_birth?: string | null
          privacy_settings?: Json
          date_format?: string
          full_name?: string
          id: string
          number_format?: string
          preferred_currency?: string
          preferred_language?: string
          time_format?: string
          timezone?: string
          updated_at?: string
          username?: string | null
        }
        Update: {
          avatar_url?: string | null
          bio?: string | null
          country_code?: string | null
          created_at?: string
          date_of_birth?: string | null
          privacy_settings?: Json
          date_format?: string
          full_name?: string
          id?: string
          number_format?: string
          preferred_currency?: string
          preferred_language?: string
          time_format?: string
          timezone?: string
          updated_at?: string
          username?: string | null
        }
        Relationships: []
      }
      account_lifecycle_requests: {
        Row: { id: string; user_id: string; request_type: string; status: string; reason: string | null; created_at: string; reviewed_at: string | null; reviewed_by: string | null }
        Insert: { id?: string; user_id: string; request_type: string; status?: string; reason?: string | null; created_at?: string; reviewed_at?: string | null; reviewed_by?: string | null }
        Update: { id?: string; user_id?: string; request_type?: string; status?: string; reason?: string | null; created_at?: string; reviewed_at?: string | null; reviewed_by?: string | null }
        Relationships: []
      }
      role_requests: {
        Row: {
          created_at: string
          id: string
          note: string | null
          requested_role: Database["public"]["Enums"]["igm_role"]
          reviewed_at: string | null
          reviewed_by: string | null
          status: Database["public"]["Enums"]["igm_membership_status"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          note?: string | null
          requested_role: Database["public"]["Enums"]["igm_role"]
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: Database["public"]["Enums"]["igm_membership_status"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          note?: string | null
          requested_role?: Database["public"]["Enums"]["igm_role"]
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: Database["public"]["Enums"]["igm_membership_status"]
          user_id?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          granted_at: string | null
          granted_by: string | null
          id: string
          role: Database["public"]["Enums"]["igm_role"]
          status: Database["public"]["Enums"]["igm_membership_status"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          granted_at?: string | null
          granted_by?: string | null
          id?: string
          role: Database["public"]["Enums"]["igm_role"]
          status?: Database["public"]["Enums"]["igm_membership_status"]
          user_id: string
        }
        Update: {
          created_at?: string
          granted_at?: string | null
          granted_by?: string | null
          id?: string
          role?: Database["public"]["Enums"]["igm_role"]
          status?: Database["public"]["Enums"]["igm_membership_status"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      public_member_profiles: {
        Row: { id: string; username: string | null; full_name: string | null; avatar_url: string | null; country_code: string | null; bio: string | null; created_at: string }
        Relationships: []
      }
      public_seller_storefronts: {
        Row: { user_id:string; display_name:string|null; tagline:string|null; announcement:string|null; updated_at:string }
        Relationships: []
      }
    }
    Functions: {
      igm_effective_membership_plan: { Args: { p_user_id?:string }; Returns:string }
      owner_set_member_plan: { Args: { p_user_id:string; p_plan:string; p_status?:string; p_billing_interval?:string; p_period_end?:string|null; p_provider_reference?:string|null }; Returns:undefined }
      submit_affiliate_conversion: { Args:{p_link_id:string;p_sale_amount:number;p_currency:string;p_external_reference?:string|null}; Returns:string }
      review_affiliate_application: { Args:{p_application_id:string;p_action:string}; Returns:string }
      record_affiliate_click: { Args:{p_code:string}; Returns:string }
      owner_review_affiliate_campaign: { Args:{p_campaign_id:string;p_action:string;p_reason?:string|null}; Returns:string }
      review_affiliate_conversion: { Args:{p_conversion_id:string;p_action:string;p_note?:string|null}; Returns:string }
      post_igm_financial_transaction: { Args: { p_entries: Json }; Returns: string }
      calculate_igm_commission: { Args: { p_gross_amount: number; p_rate_bps: number }; Returns: { platform_fee:number; seller_net:number }[] }
      owner_review_role_request: { Args: { p_request_id: string; p_approve: boolean }; Returns: undefined }
      owner_review_business_verification: { Args: { p_business_id:string; p_action:string; p_reason?:string|null }; Returns:string }
      owner_set_business_badge_tier: { Args: { p_business_id:string; p_badge_tier:string }; Returns:undefined }
      owner_review_marketplace_listing: { Args: { p_listing_id:string; p_action:string }; Returns:string }
      create_igm_service_booking: { Args: { p_listing_id:string; p_start_at:string; p_end_at:string; p_timezone:string; p_service_mode:string; p_location_text:string|null; p_customer_note:string }; Returns:string }
      update_igm_service_booking: { Args: { p_booking_id:string; p_action:string; p_proposed_start_at?:string|null }; Returns:string }
      create_marketplace_enquiry: { Args: { p_listing_id:string; p_message:string }; Returns:string }
      create_marketplace_order: { Args: { p_listing_id:string; p_quantity?:number; p_buyer_note?:string|null }; Returns:string }
      create_freelance_service_order: { Args: { p_package_id:string; p_buyer_note?:string|null }; Returns:string }
      update_marketplace_order_status: { Args: { p_order_id:string; p_action:string }; Returns:string }
      create_marketplace_review: { Args: { p_order_id:string; p_rating:number; p_review_text:string }; Returns:string }
      update_individual_listing_inventory: { Args: { p_listing_id:string; p_track_inventory:boolean; p_stock_quantity:number|null; p_sku:string|null; p_low_stock_threshold?:number }; Returns:undefined }
      add_marketplace_shipment: { Args: { p_order_id:string; p_shipping_carrier:string; p_tracking_number:string; p_tracking_url?:string|null; p_delivery_note?:string|null }; Returns:undefined }
      confirm_marketplace_delivery: { Args: { p_order_id:string }; Returns:string }
    }
    Enums: {
      igm_business_member_role: "owner" | "admin" | "manager" | "staff"
      igm_listing_status:
        | "draft"
        | "pending_review"
        | "active"
        | "paused"
        | "closed"
        | "rejected"
      igm_listing_type:
        | "product"
        | "digital_product"
        | "service"
        | "freelance_project"
        | "paid_task"
        | "job"
        | "business_opportunity"
      igm_application_status: "pending" | "reviewing" | "accepted" | "rejected" | "withdrawn" | "completed"
      igm_membership_status: "pending" | "active" | "suspended" | "rejected"
      igm_role:
        | "individual"
        | "freelancer"
        | "seller"
        | "affiliate"
        | "business"
        | "creator"
        | "admin"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      igm_business_member_role: ["owner", "admin", "manager", "staff"],
      igm_listing_status: [
        "draft",
        "pending_review",
        "active",
        "paused",
        "closed",
        "rejected",
      ],
      igm_listing_type: [
        "product",
        "digital_product",
        "service",
        "freelance_project",
        "paid_task",
        "job",
        "business_opportunity",
      ],
      igm_application_status: ["pending", "reviewing", "accepted", "rejected", "withdrawn", "completed"],
      igm_membership_status: ["pending", "active", "suspended", "rejected"],
      igm_role: [
        "individual",
        "freelancer",
        "seller",
        "affiliate",
        "business",
        "creator",
        "admin",
      ],
    },
  },
} as const
