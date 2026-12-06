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
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      activity_logs: {
        Row: {
          action: string
          created_at: string
          details: Json | null
          entity_id: string | null
          entity_type: string | null
          id: string
          user_email: string | null
          user_id: string | null
          user_role: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          created_at?: string
          details?: Json | null
          entity_id?: string | null
          entity_type?: string | null
          id?: string
          user_email?: string | null
          user_id?: string | null
          user_role?: string | null
        }
        Update: {
          action?: string
          created_at?: string
          details?: Json | null
          entity_id?: string | null
          entity_type?: string | null
          id?: string
          user_email?: string | null
          user_id?: string | null
          user_role?: string | null
        }
        Relationships: []
      }
      admin_notifications: {
        Row: {
          created_at: string
          id: string
          is_read: boolean
          message: string
          order_id: string | null
          priority: string | null
          read_at: string | null
          rider_id: string | null
          title: string
          type: string
          vendor_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_read?: boolean
          message: string
          order_id?: string | null
          priority?: string | null
          read_at?: string | null
          rider_id?: string | null
          title: string
          type?: string
          vendor_id?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          is_read?: boolean
          message?: string
          order_id?: string | null
          priority?: string | null
          read_at?: string | null
          rider_id?: string | null
          title?: string
          type?: string
          vendor_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "admin_notifications_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "admin_notifications_rider_id_fkey"
            columns: ["rider_id"]
            isOneToOne: false
            referencedRelation: "vendors"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "admin_notifications_vendor_id_fkey"
            columns: ["vendor_id"]
            isOneToOne: false
            referencedRelation: "vendors"
            referencedColumns: ["id"]
          },
        ]
      }
      category_images: {
        Row: {
          category: string
          created_at: string
          description: string | null
          id: string
          image_url: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category: string
          created_at?: string
          description?: string | null
          id?: string
          image_url: string
          updated_at?: string
        }
        Update: {
          category?: string
          created_at?: string
          description?: string | null
          id?: string
          image_url?: string
          updated_at?: string
        }
        Relationships: []
      }
      customer_loyalty: {
        Row: {
          birthday: string | null
          birthday_reward_sent_year: number | null
          created_at: string
          customer_name: string | null
          id: string
          phone: string
          tier: string
          total_orders: number
          total_points: number
          total_spent: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          birthday?: string | null
          birthday_reward_sent_year?: number | null
          created_at?: string
          customer_name?: string | null
          id?: string
          phone: string
          tier?: string
          total_orders?: number
          total_points?: number
          total_spent?: number
          updated_at?: string
        }
        Update: {
          birthday?: string | null
          birthday_reward_sent_year?: number | null
          created_at?: string
          customer_name?: string | null
          id?: string
          phone?: string
          tier?: string
          total_orders?: number
          total_points?: number
          total_spent?: number
          updated_at?: string
        }
        Relationships: []
      }
      customer_reviews: {
        Row: {
          created_at: string | null
          customer_name: string | null
          customer_phone: string
          id: string
          is_approved: boolean | null
          is_verified: boolean | null
          order_id: string | null
          product_id: string | null
          rating: number
          review_text: string | null
          updated_at: string | null
          vendor_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          customer_name?: string | null
          customer_phone: string
          id?: string
          is_approved?: boolean | null
          is_verified?: boolean | null
          order_id?: string | null
          product_id?: string | null
          rating: number
          review_text?: string | null
          updated_at?: string | null
          vendor_id?: string | null
        }
        Update: {
          created_at?: string | null
          customer_name?: string | null
          customer_phone?: string
          id?: string
          is_approved?: boolean | null
          is_verified?: boolean | null
          order_id?: string | null
          product_id?: string | null
          rating?: number
          review_text?: string | null
          updated_at?: string | null
          vendor_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "customer_reviews_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "customer_reviews_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "vendor_products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "customer_reviews_vendor_id_fkey"
            columns: ["vendor_id"]
            isOneToOne: false
            referencedRelation: "vendors"
            referencedColumns: ["id"]
          },
        ]
      }
      delivery_assignments: {
        Row: {
          assigned_at: string | null
          created_at: string | null
          customer_phone: string | null
          delivered_at: string | null
          delivery_location: string | null
          id: string
          notes: string | null
          order_id: string
          picked_up_at: string | null
          pickup_location: string | null
          rider_id: string | null
          status: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          assigned_at?: string | null
          created_at?: string | null
          customer_phone?: string | null
          delivered_at?: string | null
          delivery_location?: string | null
          id?: string
          notes?: string | null
          order_id: string
          picked_up_at?: string | null
          pickup_location?: string | null
          rider_id?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Update: {
          assigned_at?: string | null
          created_at?: string | null
          customer_phone?: string | null
          delivered_at?: string | null
          delivery_location?: string | null
          id?: string
          notes?: string | null
          order_id?: string
          picked_up_at?: string | null
          pickup_location?: string | null
          rider_id?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "delivery_assignments_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "delivery_assignments_rider_id_fkey"
            columns: ["rider_id"]
            isOneToOne: false
            referencedRelation: "vendors"
            referencedColumns: ["id"]
          },
        ]
      }
      delivery_tracking: {
        Row: {
          archived_at: string | null
          created_at: string
          delivery_location: string | null
          driver_name: string | null
          driver_phone: string | null
          estimated_arrival: string | null
          id: string
          is_archived: boolean | null
          latitude: number | null
          longitude: number | null
          notes: string | null
          order_id: string
          pickup_location: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          archived_at?: string | null
          created_at?: string
          delivery_location?: string | null
          driver_name?: string | null
          driver_phone?: string | null
          estimated_arrival?: string | null
          id?: string
          is_archived?: boolean | null
          latitude?: number | null
          longitude?: number | null
          notes?: string | null
          order_id: string
          pickup_location?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          archived_at?: string | null
          created_at?: string
          delivery_location?: string | null
          driver_name?: string | null
          driver_phone?: string | null
          estimated_arrival?: string | null
          id?: string
          is_archived?: boolean | null
          latitude?: number | null
          longitude?: number | null
          notes?: string | null
          order_id?: string
          pickup_location?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "delivery_tracking_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      home_service_payments: {
        Row: {
          amount: number
          checkout_request_id: string | null
          created_at: string
          id: string
          merchant_request_id: string | null
          phone_number: string
          platform_commission: number
          request_id: string
          result_code: string | null
          result_desc: string | null
          status: string
          transaction_code: string | null
          updated_at: string
          worker_id: string | null
          worker_paid: boolean | null
          worker_paid_at: string | null
          worker_payout: number
        }
        ComputedFields: never
        Insert: {
          amount: number
          checkout_request_id?: string | null
          created_at?: string
          id?: string
          merchant_request_id?: string | null
          phone_number: string
          platform_commission?: number
          request_id: string
          result_code?: string | null
          result_desc?: string | null
          status?: string
          transaction_code?: string | null
          updated_at?: string
          worker_id?: string | null
          worker_paid?: boolean | null
          worker_paid_at?: string | null
          worker_payout?: number
        }
        Update: {
          amount?: number
          checkout_request_id?: string | null
          created_at?: string
          id?: string
          merchant_request_id?: string | null
          phone_number?: string
          platform_commission?: number
          request_id?: string
          result_code?: string | null
          result_desc?: string | null
          status?: string
          transaction_code?: string | null
          updated_at?: string
          worker_id?: string | null
          worker_paid?: boolean | null
          worker_paid_at?: string | null
          worker_payout?: number
        }
        Relationships: [
          {
            foreignKeyName: "home_service_payments_request_id_fkey"
            columns: ["request_id"]
            isOneToOne: false
            referencedRelation: "home_service_requests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "home_service_payments_worker_id_fkey"
            columns: ["worker_id"]
            isOneToOne: false
            referencedRelation: "home_workers"
            referencedColumns: ["id"]
          },
        ]
      }
      home_service_requests: {
        Row: {
          accepted_at: string | null
          budget: number | null
          cancelled_at: string | null
          client_name: string
          client_phone: string
          client_user_id: string | null
          completed_at: string | null
          created_at: string
          description: string | null
          final_amount: number | null
          id: string
          location: string
          mpesa_transaction_code: string | null
          notes: string | null
          payment_method: string
          payment_status: string
          request_number: string
          scheduled_date: string
          scheduled_time: string | null
          service_type: string
          started_at: string | null
          status: string
          updated_at: string
          worker_id: string | null
        }
        ComputedFields: never
        Insert: {
          accepted_at?: string | null
          budget?: number | null
          cancelled_at?: string | null
          client_name: string
          client_phone: string
          client_user_id?: string | null
          completed_at?: string | null
          created_at?: string
          description?: string | null
          final_amount?: number | null
          id?: string
          location: string
          mpesa_transaction_code?: string | null
          notes?: string | null
          payment_method?: string
          payment_status?: string
          request_number?: string
          scheduled_date: string
          scheduled_time?: string | null
          service_type: string
          started_at?: string | null
          status?: string
          updated_at?: string
          worker_id?: string | null
        }
        Update: {
          accepted_at?: string | null
          budget?: number | null
          cancelled_at?: string | null
          client_name?: string
          client_phone?: string
          client_user_id?: string | null
          completed_at?: string | null
          created_at?: string
          description?: string | null
          final_amount?: number | null
          id?: string
          location?: string
          mpesa_transaction_code?: string | null
          notes?: string | null
          payment_method?: string
          payment_status?: string
          request_number?: string
          scheduled_date?: string
          scheduled_time?: string | null
          service_type?: string
          started_at?: string | null
          status?: string
          updated_at?: string
          worker_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "home_service_requests_worker_id_fkey"
            columns: ["worker_id"]
            isOneToOne: false
            referencedRelation: "home_workers"
            referencedColumns: ["id"]
          },
        ]
      }
      home_service_reviews: {
        Row: {
          client_name: string | null
          client_phone: string
          created_at: string
          id: string
          is_approved: boolean | null
          rating: number
          request_id: string | null
          review_text: string | null
          worker_id: string
        }
        ComputedFields: never
        Insert: {
          client_name?: string | null
          client_phone: string
          created_at?: string
          id?: string
          is_approved?: boolean | null
          rating: number
          request_id?: string | null
          review_text?: string | null
          worker_id: string
        }
        Update: {
          client_name?: string | null
          client_phone?: string
          created_at?: string
          id?: string
          is_approved?: boolean | null
          rating?: number
          request_id?: string | null
          review_text?: string | null
          worker_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "home_service_reviews_request_id_fkey"
            columns: ["request_id"]
            isOneToOne: false
            referencedRelation: "home_service_requests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "home_service_reviews_worker_id_fkey"
            columns: ["worker_id"]
            isOneToOne: false
            referencedRelation: "home_workers"
            referencedColumns: ["id"]
          },
        ]
      }
      home_workers: {
        Row: {
          approval_status: string
          availability: string
          avatar_url: string | null
          average_rating: number
          bio: string | null
          created_at: string
          email: string | null
          full_name: string
          id: string
          id_number: string | null
          is_active: boolean
          is_verified: boolean
          location: string
          phone: string
          skills: string[]
          total_earnings: number
          total_jobs: number
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          approval_status?: string
          availability?: string
          avatar_url?: string | null
          average_rating?: number
          bio?: string | null
          created_at?: string
          email?: string | null
          full_name: string
          id?: string
          id_number?: string | null
          is_active?: boolean
          is_verified?: boolean
          location: string
          phone: string
          skills?: string[]
          total_earnings?: number
          total_jobs?: number
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          approval_status?: string
          availability?: string
          avatar_url?: string | null
          average_rating?: number
          bio?: string | null
          created_at?: string
          email?: string | null
          full_name?: string
          id?: string
          id_number?: string | null
          is_active?: boolean
          is_verified?: boolean
          location?: string
          phone?: string
          skills?: string[]
          total_earnings?: number
          total_jobs?: number
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      messages: {
        Row: {
          created_at: string
          id: string
          is_read: boolean | null
          message: string
          message_type: string | null
          receiver_id: string | null
          related_order_id: string | null
          sender_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_read?: boolean | null
          message: string
          message_type?: string | null
          receiver_id?: string | null
          related_order_id?: string | null
          sender_id: string
        }
        Update: {
          created_at?: string
          id?: string
          is_read?: boolean | null
          message?: string
          message_type?: string | null
          receiver_id?: string | null
          related_order_id?: string | null
          sender_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "messages_related_order_id_fkey"
            columns: ["related_order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      mpesa_payments: {
        Row: {
          amount: number
          checkout_request_id: string | null
          created_at: string
          id: string
          merchant_request_id: string | null
          order_id: string
          phone_number: string
          raw_response: Json | null
          result_code: string | null
          result_desc: string | null
          status: string
          transaction_code: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          checkout_request_id?: string | null
          created_at?: string
          id?: string
          merchant_request_id?: string | null
          order_id: string
          phone_number: string
          raw_response?: Json | null
          result_code?: string | null
          result_desc?: string | null
          status?: string
          transaction_code: string
          updated_at?: string
        }
        Update: {
          amount?: number
          checkout_request_id?: string | null
          created_at?: string
          id?: string
          merchant_request_id?: string | null
          order_id?: string
          phone_number?: string
          raw_response?: Json | null
          result_code?: string | null
          result_desc?: string | null
          status?: string
          transaction_code?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "mpesa_payments_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      notification_config: {
        Row: {
          id: string
          interval_minutes: number
          is_enabled: boolean | null
          max_attempts: number
          reminder_type: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          interval_minutes?: number
          is_enabled?: boolean | null
          max_attempts?: number
          reminder_type: string
          updated_at?: string
        }
        Update: {
          id?: string
          interval_minutes?: number
          is_enabled?: boolean | null
          max_attempts?: number
          reminder_type?: string
          updated_at?: string
        }
        Relationships: []
      }
      notification_reminders: {
        Row: {
          attempts_made: number | null
          created_at: string
          id: string
          interval_minutes: number
          max_attempts: number
          recipient_role: string
          recipient_user_id: string | null
          related_order_id: string | null
          related_request_id: string | null
          reminder_type: string
          scheduled_for: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          attempts_made?: number | null
          created_at?: string
          id?: string
          interval_minutes?: number
          max_attempts?: number
          recipient_role: string
          recipient_user_id?: string | null
          related_order_id?: string | null
          related_request_id?: string | null
          reminder_type: string
          scheduled_for: string
          status?: string
          updated_at?: string
        }
        Update: {
          attempts_made?: number | null
          created_at?: string
          id?: string
          interval_minutes?: number
          max_attempts?: number
          recipient_role?: string
          recipient_user_id?: string | null
          related_order_id?: string | null
          related_request_id?: string | null
          reminder_type?: string
          scheduled_for?: string
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      notification_settings: {
        Row: {
          id: string
          in_app_enabled: boolean | null
          muted_until: string | null
          push_enabled: boolean | null
          sms_enabled: boolean | null
          sound_priority: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          in_app_enabled?: boolean | null
          muted_until?: string | null
          push_enabled?: boolean | null
          sms_enabled?: boolean | null
          sound_priority?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          id?: string
          in_app_enabled?: boolean | null
          muted_until?: string | null
          push_enabled?: boolean | null
          sms_enabled?: boolean | null
          sound_priority?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      notifications: {
        Row: {
          body: string
          category: string
          channels_attempted: string[] | null
          created_at: string
          deep_link: string | null
          error_message: string | null
          event_type: string
          id: string
          is_read: boolean | null
          priority: string
          push_status: string | null
          read_at: string | null
          recipient_phone: string | null
          recipient_role: string
          recipient_user_id: string | null
          related_order_id: string | null
          related_request_id: string | null
          sms_fallback_used: boolean | null
          sms_status: string | null
          title: string
        }
        ComputedFields: never
        Insert: {
          body: string
          category?: string
          channels_attempted?: string[] | null
          created_at?: string
          deep_link?: string | null
          error_message?: string | null
          event_type: string
          id?: string
          is_read?: boolean | null
          priority?: string
          push_status?: string | null
          read_at?: string | null
          recipient_phone?: string | null
          recipient_role: string
          recipient_user_id?: string | null
          related_order_id?: string | null
          related_request_id?: string | null
          sms_fallback_used?: boolean | null
          sms_status?: string | null
          title: string
        }
        Update: {
          body?: string
          category?: string
          channels_attempted?: string[] | null
          created_at?: string
          deep_link?: string | null
          error_message?: string | null
          event_type?: string
          id?: string
          is_read?: boolean | null
          priority?: string
          push_status?: string | null
          read_at?: string | null
          recipient_phone?: string | null
          recipient_role?: string
          recipient_user_id?: string | null
          related_order_id?: string | null
          related_request_id?: string | null
          sms_fallback_used?: boolean | null
          sms_status?: string | null
          title?: string
        }
        Relationships: []
      }
      orders: {
        Row: {
          archived_at: string | null
          category: string
          created_at: string
          customer_name: string
          delivery_fee: number | null
          delivery_instructions: string | null
          discount_amount: number | null
          id: string
          is_archived: boolean | null
          items: NonNullable<Json>
          location: string
          mpesa_transaction_code: string | null
          order_number: string
          original_amount: number | null
          payment_method: string
          payment_status: string
          phone: string
          promo_code: string | null
          status: string
          total_amount: number
          updated_at: string
          vendor_id: string | null
        }
        ComputedFields: never
        Insert: {
          archived_at?: string | null
          category: string
          created_at?: string
          customer_name: string
          delivery_fee?: number | null
          delivery_instructions?: string | null
          discount_amount?: number | null
          id?: string
          is_archived?: boolean | null
          items?: NonNullable<Json>
          location: string
          mpesa_transaction_code?: string | null
          order_number?: string
          original_amount?: number | null
          payment_method?: string
          payment_status?: string
          phone: string
          promo_code?: string | null
          status?: string
          total_amount?: number
          updated_at?: string
          vendor_id?: string | null
        }
        Update: {
          archived_at?: string | null
          category?: string
          created_at?: string
          customer_name?: string
          delivery_fee?: number | null
          delivery_instructions?: string | null
          discount_amount?: number | null
          id?: string
          is_archived?: boolean | null
          items?: NonNullable<Json>
          location?: string
          mpesa_transaction_code?: string | null
          order_number?: string
          original_amount?: number | null
          payment_method?: string
          payment_status?: string
          phone?: string
          promo_code?: string | null
          status?: string
          total_amount?: number
          updated_at?: string
          vendor_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "orders_vendor_id_fkey"
            columns: ["vendor_id"]
            isOneToOne: false
            referencedRelation: "vendors"
            referencedColumns: ["id"]
          },
        ]
      }
      payment_distributions: {
        Row: {
          created_at: string
          id: string
          mpesa_transaction_code: string | null
          order_id: string | null
          platform_amount: number
          rider_amount: number
          rider_id: string | null
          rider_paid: boolean | null
          rider_paid_at: string | null
          total_amount: number
          updated_at: string
          vendor_amount: number
          vendor_id: string | null
          vendor_paid: boolean | null
          vendor_paid_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          mpesa_transaction_code?: string | null
          order_id?: string | null
          platform_amount?: number
          rider_amount?: number
          rider_id?: string | null
          rider_paid?: boolean | null
          rider_paid_at?: string | null
          total_amount: number
          updated_at?: string
          vendor_amount?: number
          vendor_id?: string | null
          vendor_paid?: boolean | null
          vendor_paid_at?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          mpesa_transaction_code?: string | null
          order_id?: string | null
          platform_amount?: number
          rider_amount?: number
          rider_id?: string | null
          rider_paid?: boolean | null
          rider_paid_at?: string | null
          total_amount?: number
          updated_at?: string
          vendor_amount?: number
          vendor_id?: string | null
          vendor_paid?: boolean | null
          vendor_paid_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "payment_distributions_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payment_distributions_rider_id_fkey"
            columns: ["rider_id"]
            isOneToOne: false
            referencedRelation: "vendors"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payment_distributions_vendor_id_fkey"
            columns: ["vendor_id"]
            isOneToOne: false
            referencedRelation: "vendors"
            referencedColumns: ["id"]
          },
        ]
      }
      pricing_rules: {
        Row: {
          base_fee: number
          category: string
          created_at: string
          evening_peak_end: number | null
          evening_peak_start: number | null
          id: string
          is_active: boolean
          min_order_value: number
          peak_hours_end: number | null
          peak_hours_start: number | null
          peak_rate_multiplier: number
          per_item_rate: number
          per_km_rate: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          base_fee?: number
          category: string
          created_at?: string
          evening_peak_end?: number | null
          evening_peak_start?: number | null
          id?: string
          is_active?: boolean
          min_order_value?: number
          peak_hours_end?: number | null
          peak_hours_start?: number | null
          peak_rate_multiplier?: number
          per_item_rate?: number
          per_km_rate?: number
          updated_at?: string
        }
        Update: {
          base_fee?: number
          category?: string
          created_at?: string
          evening_peak_end?: number | null
          evening_peak_start?: number | null
          id?: string
          is_active?: boolean
          min_order_value?: number
          peak_hours_end?: number | null
          peak_hours_start?: number | null
          peak_rate_multiplier?: number
          per_item_rate?: number
          per_km_rate?: number
          updated_at?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          full_name: string | null
          id: string
          phone: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          created_at?: string
          full_name?: string | null
          id?: string
          phone?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          full_name?: string | null
          id?: string
          phone?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      promo_codes: {
        Row: {
          code: string
          created_at: string | null
          current_uses: number | null
          description: string | null
          discount_type: string
          discount_value: number
          id: string
          is_active: boolean | null
          max_uses: number | null
          min_order_value: number | null
          updated_at: string | null
          valid_from: string | null
          valid_until: string | null
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at?: string | null
          current_uses?: number | null
          description?: string | null
          discount_type?: string
          discount_value?: number
          id?: string
          is_active?: boolean | null
          max_uses?: number | null
          min_order_value?: number | null
          updated_at?: string | null
          valid_from?: string | null
          valid_until?: string | null
        }
        Update: {
          code?: string
          created_at?: string | null
          current_uses?: number | null
          description?: string | null
          discount_type?: string
          discount_value?: number
          id?: string
          is_active?: boolean | null
          max_uses?: number | null
          min_order_value?: number | null
          updated_at?: string | null
          valid_from?: string | null
          valid_until?: string | null
        }
        Relationships: []
      }
      push_subscriptions: {
        Row: {
          auth: string
          created_at: string
          endpoint: string
          id: string
          is_active: boolean | null
          last_used_at: string | null
          p256dh: string
          user_agent: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          auth: string
          created_at?: string
          endpoint: string
          id?: string
          is_active?: boolean | null
          last_used_at?: string | null
          p256dh: string
          user_agent?: string | null
          user_id: string
        }
        Update: {
          auth?: string
          created_at?: string
          endpoint?: string
          id?: string
          is_active?: boolean | null
          last_used_at?: string | null
          p256dh?: string
          user_agent?: string | null
          user_id?: string
        }
        Relationships: []
      }
      rider_notifications: {
        Row: {
          created_at: string
          id: string
          is_read: boolean
          message: string
          order_id: string | null
          read_at: string | null
          rider_id: string
          title: string
          type: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_read?: boolean
          message: string
          order_id?: string | null
          read_at?: string | null
          rider_id: string
          title: string
          type?: string
        }
        Update: {
          created_at?: string
          id?: string
          is_read?: boolean
          message?: string
          order_id?: string | null
          read_at?: string | null
          rider_id?: string
          title?: string
          type?: string
        }
        Relationships: [
          {
            foreignKeyName: "rider_notifications_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "rider_notifications_rider_id_fkey"
            columns: ["rider_id"]
            isOneToOne: false
            referencedRelation: "vendors"
            referencedColumns: ["id"]
          },
        ]
      }
      trusted_customers: {
        Row: {
          created_at: string
          created_by: string | null
          customer_name: string | null
          deposit_percentage: number | null
          id: string
          is_trusted: boolean | null
          notes: string | null
          phone: string
          updated_at: string
          waive_deposit: boolean | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          customer_name?: string | null
          deposit_percentage?: number | null
          id?: string
          is_trusted?: boolean | null
          notes?: string | null
          phone: string
          updated_at?: string
          waive_deposit?: boolean | null
        }
        Update: {
          created_at?: string
          created_by?: string | null
          customer_name?: string | null
          deposit_percentage?: number | null
          id?: string
          is_trusted?: boolean | null
          notes?: string | null
          phone?: string
          updated_at?: string
          waive_deposit?: boolean | null
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      vendor_notifications: {
        Row: {
          created_at: string
          id: string
          is_read: boolean
          message: string
          order_id: string | null
          read_at: string | null
          title: string
          type: string
          vendor_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_read?: boolean
          message: string
          order_id?: string | null
          read_at?: string | null
          title: string
          type?: string
          vendor_id: string
        }
        Update: {
          created_at?: string
          id?: string
          is_read?: boolean
          message?: string
          order_id?: string | null
          read_at?: string | null
          title?: string
          type?: string
          vendor_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "vendor_notifications_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vendor_notifications_vendor_id_fkey"
            columns: ["vendor_id"]
            isOneToOne: false
            referencedRelation: "vendors"
            referencedColumns: ["id"]
          },
        ]
      }
      vendor_products: {
        Row: {
          category: string
          created_at: string
          description: string | null
          id: string
          image_url: string | null
          is_available: boolean
          name: string
          price: number
          updated_at: string
          vendor_id: string
        }
        ComputedFields: never
        Insert: {
          category: string
          created_at?: string
          description?: string | null
          id?: string
          image_url?: string | null
          is_available?: boolean
          name: string
          price: number
          updated_at?: string
          vendor_id: string
        }
        Update: {
          category?: string
          created_at?: string
          description?: string | null
          id?: string
          image_url?: string | null
          is_available?: boolean
          name?: string
          price?: number
          updated_at?: string
          vendor_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "vendor_products_vendor_id_fkey"
            columns: ["vendor_id"]
            isOneToOne: false
            referencedRelation: "vendors"
            referencedColumns: ["id"]
          },
        ]
      }
      vendors: {
        Row: {
          approval_status: string
          business_name: string
          categories: string[]
          created_at: string
          description: string | null
          email: string | null
          id: string
          is_active: boolean
          is_rider: boolean | null
          location: string | null
          logo_url: string | null
          phone: string
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          approval_status?: string
          business_name: string
          categories?: string[]
          created_at?: string
          description?: string | null
          email?: string | null
          id?: string
          is_active?: boolean
          is_rider?: boolean | null
          location?: string | null
          logo_url?: string | null
          phone: string
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          approval_status?: string
          business_name?: string
          categories?: string[]
          created_at?: string
          description?: string | null
          email?: string | null
          id?: string
          is_active?: boolean
          is_rider?: boolean | null
          location?: string | null
          logo_url?: string | null
          phone?: string
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      wallet_deposit_logs: {
        Row: {
          created_at: string
          deposit_id: string | null
          event_type: string
          id: string
          ip_address: string | null
          merchant_reference: string | null
          order_tracking_id: string | null
          raw_payload: Json | null
          signature_valid: boolean | null
          source: string | null
          status: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          deposit_id?: string | null
          event_type: string
          id?: string
          ip_address?: string | null
          merchant_reference?: string | null
          order_tracking_id?: string | null
          raw_payload?: Json | null
          signature_valid?: boolean | null
          source?: string | null
          status?: string | null
        }
        Update: {
          created_at?: string
          deposit_id?: string | null
          event_type?: string
          id?: string
          ip_address?: string | null
          merchant_reference?: string | null
          order_tracking_id?: string | null
          raw_payload?: Json | null
          signature_valid?: boolean | null
          source?: string | null
          status?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "wallet_deposit_logs_deposit_id_fkey"
            columns: ["deposit_id"]
            isOneToOne: false
            referencedRelation: "wallet_deposits"
            referencedColumns: ["id"]
          },
        ]
      }
      wallet_deposits: {
        Row: {
          amount: number
          confirmation_code: string | null
          created_at: string
          currency: string
          failure_reason: string | null
          id: string
          ipn_id: string | null
          merchant_reference: string
          order_tracking_id: string | null
          payment_method: string | null
          phone: string | null
          provider: string
          raw_response: Json | null
          redirect_url: string | null
          status: string
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          amount: number
          confirmation_code?: string | null
          created_at?: string
          currency?: string
          failure_reason?: string | null
          id?: string
          ipn_id?: string | null
          merchant_reference: string
          order_tracking_id?: string | null
          payment_method?: string | null
          phone?: string | null
          provider?: string
          raw_response?: Json | null
          redirect_url?: string | null
          status?: string
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          amount?: number
          confirmation_code?: string | null
          created_at?: string
          currency?: string
          failure_reason?: string | null
          id?: string
          ipn_id?: string | null
          merchant_reference?: string
          order_tracking_id?: string | null
          payment_method?: string | null
          phone?: string | null
          provider?: string
          raw_response?: Json | null
          redirect_url?: string | null
          status?: string
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      enqueue_notification: {
        Args: {
          _body: string
          _category: string
          _deep_link: string
          _event_type: string
          _priority: string
          _recipient_phone: string
          _recipient_role: string
          _recipient_user_id: string
          _related_order_id: string
          _related_request_id: string
          _title: string
        }
        Returns: string
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "vendor" | "user" | "home_worker"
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
      app_role: ["admin", "vendor", "user", "home_worker"],
    },
  },
} as const
