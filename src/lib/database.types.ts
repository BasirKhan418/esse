export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      ai_price_predictions: {
        Row: {
          id: string
          product_id: string | null
          predicted_retail_price: number
          predicted_cost_price: number | null
          predicted_b2b_price: number | null
          confidence_score: number | null
          reasoning: string | null
          reference_data_used: Json | null
          created_by: string | null
          created_at: string | null
          was_accepted: boolean | null
        }
        Insert: {
          id?: string
          product_id?: string | null
          predicted_retail_price: number
          predicted_cost_price?: number | null
          predicted_b2b_price?: number | null
          confidence_score?: number | null
          reasoning?: string | null
          reference_data_used?: Json | null
          created_by?: string | null
          created_at?: string | null
          was_accepted?: boolean | null
        }
        Update: {
          id?: string
          product_id?: string | null
          predicted_retail_price?: number
          predicted_cost_price?: number | null
          predicted_b2b_price?: number | null
          confidence_score?: number | null
          reasoning?: string | null
          reference_data_used?: Json | null
          created_by?: string | null
          created_at?: string | null
          was_accepted?: boolean | null
        }
      }
      b2b_requests: {
        Row: {
          id: string
          user_id: string | null
          company_name: string
          contact_person: string
          email: string
          phone: string | null
          message: string | null
          status: string
          assigned_to: string | null
          notes: string | null
          created_at: string | null
          updated_at: string | null
        }
        Insert: {
          id?: string
          user_id?: string | null
          company_name: string
          contact_person: string
          email: string
          phone?: string | null
          message?: string | null
          status?: string
          assigned_to?: string | null
          notes?: string | null
          created_at?: string | null
          updated_at?: string | null
        }
        Update: {
          id?: string
          user_id?: string | null
          company_name?: string
          contact_person?: string
          email?: string
          phone?: string | null
          message?: string | null
          status?: string
          assigned_to?: string | null
          notes?: string | null
          created_at?: string | null
          updated_at?: string | null
        }
      }
      cart_items: {
        Row: {
          id: string
          user_id: string
          product_id: string
          variant_id: string | null
          quantity: number
          created_at: string | null
          updated_at: string | null
        }
        Insert: {
          id?: string
          user_id: string
          product_id: string
          variant_id?: string | null
          quantity?: number
          created_at?: string | null
          updated_at?: string | null
        }
        Update: {
          id?: string
          user_id?: string
          product_id?: string
          variant_id?: string | null
          quantity?: number
          created_at?: string | null
          updated_at?: string | null
        }
      }
      categories: {
        Row: {
          id: string
          name: string
          slug: string
          description: string | null
          image_url: string | null
          parent_id: string | null
          sort_order: number | null
          is_active: boolean | null
          created_at: string | null
          display_order: number | null
          icon: string | null
        }
        Insert: {
          id?: string
          name: string
          slug: string
          description?: string | null
          image_url?: string | null
          parent_id?: string | null
          sort_order?: number | null
          is_active?: boolean | null
          created_at?: string | null
          display_order?: number | null
          icon?: string | null
        }
        Update: {
          id?: string
          name?: string
          slug?: string
          description?: string | null
          image_url?: string | null
          parent_id?: string | null
          sort_order?: number | null
          is_active?: boolean | null
          created_at?: string | null
          display_order?: number | null
          icon?: string | null
        }
      }
      chat_conversations: {
        Row: {
          id: string
          user_id: string | null
          session_id: string
          messages: Json | null
          recommended_products: string[] | null
          sentiment_score: number | null
          created_at: string | null
          updated_at: string | null
        }
        Insert: {
          id?: string
          user_id?: string | null
          session_id: string
          messages?: Json | null
          recommended_products?: string[] | null
          sentiment_score?: number | null
          created_at?: string | null
          updated_at?: string | null
        }
        Update: {
          id?: string
          user_id?: string | null
          session_id?: string
          messages?: Json | null
          recommended_products?: string[] | null
          sentiment_score?: number | null
          created_at?: string | null
          updated_at?: string | null
        }
      }
      crm_activities: {
        Row: {
          id: string
          user_id: string | null
          activity_type: string
          entity_type: string
          entity_id: string | null
          description: string
          metadata: Json | null
          created_at: string | null
        }
        Insert: {
          id?: string
          user_id?: string | null
          activity_type: string
          entity_type: string
          entity_id?: string | null
          description: string
          metadata?: Json | null
          created_at?: string | null
        }
        Update: {
          id?: string
          user_id?: string | null
          activity_type?: string
          entity_type?: string
          entity_id?: string | null
          description?: string
          metadata?: Json | null
          created_at?: string | null
        }
      }
      hero_sections: {
        Row: {
          id: string
          title: string
          subtitle: string | null
          cta_text: string | null
          cta_link: string | null
          image_url: string | null
          mobile_image_url: string | null
          background_color: string | null
          text_color: string | null
          sort_order: number | null
          is_active: boolean | null
          start_date: string | null
          end_date: string | null
          created_by: string | null
          created_at: string | null
          display_mode: string | null
        }
        Insert: {
          id?: string
          title: string
          subtitle?: string | null
          cta_text?: string | null
          cta_link?: string | null
          image_url?: string | null
          mobile_image_url?: string | null
          background_color?: string | null
          text_color?: string | null
          sort_order?: number | null
          is_active?: boolean | null
          start_date?: string | null
          end_date?: string | null
          created_by?: string | null
          created_at?: string | null
          display_mode?: string | null
        }
        Update: {
          id?: string
          title?: string
          subtitle?: string | null
          cta_text?: string | null
          cta_link?: string | null
          image_url?: string | null
          mobile_image_url?: string | null
          background_color?: string | null
          text_color?: string | null
          sort_order?: number | null
          is_active?: boolean | null
          start_date?: string | null
          end_date?: string | null
          created_by?: string | null
          created_at?: string | null
          display_mode?: string | null
        }
      }
      inventory_logs: {
        Row: {
          id: string
          product_id: string | null
          variant_id: string | null
          change_type: string
          quantity_change: number
          previous_quantity: number
          new_quantity: number
          reason: string | null
          performed_by: string | null
          created_at: string | null
        }
        Insert: {
          id?: string
          product_id?: string | null
          variant_id?: string | null
          change_type: string
          quantity_change: number
          previous_quantity: number
          new_quantity: number
          reason?: string | null
          performed_by?: string | null
          created_at?: string | null
        }
        Update: {
          id?: string
          product_id?: string | null
          variant_id?: string | null
          change_type?: string
          quantity_change?: number
          previous_quantity?: number
          new_quantity?: number
          reason?: string | null
          performed_by?: string | null
          created_at?: string | null
        }
      }
      offers: {
        Row: {
          id: string
          title: string
          description: string | null
          discount_type: string
          discount_value: number
          minimum_purchase: number | null
          applicable_to: string
          target_ids: string[] | null
          start_date: string | null
          end_date: string | null
          is_active: boolean | null
          usage_limit: number | null
          usage_count: number | null
          created_by: string | null
          created_at: string | null
          offer_code: string | null
        }
        Insert: {
          id?: string
          title: string
          description?: string | null
          discount_type: string
          discount_value: number
          minimum_purchase?: number | null
          applicable_to: string
          target_ids?: string[] | null
          start_date?: string | null
          end_date?: string | null
          is_active?: boolean | null
          usage_limit?: number | null
          usage_count?: number | null
          created_by?: string | null
          created_at?: string | null
          offer_code?: string | null
        }
        Update: {
          id?: string
          title?: string
          description?: string | null
          discount_type?: string
          discount_value?: number
          minimum_purchase?: number | null
          applicable_to?: string
          target_ids?: string[] | null
          start_date?: string | null
          end_date?: string | null
          is_active?: boolean | null
          usage_limit?: number | null
          usage_count?: number | null
          created_by?: string | null
          created_at?: string | null
          offer_code?: string | null
        }
      }
      order_items: {
        Row: {
          id: string
          order_id: string
          product_id: string | null
          variant_id: string | null
          product_name: string
          sku: string
          quantity: number
          unit_price: number
          total_price: number
          created_at: string | null
        }
        Insert: {
          id?: string
          order_id: string
          product_id?: string | null
          variant_id?: string | null
          product_name: string
          sku: string
          quantity: number
          unit_price: number
          total_price: number
          created_at?: string | null
        }
        Update: {
          id?: string
          order_id?: string
          product_id?: string | null
          variant_id?: string | null
          product_name?: string
          sku?: string
          quantity?: number
          unit_price?: number
          total_price?: number
          created_at?: string | null
        }
      }
      orders: {
        Row: {
          id: string
          order_number: string
          user_id: string | null
          customer_type: string
          status: string
          subtotal: number
          discount_amount: number | null
          tax_amount: number | null
          shipping_amount: number | null
          total_amount: number
          payment_status: string | null
          payment_method: string | null
          shipping_address: Json | null
          billing_address: Json | null
          notes: string | null
          created_at: string | null
          updated_at: string | null
          tracking_number: string | null
          estimated_delivery: string | null
          razorpay_payment_id: string | null
          razorpay_order_id: string | null
          razorpay_signature: string | null
        }
        Insert: {
          id?: string
          order_number: string
          user_id?: string | null
          customer_type: string
          status?: string
          subtotal: number
          discount_amount?: number | null
          tax_amount?: number | null
          shipping_amount?: number | null
          total_amount: number
          payment_status?: string | null
          payment_method?: string | null
          shipping_address?: Json | null
          billing_address?: Json | null
          notes?: string | null
          created_at?: string | null
          updated_at?: string | null
          tracking_number?: string | null
          estimated_delivery?: string | null
          razorpay_payment_id?: string | null
          razorpay_order_id?: string | null
          razorpay_signature?: string | null
        }
        Update: {
          id?: string
          order_number?: string
          user_id?: string | null
          customer_type?: string
          status?: string
          subtotal?: number
          discount_amount?: number | null
          tax_amount?: number | null
          shipping_amount?: number | null
          total_amount?: number
          payment_status?: string | null
          payment_method?: string | null
          shipping_address?: Json | null
          billing_address?: Json | null
          notes?: string | null
          created_at?: string | null
          updated_at?: string | null
          tracking_number?: string | null
          estimated_delivery?: string | null
          razorpay_payment_id?: string | null
          razorpay_order_id?: string | null
          razorpay_signature?: string | null
        }
      }
      password_reset_otps: {
        Row: {
          id: string
          email: string
          otp: string
          expires_at: string
          used: boolean | null
          created_at: string | null
        }
        Insert: {
          id?: string
          email: string
          otp: string
          expires_at: string
          used?: boolean | null
          created_at?: string | null
        }
        Update: {
          id?: string
          email?: string
          otp?: string
          expires_at?: string
          used?: boolean | null
          created_at?: string | null
        }
      }
      price_references: {
        Row: {
          id: string
          product_name: string
          category: string | null
          market_price: number
          cost_price: number | null
          source: string | null
          region: string | null
          quality_grade: string | null
          unit: string | null
          notes: string | null
          created_at: string | null
          updated_at: string | null
        }
        Insert: {
          id?: string
          product_name: string
          category?: string | null
          market_price: number
          cost_price?: number | null
          source?: string | null
          region?: string | null
          quality_grade?: string | null
          unit?: string | null
          notes?: string | null
          created_at?: string | null
          updated_at?: string | null
        }
        Update: {
          id?: string
          product_name?: string
          category?: string | null
          market_price?: number
          cost_price?: number | null
          source?: string | null
          region?: string | null
          quality_grade?: string | null
          unit?: string | null
          notes?: string | null
          created_at?: string | null
          updated_at?: string | null
        }
      }
      product_images: {
        Row: {
          id: string
          product_id: string
          image_url: string
          alt_text: string | null
          sort_order: number | null
          is_primary: boolean | null
          created_at: string | null
        }
        Insert: {
          id?: string
          product_id: string
          image_url: string
          alt_text?: string | null
          sort_order?: number | null
          is_primary?: boolean | null
          created_at?: string | null
        }
        Update: {
          id?: string
          product_id?: string
          image_url?: string
          alt_text?: string | null
          sort_order?: number | null
          is_primary?: boolean | null
          created_at?: string | null
        }
      }
      product_reviews: {
        Row: {
          id: string
          product_id: string
          user_id: string
          rating: number
          review_text: string
          admin_reply: string | null
          admin_replied_at: string | null
          admin_replied_by: string | null
          is_verified_purchase: boolean | null
          created_at: string | null
          updated_at: string | null
        }
        Insert: {
          id?: string
          product_id: string
          user_id: string
          rating: number
          review_text: string
          admin_reply?: string | null
          admin_replied_at?: string | null
          admin_replied_by?: string | null
          is_verified_purchase?: boolean | null
          created_at?: string | null
          updated_at?: string | null
        }
        Update: {
          id?: string
          product_id?: string
          user_id?: string
          rating?: number
          review_text?: string
          admin_reply?: string | null
          admin_replied_at?: string | null
          admin_replied_by?: string | null
          is_verified_purchase?: boolean | null
          created_at?: string | null
          updated_at?: string | null
        }
      }
      product_variants: {
        Row: {
          id: string
          product_id: string
          name: string
          sku: string
          price: number
          stock_quantity: number | null
          attributes: Json | null
          is_active: boolean | null
          created_at: string | null
        }
        Insert: {
          id?: string
          product_id: string
          name: string
          sku: string
          price: number
          stock_quantity?: number | null
          attributes?: Json | null
          is_active?: boolean | null
          created_at?: string | null
        }
        Update: {
          id?: string
          product_id?: string
          name?: string
          sku?: string
          price?: number
          stock_quantity?: number | null
          attributes?: Json | null
          is_active?: boolean | null
          created_at?: string | null
        }
      }
      products: {
        Row: {
          id: string
          name: string
          slug: string
          description: string | null
          short_description: string | null
          category_id: string | null
          sku: string
          price: number
          cost_price: number | null
          compare_at_price: number | null
          b2b_price: number | null
          stock_quantity: number | null
          low_stock_threshold: number | null
          is_active: boolean | null
          is_featured: boolean | null
          is_organic_certified: boolean | null
          weight: number | null
          dimensions: Json | null
          tags: string[] | null
          meta_title: string | null
          meta_description: string | null
          created_by: string | null
          created_at: string | null
          updated_at: string | null
          average_rating: number | null
          review_count: number | null
        }
        Insert: {
          id?: string
          name: string
          slug: string
          description?: string | null
          short_description?: string | null
          category_id?: string | null
          sku: string
          price?: number
          cost_price?: number | null
          compare_at_price?: number | null
          b2b_price?: number | null
          stock_quantity?: number | null
          low_stock_threshold?: number | null
          is_active?: boolean | null
          is_featured?: boolean | null
          is_organic_certified?: boolean | null
          weight?: number | null
          dimensions?: Json | null
          tags?: string[] | null
          meta_title?: string | null
          meta_description?: string | null
          created_by?: string | null
          created_at?: string | null
          updated_at?: string | null
          average_rating?: number | null
          review_count?: number | null
        }
        Update: {
          id?: string
          name?: string
          slug?: string
          description?: string | null
          short_description?: string | null
          category_id?: string | null
          sku?: string
          price?: number
          cost_price?: number | null
          compare_at_price?: number | null
          b2b_price?: number | null
          stock_quantity?: number | null
          low_stock_threshold?: number | null
          is_active?: boolean | null
          is_featured?: boolean | null
          is_organic_certified?: boolean | null
          weight?: number | null
          dimensions?: Json | null
          tags?: string[] | null
          meta_title?: string | null
          meta_description?: string | null
          created_by?: string | null
          created_at?: string | null
          updated_at?: string | null
          average_rating?: number | null
          review_count?: number | null
        }
      }
      social_media_posts: {
        Row: {
          id: string
          product_id: string | null
          platform: string
          post_content: string
          post_url: string | null
          status: string
          posted_at: string | null
          error_message: string | null
          created_at: string | null
        }
        Insert: {
          id?: string
          product_id?: string | null
          platform: string
          post_content: string
          post_url?: string | null
          status?: string
          posted_at?: string | null
          error_message?: string | null
          created_at?: string | null
        }
        Update: {
          id?: string
          product_id?: string | null
          platform?: string
          post_content?: string
          post_url?: string | null
          status?: string
          posted_at?: string | null
          error_message?: string | null
          created_at?: string | null
        }
      }
      user_behavior: {
        Row: {
          id: string
          user_id: string | null
          session_id: string
          event_type: string
          product_id: string | null
          category_id: string | null
          search_query: string | null
          metadata: Json | null
          created_at: string | null
        }
        Insert: {
          id?: string
          user_id?: string | null
          session_id: string
          event_type: string
          product_id?: string | null
          category_id?: string | null
          search_query?: string | null
          metadata?: Json | null
          created_at?: string | null
        }
        Update: {
          id?: string
          user_id?: string | null
          session_id?: string
          event_type?: string
          product_id?: string | null
          category_id?: string | null
          search_query?: string | null
          metadata?: Json | null
          created_at?: string | null
        }
      }
      user_profiles: {
        Row: {
          id: string
          email: string
          full_name: string | null
          phone: string | null
          role: string
          company_name: string | null
          business_license: string | null
          status: string
          created_at: string | null
          updated_at: string | null
        }
        Insert: {
          id: string
          email: string
          full_name?: string | null
          phone?: string | null
          role?: string
          company_name?: string | null
          business_license?: string | null
          status?: string
          created_at?: string | null
          updated_at?: string | null
        }
        Update: {
          id?: string
          email?: string
          full_name?: string | null
          phone?: string | null
          role?: string
          company_name?: string | null
          business_license?: string | null
          status?: string
          created_at?: string | null
          updated_at?: string | null
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
  }
}
