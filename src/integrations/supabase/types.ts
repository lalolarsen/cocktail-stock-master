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
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      active_worker_sessions: {
        Row: {
          created_at: string
          ended_at: string | null
          id: string
          is_active: boolean
          location_id: string
          module: string
          started_at: string
          updated_at: string
          venue_id: string
          worker_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          ended_at?: string | null
          id?: string
          is_active?: boolean
          location_id: string
          module: string
          started_at?: string
          updated_at?: string
          venue_id: string
          worker_id: string
        }
        Update: {
          created_at?: string
          ended_at?: string | null
          id?: string
          is_active?: boolean
          location_id?: string
          module?: string
          started_at?: string
          updated_at?: string
          venue_id?: string
          worker_id?: string
        }
        Relationships: []
      }
      admin_audit_logs: {
        Row: {
          action: string
          admin_id: string
          created_at: string
          details: Json | null
          id: string
          target_worker_id: string | null
          venue_id: string
        }
        ComputedFields: never
        Insert: {
          action: string
          admin_id: string
          created_at?: string
          details?: Json | null
          id?: string
          target_worker_id?: string | null
          venue_id: string
        }
        Update: {
          action?: string
          admin_id?: string
          created_at?: string
          details?: Json | null
          id?: string
          target_worker_id?: string | null
          venue_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "admin_audit_logs_admin_id_fkey"
            columns: ["admin_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "admin_audit_logs_target_worker_id_fkey"
            columns: ["target_worker_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "admin_audit_logs_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      app_audit_events: {
        Row: {
          action: string
          created_at: string
          id: string
          metadata: Json | null
          status: string
          user_id: string | null
          venue_id: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          created_at?: string
          id?: string
          metadata?: Json | null
          status: string
          user_id?: string | null
          venue_id?: string | null
        }
        Update: {
          action?: string
          created_at?: string
          id?: string
          metadata?: Json | null
          status?: string
          user_id?: string | null
          venue_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "app_audit_events_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      app_error_logs: {
        Row: {
          created_at: string
          error_message: string
          id: string
          meta: Json | null
          route: string
          stack: string | null
          user_id: string | null
          venue_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          error_message: string
          id?: string
          meta?: Json | null
          route: string
          stack?: string | null
          user_id?: string | null
          venue_id?: string | null
        }
        Update: {
          created_at?: string
          error_message?: string
          id?: string
          meta?: Json | null
          route?: string
          stack?: string | null
          user_id?: string | null
          venue_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "app_error_logs_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      app_secrets: {
        Row: {
          created_at: string
          name: string
          updated_at: string
          value: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          name: string
          updated_at?: string
          value: string
        }
        Update: {
          created_at?: string
          name?: string
          updated_at?: string
          value?: string
        }
        Relationships: []
      }
      blind_shift_counts: {
        Row: {
          admin_decision: string
          admin_decision_at: string | null
          admin_decision_by: string | null
          admin_notes: string | null
          alerted: boolean
          created_at: string
          declared_qty: number
          id: string
          jornada_id: string
          location_id: string
          product_id: string
          signed_at: string
          signed_by_user_id: string
          theoretical_qty: number
          variance_pct: number
          variance_qty: number
          venue_id: string
        }
        ComputedFields: never
        Insert: {
          admin_decision?: string
          admin_decision_at?: string | null
          admin_decision_by?: string | null
          admin_notes?: string | null
          alerted?: boolean
          created_at?: string
          declared_qty?: number
          id?: string
          jornada_id: string
          location_id: string
          product_id: string
          signed_at?: string
          signed_by_user_id: string
          theoretical_qty?: number
          variance_pct?: number
          variance_qty?: number
          venue_id: string
        }
        Update: {
          admin_decision?: string
          admin_decision_at?: string | null
          admin_decision_by?: string | null
          admin_notes?: string | null
          alerted?: boolean
          created_at?: string
          declared_qty?: number
          id?: string
          jornada_id?: string
          location_id?: string
          product_id?: string
          signed_at?: string
          signed_by_user_id?: string
          theoretical_qty?: number
          variance_pct?: number
          variance_qty?: number
          venue_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "blind_shift_counts_jornada_id_fkey"
            columns: ["jornada_id"]
            isOneToOne: false
            referencedRelation: "jornadas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "blind_shift_counts_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "stock_locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "blind_shift_counts_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "blind_shift_counts_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      cash_registers: {
        Row: {
          closing_cash: number | null
          created_at: string
          difference: number | null
          expected_cash: number | null
          id: string
          jornada_id: string
          opening_cash: number
          updated_at: string
          venue_id: string
        }
        ComputedFields: never
        Insert: {
          closing_cash?: number | null
          created_at?: string
          difference?: number | null
          expected_cash?: number | null
          id?: string
          jornada_id: string
          opening_cash?: number
          updated_at?: string
          venue_id: string
        }
        Update: {
          closing_cash?: number | null
          created_at?: string
          difference?: number | null
          expected_cash?: number | null
          id?: string
          jornada_id?: string
          opening_cash?: number
          updated_at?: string
          venue_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "cash_registers_jornada_id_fkey"
            columns: ["jornada_id"]
            isOneToOne: true
            referencedRelation: "jornadas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cash_registers_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      coatcheck_settings: {
        Row: {
          price_backpack: number | null
          price_garment: number | null
          price_per_garment: number
          updated_at: string
          venue_id: string
        }
        ComputedFields: never
        Insert: {
          price_backpack?: number | null
          price_garment?: number | null
          price_per_garment?: number
          updated_at?: string
          venue_id: string
        }
        Update: {
          price_backpack?: number | null
          price_garment?: number | null
          price_per_garment?: number
          updated_at?: string
          venue_id?: string
        }
        Relationships: []
      }
      coatcheck_tickets: {
        Row: {
          amount: number
          garment_count: number
          id: string
          issued_at: string
          issued_by: string | null
          item_type: string | null
          jornada_id: string | null
          note: string | null
          payment_method: string
          retrieved_at: string | null
          retrieved_by: string | null
          status: string
          ticket_number: number
          unit_price: number
          venue_id: string
        }
        ComputedFields: never
        Insert: {
          amount?: number
          garment_count?: number
          id?: string
          issued_at?: string
          issued_by?: string | null
          item_type?: string | null
          jornada_id?: string | null
          note?: string | null
          payment_method?: string
          retrieved_at?: string | null
          retrieved_by?: string | null
          status?: string
          ticket_number: number
          unit_price?: number
          venue_id: string
        }
        Update: {
          amount?: number
          garment_count?: number
          id?: string
          issued_at?: string
          issued_by?: string | null
          item_type?: string | null
          jornada_id?: string | null
          note?: string | null
          payment_method?: string
          retrieved_at?: string | null
          retrieved_by?: string | null
          status?: string
          ticket_number?: number
          unit_price?: number
          venue_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "coatcheck_tickets_jornada_id_fkey"
            columns: ["jornada_id"]
            isOneToOne: false
            referencedRelation: "jornadas"
            referencedColumns: ["id"]
          },
        ]
      }
      cocktail_addons: {
        Row: {
          addon_id: string
          cocktail_id: string
        }
        ComputedFields: never
        Insert: {
          addon_id: string
          cocktail_id: string
        }
        Update: {
          addon_id?: string
          cocktail_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "cocktail_addons_addon_id_fkey"
            columns: ["addon_id"]
            isOneToOne: false
            referencedRelation: "product_addons"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cocktail_addons_cocktail_id_fkey"
            columns: ["cocktail_id"]
            isOneToOne: false
            referencedRelation: "cocktails"
            referencedColumns: ["id"]
          },
        ]
      }
      cocktail_ingredients: {
        Row: {
          cocktail_id: string
          created_at: string | null
          id: string
          is_mixer_slot: boolean
          mixer_category: string | null
          product_id: string | null
          quantity: number
          venue_id: string
        }
        ComputedFields: never
        Insert: {
          cocktail_id: string
          created_at?: string | null
          id?: string
          is_mixer_slot?: boolean
          mixer_category?: string | null
          product_id?: string | null
          quantity: number
          venue_id: string
        }
        Update: {
          cocktail_id?: string
          created_at?: string | null
          id?: string
          is_mixer_slot?: boolean
          mixer_category?: string | null
          product_id?: string | null
          quantity?: number
          venue_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "cocktail_ingredients_cocktail_id_fkey"
            columns: ["cocktail_id"]
            isOneToOne: false
            referencedRelation: "cocktails"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cocktail_ingredients_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cocktail_ingredients_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      cocktails: {
        Row: {
          category: string
          created_at: string | null
          description: string | null
          id: string
          name: string
          price: number
          venue_id: string
          waste_ml_per_serving: number | null
        }
        ComputedFields: never
        Insert: {
          category?: string
          created_at?: string | null
          description?: string | null
          id?: string
          name: string
          price?: number
          venue_id: string
          waste_ml_per_serving?: number | null
        }
        Update: {
          category?: string
          created_at?: string | null
          description?: string | null
          id?: string
          name?: string
          price?: number
          venue_id?: string
          waste_ml_per_serving?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "cocktails_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      courtesy_qr: {
        Row: {
          code: string
          created_at: string
          created_by: string
          expires_at: string
          id: string
          max_uses: number
          note: string | null
          product_id: string
          product_name: string
          qty: number
          status: string
          used_count: number
          venue_id: string
        }
        ComputedFields: never
        Insert: {
          code?: string
          created_at?: string
          created_by: string
          expires_at?: string
          id?: string
          max_uses?: number
          note?: string | null
          product_id: string
          product_name?: string
          qty?: number
          status?: string
          used_count?: number
          venue_id: string
        }
        Update: {
          code?: string
          created_at?: string
          created_by?: string
          expires_at?: string
          id?: string
          max_uses?: number
          note?: string | null
          product_id?: string
          product_name?: string
          qty?: number
          status?: string
          used_count?: number
          venue_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "courtesy_qr_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "cocktails"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "courtesy_qr_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      courtesy_redemptions: {
        Row: {
          courtesy_id: string | null
          id: string
          jornada_id: string | null
          pos_id: string | null
          pos_source: string | null
          reason: string | null
          redeemed_at: string
          redeemed_by: string
          result: string
          sale_id: string | null
          venue_id: string
        }
        ComputedFields: never
        Insert: {
          courtesy_id?: string | null
          id?: string
          jornada_id?: string | null
          pos_id?: string | null
          pos_source?: string | null
          reason?: string | null
          redeemed_at?: string
          redeemed_by: string
          result?: string
          sale_id?: string | null
          venue_id: string
        }
        Update: {
          courtesy_id?: string | null
          id?: string
          jornada_id?: string | null
          pos_id?: string | null
          pos_source?: string | null
          reason?: string | null
          redeemed_at?: string
          redeemed_by?: string
          result?: string
          sale_id?: string | null
          venue_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "courtesy_redemptions_courtesy_id_fkey"
            columns: ["courtesy_id"]
            isOneToOne: false
            referencedRelation: "courtesy_qr"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "courtesy_redemptions_jornada_id_fkey"
            columns: ["jornada_id"]
            isOneToOne: false
            referencedRelation: "jornadas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "courtesy_redemptions_pos_id_fkey"
            columns: ["pos_id"]
            isOneToOne: false
            referencedRelation: "pos_terminals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "courtesy_redemptions_sale_id_fkey"
            columns: ["sale_id"]
            isOneToOne: false
            referencedRelation: "sales"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "courtesy_redemptions_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      demo_event_logs: {
        Row: {
          created_at: string | null
          event_type: string
          id: string
          payload: Json | null
          user_id: string | null
          user_role: string | null
          venue_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          event_type: string
          id?: string
          payload?: Json | null
          user_id?: string | null
          user_role?: string | null
          venue_id?: string | null
        }
        Update: {
          created_at?: string | null
          event_type?: string
          id?: string
          payload?: Json | null
          user_id?: string | null
          user_role?: string | null
          venue_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "demo_event_logs_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      developer_feature_flags: {
        Row: {
          id: string
          is_enabled: boolean
          key: string
          updated_at: string
          updated_by: string | null
          venue_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          is_enabled?: boolean
          key: string
          updated_at?: string
          updated_by?: string | null
          venue_id: string
        }
        Update: {
          id?: string
          is_enabled?: boolean
          key?: string
          updated_at?: string
          updated_by?: string | null
          venue_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "developer_feature_flags_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      developer_flag_audit: {
        Row: {
          changed_at: string
          changed_by: string | null
          from_enabled: boolean | null
          id: string
          key: string
          to_enabled: boolean
          venue_id: string
        }
        ComputedFields: never
        Insert: {
          changed_at?: string
          changed_by?: string | null
          from_enabled?: boolean | null
          id?: string
          key: string
          to_enabled: boolean
          venue_id: string
        }
        Update: {
          changed_at?: string
          changed_by?: string | null
          from_enabled?: boolean | null
          id?: string
          key?: string
          to_enabled?: boolean
          venue_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "developer_flag_audit_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      developer_reset_audit: {
        Row: {
          deleted_rows: number
          developer_user_id: string
          executed_at: string
          id: number
          table_key: string
          table_name: string
          venue_id: string
        }
        ComputedFields: never
        Insert: {
          deleted_rows: number
          developer_user_id: string
          executed_at?: string
          id?: number
          table_key: string
          table_name: string
          venue_id: string
        }
        Update: {
          deleted_rows?: number
          developer_user_id?: string
          executed_at?: string
          id?: number
          table_key?: string
          table_name?: string
          venue_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "developer_reset_audit_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      email_send_log: {
        Row: {
          created_at: string
          error_message: string | null
          id: string
          message_id: string | null
          metadata: Json | null
          recipient_email: string
          status: string
          template_name: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          error_message?: string | null
          id?: string
          message_id?: string | null
          metadata?: Json | null
          recipient_email: string
          status: string
          template_name: string
        }
        Update: {
          created_at?: string
          error_message?: string | null
          id?: string
          message_id?: string | null
          metadata?: Json | null
          recipient_email?: string
          status?: string
          template_name?: string
        }
        Relationships: []
      }
      email_send_state: {
        Row: {
          auth_email_ttl_minutes: number
          batch_size: number
          id: number
          retry_after_until: string | null
          send_delay_ms: number
          transactional_email_ttl_minutes: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          auth_email_ttl_minutes?: number
          batch_size?: number
          id?: number
          retry_after_until?: string | null
          send_delay_ms?: number
          transactional_email_ttl_minutes?: number
          updated_at?: string
        }
        Update: {
          auth_email_ttl_minutes?: number
          batch_size?: number
          id?: number
          retry_after_until?: string | null
          send_delay_ms?: number
          transactional_email_ttl_minutes?: number
          updated_at?: string
        }
        Relationships: []
      }
      email_unsubscribe_tokens: {
        Row: {
          created_at: string
          email: string
          id: string
          token: string
          used_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          token: string
          used_at?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          token?: string
          used_at?: string | null
        }
        Relationships: []
      }
      expense_lines: {
        Row: {
          amount_net: number
          created_at: string
          description: string | null
          expense_type: string
          id: string
          purchase_id: string
          vat_amount: number
        }
        ComputedFields: never
        Insert: {
          amount_net?: number
          created_at?: string
          description?: string | null
          expense_type?: string
          id?: string
          purchase_id: string
          vat_amount?: number
        }
        Update: {
          amount_net?: number
          created_at?: string
          description?: string | null
          expense_type?: string
          id?: string
          purchase_id?: string
          vat_amount?: number
        }
        Relationships: [
          {
            foreignKeyName: "expense_lines_purchase_id_fkey"
            columns: ["purchase_id"]
            isOneToOne: false
            referencedRelation: "purchases"
            referencedColumns: ["id"]
          },
        ]
      }
      expenses: {
        Row: {
          amount: number
          category: string | null
          created_at: string
          created_by: string
          description: string
          expense_category: string | null
          expense_type: string
          id: string
          jornada_id: string
          notes: string | null
          payment_method: string
          pos_id: string | null
          source_id: string | null
          source_type: string | null
          tax_type: string | null
          venue_id: string | null
        }
        ComputedFields: never
        Insert: {
          amount: number
          category?: string | null
          created_at?: string
          created_by: string
          description: string
          expense_category?: string | null
          expense_type: string
          id?: string
          jornada_id: string
          notes?: string | null
          payment_method?: string
          pos_id?: string | null
          source_id?: string | null
          source_type?: string | null
          tax_type?: string | null
          venue_id?: string | null
        }
        Update: {
          amount?: number
          category?: string | null
          created_at?: string
          created_by?: string
          description?: string
          expense_category?: string | null
          expense_type?: string
          id?: string
          jornada_id?: string
          notes?: string | null
          payment_method?: string
          pos_id?: string | null
          source_id?: string | null
          source_type?: string | null
          tax_type?: string | null
          venue_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "expenses_jornada_id_fkey"
            columns: ["jornada_id"]
            isOneToOne: false
            referencedRelation: "jornadas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "expenses_pos_id_fkey"
            columns: ["pos_id"]
            isOneToOne: false
            referencedRelation: "pos_terminals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "expenses_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      external_consumption_batches: {
        Row: {
          applied_at: string | null
          applied_by: string | null
          created_at: string
          created_by: string
          id: string
          location_id: string
          notes: string | null
          period_end: string
          period_start: string
          reviewed_at: string | null
          reviewed_by: string | null
          source_type: Database["public"]["Enums"]["ext_consumption_source"]
          status: Database["public"]["Enums"]["ext_consumption_status"]
          updated_at: string
          venue_id: string
        }
        ComputedFields: never
        Insert: {
          applied_at?: string | null
          applied_by?: string | null
          created_at?: string
          created_by: string
          id?: string
          location_id: string
          notes?: string | null
          period_end: string
          period_start: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          source_type: Database["public"]["Enums"]["ext_consumption_source"]
          status?: Database["public"]["Enums"]["ext_consumption_status"]
          updated_at?: string
          venue_id: string
        }
        Update: {
          applied_at?: string | null
          applied_by?: string | null
          created_at?: string
          created_by?: string
          id?: string
          location_id?: string
          notes?: string | null
          period_end?: string
          period_start?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          source_type?: Database["public"]["Enums"]["ext_consumption_source"]
          status?: Database["public"]["Enums"]["ext_consumption_status"]
          updated_at?: string
          venue_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "external_consumption_batches_applied_by_fkey"
            columns: ["applied_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "external_consumption_batches_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "external_consumption_batches_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "stock_locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "external_consumption_batches_reviewed_by_fkey"
            columns: ["reviewed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "external_consumption_batches_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      external_consumption_lines: {
        Row: {
          batch_id: string
          cocktail_id: string | null
          cost_snapshot: number | null
          created_at: string
          id: string
          notes: string | null
          product_id: string | null
          quantity: number
          recipe_snapshot: Json | null
        }
        ComputedFields: never
        Insert: {
          batch_id: string
          cocktail_id?: string | null
          cost_snapshot?: number | null
          created_at?: string
          id?: string
          notes?: string | null
          product_id?: string | null
          quantity: number
          recipe_snapshot?: Json | null
        }
        Update: {
          batch_id?: string
          cocktail_id?: string | null
          cost_snapshot?: number | null
          created_at?: string
          id?: string
          notes?: string | null
          product_id?: string | null
          quantity?: number
          recipe_snapshot?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "external_consumption_lines_batch_id_fkey"
            columns: ["batch_id"]
            isOneToOne: false
            referencedRelation: "external_consumption_batches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "external_consumption_lines_cocktail_id_fkey"
            columns: ["cocktail_id"]
            isOneToOne: false
            referencedRelation: "cocktails"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "external_consumption_lines_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      feature_flags: {
        Row: {
          created_at: string
          enabled: boolean
          feature_key: string
          id: string
          updated_at: string | null
          venue_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          enabled?: boolean
          feature_key: string
          id?: string
          updated_at?: string | null
          venue_id: string
        }
        Update: {
          created_at?: string
          enabled?: boolean
          feature_key?: string
          id?: string
          updated_at?: string | null
          venue_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "feature_flags_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      feature_flags_master: {
        Row: {
          created_at: string
          default_enabled: boolean
          description: string | null
          key: string
          name: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          default_enabled?: boolean
          description?: string | null
          key: string
          name: string
        }
        Update: {
          created_at?: string
          default_enabled?: boolean
          description?: string | null
          key?: string
          name?: string
        }
        Relationships: []
      }
      gross_income_entries: {
        Row: {
          amount: number
          created_at: string
          created_by: string
          description: string | null
          id: string
          jornada_id: string | null
          source_id: string | null
          source_type: string
          venue_id: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          created_by: string
          description?: string | null
          id?: string
          jornada_id?: string | null
          source_id?: string | null
          source_type: string
          venue_id: string
        }
        Update: {
          amount?: number
          created_at?: string
          created_by?: string
          description?: string | null
          id?: string
          jornada_id?: string | null
          source_id?: string | null
          source_type?: string
          venue_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "gross_income_entries_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "gross_income_entries_jornada_id_fkey"
            columns: ["jornada_id"]
            isOneToOne: false
            referencedRelation: "jornadas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "gross_income_entries_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      invoicing_config: {
        Row: {
          active_provider: string
          config: Json | null
          created_at: string
          id: string
          receipt_mode: string
          updated_at: string
          venue_id: string
        }
        ComputedFields: never
        Insert: {
          active_provider?: string
          config?: Json | null
          created_at?: string
          id?: string
          receipt_mode?: string
          updated_at?: string
          venue_id: string
        }
        Update: {
          active_provider?: string
          config?: Json | null
          created_at?: string
          id?: string
          receipt_mode?: string
          updated_at?: string
          venue_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "invoicing_config_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      jornada_audit_log: {
        Row: {
          action: string
          actor_source: string
          actor_user_id: string | null
          created_at: string
          id: string
          jornada_id: string
          meta: Json | null
          reason: string | null
          venue_id: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_source: string
          actor_user_id?: string | null
          created_at?: string
          id?: string
          jornada_id: string
          meta?: Json | null
          reason?: string | null
          venue_id?: string | null
        }
        Update: {
          action?: string
          actor_source?: string
          actor_user_id?: string | null
          created_at?: string
          id?: string
          jornada_id?: string
          meta?: Json | null
          reason?: string | null
          venue_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "jornada_audit_log_jornada_id_fkey"
            columns: ["jornada_id"]
            isOneToOne: false
            referencedRelation: "jornadas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "jornada_audit_log_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      jornada_bar_assignments: {
        Row: {
          bartender_1_id: string
          bartender_2_id: string
          created_at: string
          created_by_admin_id: string
          id: string
          jornada_id: string
          location_id: string
        }
        ComputedFields: never
        Insert: {
          bartender_1_id: string
          bartender_2_id: string
          created_at?: string
          created_by_admin_id: string
          id?: string
          jornada_id: string
          location_id: string
        }
        Update: {
          bartender_1_id?: string
          bartender_2_id?: string
          created_at?: string
          created_by_admin_id?: string
          id?: string
          jornada_id?: string
          location_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "jornada_bar_assignments_bartender_1_id_fkey"
            columns: ["bartender_1_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "jornada_bar_assignments_bartender_2_id_fkey"
            columns: ["bartender_2_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "jornada_bar_assignments_created_by_admin_id_fkey"
            columns: ["created_by_admin_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "jornada_bar_assignments_jornada_id_fkey"
            columns: ["jornada_id"]
            isOneToOne: false
            referencedRelation: "jornadas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "jornada_bar_assignments_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "stock_locations"
            referencedColumns: ["id"]
          },
        ]
      }
      jornada_cash_closings: {
        Row: {
          bartender_name: string | null
          cash_sales_total: number
          closing_cash_counted: number | null
          created_at: string
          created_by: string | null
          difference: number | null
          expected_cash: number
          id: string
          jornada_id: string
          notes: string | null
          opening_cash_amount: number
          physical_reconciliation_confirmed: boolean
          pos_id: string
          venue_id: string | null
        }
        ComputedFields: never
        Insert: {
          bartender_name?: string | null
          cash_sales_total?: number
          closing_cash_counted?: number | null
          created_at?: string
          created_by?: string | null
          difference?: number | null
          expected_cash?: number
          id?: string
          jornada_id: string
          notes?: string | null
          opening_cash_amount?: number
          physical_reconciliation_confirmed?: boolean
          pos_id: string
          venue_id?: string | null
        }
        Update: {
          bartender_name?: string | null
          cash_sales_total?: number
          closing_cash_counted?: number | null
          created_at?: string
          created_by?: string | null
          difference?: number | null
          expected_cash?: number
          id?: string
          jornada_id?: string
          notes?: string | null
          opening_cash_amount?: number
          physical_reconciliation_confirmed?: boolean
          pos_id?: string
          venue_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "jornada_cash_closings_jornada_id_fkey"
            columns: ["jornada_id"]
            isOneToOne: false
            referencedRelation: "jornadas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "jornada_cash_closings_pos_id_fkey"
            columns: ["pos_id"]
            isOneToOne: false
            referencedRelation: "pos_terminals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "jornada_cash_closings_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      jornada_cash_openings: {
        Row: {
          created_at: string
          created_by: string | null
          id: string
          jornada_id: string
          opening_cash_amount: number
          pos_id: string
          venue_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          id?: string
          jornada_id: string
          opening_cash_amount?: number
          pos_id: string
          venue_id?: string | null
        }
        Update: {
          created_at?: string
          created_by?: string | null
          id?: string
          jornada_id?: string
          opening_cash_amount?: number
          pos_id?: string
          venue_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "jornada_cash_openings_jornada_id_fkey"
            columns: ["jornada_id"]
            isOneToOne: false
            referencedRelation: "jornadas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "jornada_cash_openings_pos_id_fkey"
            columns: ["pos_id"]
            isOneToOne: false
            referencedRelation: "pos_terminals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "jornada_cash_openings_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      jornada_cash_pos_defaults: {
        Row: {
          created_at: string
          default_amount: number
          id: string
          pos_id: string
          updated_at: string
          venue_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          default_amount?: number
          id?: string
          pos_id: string
          updated_at?: string
          venue_id?: string | null
        }
        Update: {
          created_at?: string
          default_amount?: number
          id?: string
          pos_id?: string
          updated_at?: string
          venue_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "jornada_cash_pos_defaults_pos_id_fkey"
            columns: ["pos_id"]
            isOneToOne: false
            referencedRelation: "pos_terminals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "jornada_cash_pos_defaults_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      jornada_cash_settings: {
        Row: {
          auto_close_enabled: boolean
          cash_opening_mode: string
          created_at: string
          default_opening_amount: number
          id: string
          updated_at: string
          venue_id: string | null
        }
        ComputedFields: never
        Insert: {
          auto_close_enabled?: boolean
          cash_opening_mode?: string
          created_at?: string
          default_opening_amount?: number
          id?: string
          updated_at?: string
          venue_id?: string | null
        }
        Update: {
          auto_close_enabled?: boolean
          cash_opening_mode?: string
          created_at?: string
          default_opening_amount?: number
          id?: string
          updated_at?: string
          venue_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "jornada_cash_settings_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: true
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      jornada_config: {
        Row: {
          activo: boolean
          created_at: string
          dia_semana: number
          hora_apertura: string
          hora_cierre: string
          id: string
          venue_id: string
        }
        ComputedFields: never
        Insert: {
          activo?: boolean
          created_at?: string
          dia_semana: number
          hora_apertura: string
          hora_cierre: string
          id?: string
          venue_id: string
        }
        Update: {
          activo?: boolean
          created_at?: string
          dia_semana?: number
          hora_apertura?: string
          hora_cierre?: string
          id?: string
          venue_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "jornada_config_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      jornada_financial_summary: {
        Row: {
          cancelled_sales_total: number
          cancelled_transactions_count: number
          cash_difference: number | null
          cash_expenses: number | null
          cash_sales: number | null
          closed_at: string
          closed_by: string
          cogs_total: number | null
          cost_data_complete: boolean | null
          counted_cash: number | null
          created_at: string
          expected_cash: number | null
          expenses_by_type: NonNullable<Json>
          expenses_total: number
          gross_margin: number | null
          gross_margin_pct: number | null
          gross_sales_total: number
          id: string
          jornada_id: string
          missing_cost_items: Json | null
          net_operational_result: number
          net_sales_total: number
          opening_cash: number | null
          pos_id: string | null
          pos_type: string | null
          sales_by_payment: NonNullable<Json>
          tokens_cancelled_count: number | null
          tokens_expired_count: number | null
          tokens_issued_count: number | null
          tokens_pending_count: number | null
          tokens_redeemed_count: number | null
          transactions_count: number
          venue_id: string
        }
        ComputedFields: never
        Insert: {
          cancelled_sales_total?: number
          cancelled_transactions_count?: number
          cash_difference?: number | null
          cash_expenses?: number | null
          cash_sales?: number | null
          closed_at?: string
          closed_by: string
          cogs_total?: number | null
          cost_data_complete?: boolean | null
          counted_cash?: number | null
          created_at?: string
          expected_cash?: number | null
          expenses_by_type?: NonNullable<Json>
          expenses_total?: number
          gross_margin?: number | null
          gross_margin_pct?: number | null
          gross_sales_total?: number
          id?: string
          jornada_id: string
          missing_cost_items?: Json | null
          net_operational_result?: number
          net_sales_total?: number
          opening_cash?: number | null
          pos_id?: string | null
          pos_type?: string | null
          sales_by_payment?: NonNullable<Json>
          tokens_cancelled_count?: number | null
          tokens_expired_count?: number | null
          tokens_issued_count?: number | null
          tokens_pending_count?: number | null
          tokens_redeemed_count?: number | null
          transactions_count?: number
          venue_id: string
        }
        Update: {
          cancelled_sales_total?: number
          cancelled_transactions_count?: number
          cash_difference?: number | null
          cash_expenses?: number | null
          cash_sales?: number | null
          closed_at?: string
          closed_by?: string
          cogs_total?: number | null
          cost_data_complete?: boolean | null
          counted_cash?: number | null
          created_at?: string
          expected_cash?: number | null
          expenses_by_type?: NonNullable<Json>
          expenses_total?: number
          gross_margin?: number | null
          gross_margin_pct?: number | null
          gross_sales_total?: number
          id?: string
          jornada_id?: string
          missing_cost_items?: Json | null
          net_operational_result?: number
          net_sales_total?: number
          opening_cash?: number | null
          pos_id?: string | null
          pos_type?: string | null
          sales_by_payment?: NonNullable<Json>
          tokens_cancelled_count?: number | null
          tokens_expired_count?: number | null
          tokens_issued_count?: number | null
          tokens_pending_count?: number | null
          tokens_redeemed_count?: number | null
          transactions_count?: number
          venue_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "jornada_financial_summary_closed_by_fkey"
            columns: ["closed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "jornada_financial_summary_jornada_id_fkey"
            columns: ["jornada_id"]
            isOneToOne: false
            referencedRelation: "jornadas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "jornada_financial_summary_pos_id_fkey"
            columns: ["pos_id"]
            isOneToOne: false
            referencedRelation: "pos_terminals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "jornada_financial_summary_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      jornada_notification_emails: {
        Row: {
          created_at: string
          created_by: string | null
          email: string
          id: string
          is_enabled: boolean
          label: string | null
          updated_at: string
          venue_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          email: string
          id?: string
          is_enabled?: boolean
          label?: string | null
          updated_at?: string
          venue_id: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          email?: string
          id?: string
          is_enabled?: boolean
          label?: string | null
          updated_at?: string
          venue_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "jornada_notification_emails_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      jornadas: {
        Row: {
          closed_by_user_id: string | null
          created_at: string
          estado: string
          fecha: string
          forced_at: string | null
          forced_by_user_id: string | null
          forced_close: boolean
          forced_reason: string | null
          hora_apertura: string | null
          hora_cierre: string | null
          id: string
          nombre: string
          numero_jornada: number
          observacion_cierre: string | null
          requires_review: boolean
          semana_inicio: string
          updated_at: string
          venue_id: string
        }
        ComputedFields: never
        Insert: {
          closed_by_user_id?: string | null
          created_at?: string
          estado?: string
          fecha: string
          forced_at?: string | null
          forced_by_user_id?: string | null
          forced_close?: boolean
          forced_reason?: string | null
          hora_apertura?: string | null
          hora_cierre?: string | null
          id?: string
          nombre?: string
          numero_jornada: number
          observacion_cierre?: string | null
          requires_review?: boolean
          semana_inicio: string
          updated_at?: string
          venue_id: string
        }
        Update: {
          closed_by_user_id?: string | null
          created_at?: string
          estado?: string
          fecha?: string
          forced_at?: string | null
          forced_by_user_id?: string | null
          forced_close?: boolean
          forced_reason?: string | null
          hora_apertura?: string | null
          hora_cierre?: string | null
          id?: string
          nombre?: string
          numero_jornada?: number
          observacion_cierre?: string | null
          requires_review?: boolean
          semana_inicio?: string
          updated_at?: string
          venue_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "jornadas_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      learning_product_mappings: {
        Row: {
          confidence: number
          created_at: string
          detected_multiplier: number
          id: string
          last_used_at: string
          product_id: string
          raw_text: string
          supplier_rut: string | null
          supplier_sku: string | null
          times_used: number
          venue_id: string
        }
        ComputedFields: never
        Insert: {
          confidence?: number
          created_at?: string
          detected_multiplier?: number
          id?: string
          last_used_at?: string
          product_id: string
          raw_text: string
          supplier_rut?: string | null
          supplier_sku?: string | null
          times_used?: number
          venue_id: string
        }
        Update: {
          confidence?: number
          created_at?: string
          detected_multiplier?: number
          id?: string
          last_used_at?: string
          product_id?: string
          raw_text?: string
          supplier_rut?: string | null
          supplier_sku?: string | null
          times_used?: number
          venue_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "learning_product_mappings_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "learning_product_mappings_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      login_attempts: {
        Row: {
          attempted_at: string
          failure_reason: string | null
          id: string
          ip_address: string | null
          rut_code: string
          success: boolean
          user_agent: string | null
          venue_id: string | null
        }
        ComputedFields: never
        Insert: {
          attempted_at?: string
          failure_reason?: string | null
          id?: string
          ip_address?: string | null
          rut_code: string
          success?: boolean
          user_agent?: string | null
          venue_id?: string | null
        }
        Update: {
          attempted_at?: string
          failure_reason?: string | null
          id?: string
          ip_address?: string | null
          rut_code?: string
          success?: boolean
          user_agent?: string | null
          venue_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "login_attempts_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      login_history: {
        Row: {
          id: string
          ip_address: string | null
          jornada_id: string | null
          login_at: string
          user_agent: string | null
          user_id: string
          venue_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          ip_address?: string | null
          jornada_id?: string | null
          login_at?: string
          user_agent?: string | null
          user_id: string
          venue_id: string
        }
        Update: {
          id?: string
          ip_address?: string | null
          jornada_id?: string | null
          login_at?: string
          user_agent?: string | null
          user_id?: string
          venue_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "login_history_jornada_id_fkey"
            columns: ["jornada_id"]
            isOneToOne: false
            referencedRelation: "jornadas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "login_history_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      notification_logs: {
        Row: {
          created_at: string
          email_subject: string | null
          error_message: string | null
          event_type: string
          id: string
          idempotency_key: string
          jornada_id: string | null
          recipient_email: string
          recipient_worker_id: string | null
          sent_at: string | null
          status: string
          venue_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email_subject?: string | null
          error_message?: string | null
          event_type: string
          id?: string
          idempotency_key: string
          jornada_id?: string | null
          recipient_email: string
          recipient_worker_id?: string | null
          sent_at?: string | null
          status?: string
          venue_id?: string | null
        }
        Update: {
          created_at?: string
          email_subject?: string | null
          error_message?: string | null
          event_type?: string
          id?: string
          idempotency_key?: string
          jornada_id?: string | null
          recipient_email?: string
          recipient_worker_id?: string | null
          sent_at?: string | null
          status?: string
          venue_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "notification_logs_jornada_id_fkey"
            columns: ["jornada_id"]
            isOneToOne: false
            referencedRelation: "jornadas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notification_logs_recipient_worker_id_fkey"
            columns: ["recipient_worker_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notification_logs_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      notification_preferences: {
        Row: {
          channel: string
          created_at: string
          event_type: string
          id: string
          is_enabled: boolean
          venue_id: string | null
          worker_id: string
        }
        ComputedFields: never
        Insert: {
          channel?: string
          created_at?: string
          event_type: string
          id?: string
          is_enabled?: boolean
          venue_id?: string | null
          worker_id: string
        }
        Update: {
          channel?: string
          created_at?: string
          event_type?: string
          id?: string
          is_enabled?: boolean
          venue_id?: string | null
          worker_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "notification_preferences_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notification_preferences_worker_id_fkey"
            columns: ["worker_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      open_bottle_events: {
        Row: {
          actor_user_id: string
          after_ml: number
          before_ml: number
          created_at: string
          delta_ml: number
          event_type: string
          id: string
          open_bottle_id: string
          reason: string | null
          related_token_id: string | null
        }
        ComputedFields: never
        Insert: {
          actor_user_id: string
          after_ml: number
          before_ml: number
          created_at?: string
          delta_ml: number
          event_type: string
          id?: string
          open_bottle_id: string
          reason?: string | null
          related_token_id?: string | null
        }
        Update: {
          actor_user_id?: string
          after_ml?: number
          before_ml?: number
          created_at?: string
          delta_ml?: number
          event_type?: string
          id?: string
          open_bottle_id?: string
          reason?: string | null
          related_token_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "open_bottle_events_open_bottle_id_fkey"
            columns: ["open_bottle_id"]
            isOneToOne: false
            referencedRelation: "open_bottles"
            referencedColumns: ["id"]
          },
        ]
      }
      open_bottles: {
        Row: {
          created_at: string
          id: string
          initial_ml: number
          label_code: string | null
          last_counted_at: string | null
          last_counted_ml: number | null
          location_id: string
          notes: string | null
          opened_at: string
          opened_by_user_id: string
          product_id: string
          remaining_ml: number
          status: string
          updated_at: string
          venue_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          initial_ml: number
          label_code?: string | null
          last_counted_at?: string | null
          last_counted_ml?: number | null
          location_id: string
          notes?: string | null
          opened_at?: string
          opened_by_user_id: string
          product_id: string
          remaining_ml: number
          status?: string
          updated_at?: string
          venue_id: string
        }
        Update: {
          created_at?: string
          id?: string
          initial_ml?: number
          label_code?: string | null
          last_counted_at?: string | null
          last_counted_ml?: number | null
          location_id?: string
          notes?: string | null
          opened_at?: string
          opened_by_user_id?: string
          product_id?: string
          remaining_ml?: number
          status?: string
          updated_at?: string
          venue_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "open_bottles_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "stock_locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "open_bottles_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "open_bottles_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      operational_expenses: {
        Row: {
          amount: number
          category: string
          created_at: string
          created_by: string
          description: string | null
          expense_date: string
          id: string
          net_amount: number
          specific_tax_amount: number
          supplier_source: string
          tax_notes: string | null
          total_amount: number
          vat_amount: number
          vat_rate: number
          venue_id: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          category: string
          created_at?: string
          created_by: string
          description?: string | null
          expense_date: string
          id?: string
          net_amount?: number
          specific_tax_amount?: number
          supplier_source?: string
          tax_notes?: string | null
          total_amount?: number
          vat_amount?: number
          vat_rate?: number
          venue_id: string
        }
        Update: {
          amount?: number
          category?: string
          created_at?: string
          created_by?: string
          description?: string | null
          expense_date?: string
          id?: string
          net_amount?: number
          specific_tax_amount?: number
          supplier_source?: string
          tax_notes?: string | null
          total_amount?: number
          vat_amount?: number
          vat_rate?: number
          venue_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "operational_expenses_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      passline_audit_items: {
        Row: {
          cocktail_id: string | null
          created_at: string
          id: string
          income_applied: boolean
          product_id: string | null
          product_name: string
          quantity: number
          session_id: string
          stock_applied: boolean
          total_amount: number
          unit_price: number
          venue_id: string
        }
        ComputedFields: never
        Insert: {
          cocktail_id?: string | null
          created_at?: string
          id?: string
          income_applied?: boolean
          product_id?: string | null
          product_name: string
          quantity?: number
          session_id: string
          stock_applied?: boolean
          total_amount?: number
          unit_price?: number
          venue_id: string
        }
        Update: {
          cocktail_id?: string | null
          created_at?: string
          id?: string
          income_applied?: boolean
          product_id?: string | null
          product_name?: string
          quantity?: number
          session_id?: string
          stock_applied?: boolean
          total_amount?: number
          unit_price?: number
          venue_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "passline_audit_items_cocktail_id_fkey"
            columns: ["cocktail_id"]
            isOneToOne: false
            referencedRelation: "cocktails"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "passline_audit_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "passline_audit_items_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "passline_audit_sessions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "passline_audit_items_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      passline_audit_sessions: {
        Row: {
          cogs_total: number
          created_at: string
          created_by: string
          id: string
          iva_amount: number
          jornada_id: string | null
          net_amount: number
          notes: string | null
          payment_amex: number
          payment_debito: number
          payment_diners: number
          payment_mastercard: number
          payment_otras: number
          payment_visa: number
          period_end: string | null
          period_start: string | null
          report_number: string
          session_date: string
          status: string
          total_amount: number
          total_txns: number
          totem_number: string
          updated_at: string
          venue_id: string
        }
        ComputedFields: never
        Insert: {
          cogs_total?: number
          created_at?: string
          created_by: string
          id?: string
          iva_amount?: number
          jornada_id?: string | null
          net_amount?: number
          notes?: string | null
          payment_amex?: number
          payment_debito?: number
          payment_diners?: number
          payment_mastercard?: number
          payment_otras?: number
          payment_visa?: number
          period_end?: string | null
          period_start?: string | null
          report_number: string
          session_date?: string
          status?: string
          total_amount?: number
          total_txns?: number
          totem_number: string
          updated_at?: string
          venue_id: string
        }
        Update: {
          cogs_total?: number
          created_at?: string
          created_by?: string
          id?: string
          iva_amount?: number
          jornada_id?: string | null
          net_amount?: number
          notes?: string | null
          payment_amex?: number
          payment_debito?: number
          payment_diners?: number
          payment_mastercard?: number
          payment_otras?: number
          payment_visa?: number
          period_end?: string | null
          period_start?: string | null
          report_number?: string
          session_date?: string
          status?: string
          total_amount?: number
          total_txns?: number
          totem_number?: string
          updated_at?: string
          venue_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "passline_audit_sessions_jornada_id_fkey"
            columns: ["jornada_id"]
            isOneToOne: false
            referencedRelation: "jornadas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "passline_audit_sessions_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      pickup_redemptions_log: {
        Row: {
          bar_location_id: string | null
          bartender_id: string
          created_at: string
          delivered_by_worker_id: string | null
          id: string
          items_snapshot: Json | null
          jornada_id: string | null
          metadata: Json | null
          pickup_token_id: string | null
          pos_id: string | null
          redeemed_at: string
          result: Database["public"]["Enums"]["redemption_result"]
          sale_id: string | null
          theoretical_consumption: Json | null
          venue_id: string
        }
        ComputedFields: never
        Insert: {
          bar_location_id?: string | null
          bartender_id: string
          created_at?: string
          delivered_by_worker_id?: string | null
          id?: string
          items_snapshot?: Json | null
          jornada_id?: string | null
          metadata?: Json | null
          pickup_token_id?: string | null
          pos_id?: string | null
          redeemed_at?: string
          result: Database["public"]["Enums"]["redemption_result"]
          sale_id?: string | null
          theoretical_consumption?: Json | null
          venue_id: string
        }
        Update: {
          bar_location_id?: string | null
          bartender_id?: string
          created_at?: string
          delivered_by_worker_id?: string | null
          id?: string
          items_snapshot?: Json | null
          jornada_id?: string | null
          metadata?: Json | null
          pickup_token_id?: string | null
          pos_id?: string | null
          redeemed_at?: string
          result?: Database["public"]["Enums"]["redemption_result"]
          sale_id?: string | null
          theoretical_consumption?: Json | null
          venue_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "pickup_redemptions_log_bar_location_id_fkey"
            columns: ["bar_location_id"]
            isOneToOne: false
            referencedRelation: "stock_locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pickup_redemptions_log_jornada_id_fkey"
            columns: ["jornada_id"]
            isOneToOne: false
            referencedRelation: "jornadas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pickup_redemptions_log_pickup_token_id_fkey"
            columns: ["pickup_token_id"]
            isOneToOne: false
            referencedRelation: "pickup_tokens"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pickup_redemptions_log_sale_id_fkey"
            columns: ["sale_id"]
            isOneToOne: false
            referencedRelation: "sales"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pickup_redemptions_log_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      pickup_tokens: {
        Row: {
          bar_location_id: string | null
          cover_cocktail_id: string | null
          cover_quantity: number | null
          created_at: string
          expires_at: string
          id: string
          issued_at: string
          jornada_id: string | null
          metadata: Json | null
          redeemed_at: string | null
          redeemed_by: string | null
          sale_id: string | null
          short_code: string
          source_type: string | null
          status: Database["public"]["Enums"]["pickup_token_status"]
          ticket_sale_id: string | null
          token: string
          venue_id: string | null
        }
        ComputedFields: never
        Insert: {
          bar_location_id?: string | null
          cover_cocktail_id?: string | null
          cover_quantity?: number | null
          created_at?: string
          expires_at?: string
          id?: string
          issued_at?: string
          jornada_id?: string | null
          metadata?: Json | null
          redeemed_at?: string | null
          redeemed_by?: string | null
          sale_id?: string | null
          short_code?: string
          source_type?: string | null
          status?: Database["public"]["Enums"]["pickup_token_status"]
          ticket_sale_id?: string | null
          token?: string
          venue_id?: string | null
        }
        Update: {
          bar_location_id?: string | null
          cover_cocktail_id?: string | null
          cover_quantity?: number | null
          created_at?: string
          expires_at?: string
          id?: string
          issued_at?: string
          jornada_id?: string | null
          metadata?: Json | null
          redeemed_at?: string | null
          redeemed_by?: string | null
          sale_id?: string | null
          short_code?: string
          source_type?: string | null
          status?: Database["public"]["Enums"]["pickup_token_status"]
          ticket_sale_id?: string | null
          token?: string
          venue_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "pickup_tokens_bar_location_id_fkey"
            columns: ["bar_location_id"]
            isOneToOne: false
            referencedRelation: "stock_locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pickup_tokens_cover_cocktail_id_fkey"
            columns: ["cover_cocktail_id"]
            isOneToOne: false
            referencedRelation: "cocktails"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pickup_tokens_jornada_id_fkey"
            columns: ["jornada_id"]
            isOneToOne: false
            referencedRelation: "jornadas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pickup_tokens_sale_id_fkey"
            columns: ["sale_id"]
            isOneToOne: false
            referencedRelation: "sales"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pickup_tokens_ticket_sale_id_fkey"
            columns: ["ticket_sale_id"]
            isOneToOne: false
            referencedRelation: "ticket_sales"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pickup_tokens_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      pos_terminals: {
        Row: {
          auto_print_enabled: boolean
          auto_redeem: boolean
          bar_location_id: string | null
          business_type: string | null
          code: string | null
          created_at: string
          id: string
          is_active: boolean
          is_cash_register: boolean
          location_id: string | null
          name: string
          pos_kind: string | null
          pos_type: string
          printer_name: string | null
          updated_at: string
          venue_id: string | null
          zone: string | null
        }
        ComputedFields: never
        Insert: {
          auto_print_enabled?: boolean
          auto_redeem?: boolean
          bar_location_id?: string | null
          business_type?: string | null
          code?: string | null
          created_at?: string
          id?: string
          is_active?: boolean
          is_cash_register?: boolean
          location_id?: string | null
          name: string
          pos_kind?: string | null
          pos_type?: string
          printer_name?: string | null
          updated_at?: string
          venue_id?: string | null
          zone?: string | null
        }
        Update: {
          auto_print_enabled?: boolean
          auto_redeem?: boolean
          bar_location_id?: string | null
          business_type?: string | null
          code?: string | null
          created_at?: string
          id?: string
          is_active?: boolean
          is_cash_register?: boolean
          location_id?: string | null
          name?: string
          pos_kind?: string | null
          pos_type?: string
          printer_name?: string | null
          updated_at?: string
          venue_id?: string | null
          zone?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "pos_terminals_bar_location_id_fkey"
            columns: ["bar_location_id"]
            isOneToOne: false
            referencedRelation: "stock_locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pos_terminals_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "stock_locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pos_terminals_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      print_jobs: {
        Row: {
          attempts: number
          created_at: string
          error_message: string | null
          id: string
          job_type: string
          jornada_id: string | null
          kind: string
          payload: NonNullable<Json>
          pickup_token_id: string | null
          pos_id: string | null
          print_status: string
          printed_at: string | null
          printer_name: string | null
          ref_key: string | null
          sale_id: string | null
          source: string | null
          user_id: string
          user_name: string | null
          venue_id: string
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          created_at?: string
          error_message?: string | null
          id?: string
          job_type?: string
          jornada_id?: string | null
          kind?: string
          payload?: NonNullable<Json>
          pickup_token_id?: string | null
          pos_id?: string | null
          print_status?: string
          printed_at?: string | null
          printer_name?: string | null
          ref_key?: string | null
          sale_id?: string | null
          source?: string | null
          user_id: string
          user_name?: string | null
          venue_id: string
        }
        Update: {
          attempts?: number
          created_at?: string
          error_message?: string | null
          id?: string
          job_type?: string
          jornada_id?: string | null
          kind?: string
          payload?: NonNullable<Json>
          pickup_token_id?: string | null
          pos_id?: string | null
          print_status?: string
          printed_at?: string | null
          printer_name?: string | null
          ref_key?: string | null
          sale_id?: string | null
          source?: string | null
          user_id?: string
          user_name?: string | null
          venue_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "print_jobs_pickup_token_id_fkey"
            columns: ["pickup_token_id"]
            isOneToOne: false
            referencedRelation: "pickup_tokens"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "print_jobs_pos_id_fkey"
            columns: ["pos_id"]
            isOneToOne: false
            referencedRelation: "pos_terminals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "print_jobs_sale_id_fkey"
            columns: ["sale_id"]
            isOneToOne: false
            referencedRelation: "sales"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "print_jobs_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      product_addons: {
        Row: {
          created_at: string | null
          description: string | null
          id: string
          is_active: boolean | null
          name: string
          price_modifier: number
          product_id: string | null
          quantity_ml: number | null
          updated_at: string | null
          venue_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          description?: string | null
          id?: string
          is_active?: boolean | null
          name: string
          price_modifier?: number
          product_id?: string | null
          quantity_ml?: number | null
          updated_at?: string | null
          venue_id: string
        }
        Update: {
          created_at?: string | null
          description?: string | null
          id?: string
          is_active?: boolean | null
          name?: string
          price_modifier?: number
          product_id?: string | null
          quantity_ml?: number | null
          updated_at?: string | null
          venue_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "product_addons_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      product_name_mappings: {
        Row: {
          created_at: string
          id: string
          normalized_name: string
          product_id: string
          raw_name: string
          updated_at: string
          usage_count: number | null
          venue_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          normalized_name: string
          product_id: string
          raw_name: string
          updated_at?: string
          usage_count?: number | null
          venue_id?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          normalized_name?: string
          product_id?: string
          raw_name?: string
          updated_at?: string
          usage_count?: number | null
          venue_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "product_name_mappings_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_name_mappings_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      products: {
        Row: {
          capacity_ml: number | null
          category: Database["public"]["Enums"]["product_category"]
          code: string
          cost_per_unit: number
          created_at: string | null
          current_stock: number
          id: string
          is_active_in_sales: boolean | null
          is_mixer: boolean | null
          minimum_stock: number
          name: string
          subcategory: string | null
          unit: string
          updated_at: string | null
          venue_id: string
        }
        ComputedFields: never
        Insert: {
          capacity_ml?: number | null
          category: Database["public"]["Enums"]["product_category"]
          code: string
          cost_per_unit?: number
          created_at?: string | null
          current_stock?: number
          id?: string
          is_active_in_sales?: boolean | null
          is_mixer?: boolean | null
          minimum_stock?: number
          name: string
          subcategory?: string | null
          unit?: string
          updated_at?: string | null
          venue_id: string
        }
        Update: {
          capacity_ml?: number | null
          category?: Database["public"]["Enums"]["product_category"]
          code?: string
          cost_per_unit?: number
          created_at?: string | null
          current_stock?: number
          id?: string
          is_active_in_sales?: boolean | null
          is_mixer?: boolean | null
          minimum_stock?: number
          name?: string
          subcategory?: string | null
          unit?: string
          updated_at?: string | null
          venue_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "products_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string | null
          email: string
          full_name: string | null
          id: string
          internal_email: string | null
          is_active: boolean | null
          notification_email: string | null
          pin_hash: string | null
          pin_updated_at: string | null
          point_of_sale: string | null
          rut_code: string | null
          venue_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          email: string
          full_name?: string | null
          id: string
          internal_email?: string | null
          is_active?: boolean | null
          notification_email?: string | null
          pin_hash?: string | null
          pin_updated_at?: string | null
          point_of_sale?: string | null
          rut_code?: string | null
          venue_id?: string | null
        }
        Update: {
          created_at?: string | null
          email?: string
          full_name?: string | null
          id?: string
          internal_email?: string | null
          is_active?: boolean | null
          notification_email?: string | null
          pin_hash?: string | null
          pin_updated_at?: string | null
          point_of_sale?: string | null
          rut_code?: string | null
          venue_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "profiles_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      provider_product_mappings: {
        Row: {
          confidence_score: number | null
          created_at: string | null
          id: string
          last_used_at: string | null
          product_id: string
          provider_name: string
          raw_product_name: string
          venue_id: string
        }
        ComputedFields: never
        Insert: {
          confidence_score?: number | null
          created_at?: string | null
          id?: string
          last_used_at?: string | null
          product_id: string
          provider_name: string
          raw_product_name: string
          venue_id: string
        }
        Update: {
          confidence_score?: number | null
          created_at?: string | null
          id?: string
          last_used_at?: string | null
          product_id?: string
          provider_name?: string
          raw_product_name?: string
          venue_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "provider_product_mappings_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "provider_product_mappings_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      purchase_documents: {
        Row: {
          audit_trail: Json | null
          confirmed_at: string | null
          confirmed_by: string | null
          created_at: string
          document_date: string | null
          document_number: string | null
          extracted_data: Json | null
          file_path: string
          file_type: string
          id: string
          iva_amount: number | null
          net_amount: number | null
          provider_name: string | null
          provider_rut: string | null
          raw_text: string | null
          specific_tax_amount: number | null
          status: string
          total_amount: number | null
          total_amount_gross: number | null
          updated_at: string
          venue_id: string | null
        }
        ComputedFields: never
        Insert: {
          audit_trail?: Json | null
          confirmed_at?: string | null
          confirmed_by?: string | null
          created_at?: string
          document_date?: string | null
          document_number?: string | null
          extracted_data?: Json | null
          file_path: string
          file_type: string
          id?: string
          iva_amount?: number | null
          net_amount?: number | null
          provider_name?: string | null
          provider_rut?: string | null
          raw_text?: string | null
          specific_tax_amount?: number | null
          status?: string
          total_amount?: number | null
          total_amount_gross?: number | null
          updated_at?: string
          venue_id?: string | null
        }
        Update: {
          audit_trail?: Json | null
          confirmed_at?: string | null
          confirmed_by?: string | null
          created_at?: string
          document_date?: string | null
          document_number?: string | null
          extracted_data?: Json | null
          file_path?: string
          file_type?: string
          id?: string
          iva_amount?: number | null
          net_amount?: number | null
          provider_name?: string | null
          provider_rut?: string | null
          raw_text?: string | null
          specific_tax_amount?: number | null
          status?: string
          total_amount?: number | null
          total_amount_gross?: number | null
          updated_at?: string
          venue_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "purchase_documents_confirmed_by_fkey"
            columns: ["confirmed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchase_documents_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      purchase_import_audit: {
        Row: {
          action: string
          created_at: string
          id: string
          new_state: Json | null
          previous_state: Json | null
          purchase_document_id: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          created_at?: string
          id?: string
          new_state?: Json | null
          previous_state?: Json | null
          purchase_document_id: string
          user_id?: string | null
        }
        Update: {
          action?: string
          created_at?: string
          id?: string
          new_state?: Json | null
          previous_state?: Json | null
          purchase_document_id?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "purchase_import_audit_purchase_document_id_fkey"
            columns: ["purchase_document_id"]
            isOneToOne: false
            referencedRelation: "purchase_documents"
            referencedColumns: ["id"]
          },
        ]
      }
      purchase_import_drafts: {
        Row: {
          computed_lines: NonNullable<Json>
          created_at: string
          discount_mode: string | null
          document_date: string | null
          document_number: string | null
          id: string
          iva_amount: number | null
          net_amount: number | null
          provider_name: string | null
          provider_rut: string | null
          purchase_document_id: string | null
          raw_extraction: Json | null
          status: string | null
          total_amount_gross: number | null
          updated_at: string
          user_id: string
          venue_id: string
        }
        ComputedFields: never
        Insert: {
          computed_lines?: NonNullable<Json>
          created_at?: string
          discount_mode?: string | null
          document_date?: string | null
          document_number?: string | null
          id?: string
          iva_amount?: number | null
          net_amount?: number | null
          provider_name?: string | null
          provider_rut?: string | null
          purchase_document_id?: string | null
          raw_extraction?: Json | null
          status?: string | null
          total_amount_gross?: number | null
          updated_at?: string
          user_id: string
          venue_id: string
        }
        Update: {
          computed_lines?: NonNullable<Json>
          created_at?: string
          discount_mode?: string | null
          document_date?: string | null
          document_number?: string | null
          id?: string
          iva_amount?: number | null
          net_amount?: number | null
          provider_name?: string | null
          provider_rut?: string | null
          purchase_document_id?: string | null
          raw_extraction?: Json | null
          status?: string | null
          total_amount_gross?: number | null
          updated_at?: string
          user_id?: string
          venue_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "purchase_import_drafts_purchase_document_id_fkey"
            columns: ["purchase_document_id"]
            isOneToOne: false
            referencedRelation: "purchase_documents"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchase_import_drafts_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      purchase_import_lines: {
        Row: {
          classification: string
          cost_unit_net: number
          created_at: string
          detected_multiplier: number
          discount_pct: number | null
          id: string
          line_index: number
          line_total_net: number | null
          net_line_amount: number
          notes: string | null
          product_id: string | null
          purchase_import_id: string
          qty_invoiced: number | null
          raw_text: string | null
          status: string
          supplier_sku: string | null
          tax_amount: number
          tax_category_id: string | null
          tax_rate: number | null
          unit_price_net: number | null
          units_real: number
        }
        ComputedFields: never
        Insert: {
          classification?: string
          cost_unit_net?: number
          created_at?: string
          detected_multiplier?: number
          discount_pct?: number | null
          id?: string
          line_index?: number
          line_total_net?: number | null
          net_line_amount?: number
          notes?: string | null
          product_id?: string | null
          purchase_import_id: string
          qty_invoiced?: number | null
          raw_text?: string | null
          status?: string
          supplier_sku?: string | null
          tax_amount?: number
          tax_category_id?: string | null
          tax_rate?: number | null
          unit_price_net?: number | null
          units_real?: number
        }
        Update: {
          classification?: string
          cost_unit_net?: number
          created_at?: string
          detected_multiplier?: number
          discount_pct?: number | null
          id?: string
          line_index?: number
          line_total_net?: number | null
          net_line_amount?: number
          notes?: string | null
          product_id?: string | null
          purchase_import_id?: string
          qty_invoiced?: number | null
          raw_text?: string | null
          status?: string
          supplier_sku?: string | null
          tax_amount?: number
          tax_category_id?: string | null
          tax_rate?: number | null
          unit_price_net?: number | null
          units_real?: number
        }
        Relationships: [
          {
            foreignKeyName: "purchase_import_lines_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchase_import_lines_purchase_import_id_fkey"
            columns: ["purchase_import_id"]
            isOneToOne: false
            referencedRelation: "purchase_imports"
            referencedColumns: ["id"]
          },
        ]
      }
      purchase_import_taxes: {
        Row: {
          created_at: string
          id: string
          purchase_import_id: string
          tax_amount: number
          tax_label: string
          tax_type: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          purchase_import_id: string
          tax_amount?: number
          tax_label: string
          tax_type: string
        }
        Update: {
          created_at?: string
          id?: string
          purchase_import_id?: string
          tax_amount?: number
          tax_label?: string
          tax_type?: string
        }
        Relationships: [
          {
            foreignKeyName: "purchase_import_taxes_purchase_import_id_fkey"
            columns: ["purchase_import_id"]
            isOneToOne: false
            referencedRelation: "purchase_imports"
            referencedColumns: ["id"]
          },
        ]
      }
      purchase_imports: {
        Row: {
          created_at: string
          created_by: string | null
          currency: string
          document_date: string | null
          document_number: string | null
          financial_summary: Json | null
          iaba_10_total: number
          iaba_18_total: number
          id: string
          ila_cerveza_total: number
          ila_destilados_total: number
          ila_vino_total: number
          issues_count: number
          location_id: string
          net_subtotal: number | null
          raw_extraction_json: Json | null
          raw_file_url: string | null
          specific_taxes_total: number
          status: string
          supplier_name: string | null
          supplier_rut: string | null
          total_amount: number | null
          updated_at: string
          vat_amount: number | null
          venue_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          currency?: string
          document_date?: string | null
          document_number?: string | null
          financial_summary?: Json | null
          iaba_10_total?: number
          iaba_18_total?: number
          id?: string
          ila_cerveza_total?: number
          ila_destilados_total?: number
          ila_vino_total?: number
          issues_count?: number
          location_id: string
          net_subtotal?: number | null
          raw_extraction_json?: Json | null
          raw_file_url?: string | null
          specific_taxes_total?: number
          status?: string
          supplier_name?: string | null
          supplier_rut?: string | null
          total_amount?: number | null
          updated_at?: string
          vat_amount?: number | null
          venue_id: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          currency?: string
          document_date?: string | null
          document_number?: string | null
          financial_summary?: Json | null
          iaba_10_total?: number
          iaba_18_total?: number
          id?: string
          ila_cerveza_total?: number
          ila_destilados_total?: number
          ila_vino_total?: number
          issues_count?: number
          location_id?: string
          net_subtotal?: number | null
          raw_extraction_json?: Json | null
          raw_file_url?: string | null
          specific_taxes_total?: number
          status?: string
          supplier_name?: string | null
          supplier_rut?: string | null
          total_amount?: number | null
          updated_at?: string
          vat_amount?: number | null
          venue_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "purchase_imports_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "stock_locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchase_imports_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      purchase_items: {
        Row: {
          classification: string | null
          confirmed_quantity: number | null
          confirmed_unit_price: number | null
          conversion_factor: number | null
          created_at: string
          discount_amount: number | null
          discount_percent: number | null
          expense_category: string | null
          extracted_quantity: number | null
          extracted_total: number | null
          extracted_unit_price: number | null
          extracted_uom: string | null
          id: string
          is_confirmed: boolean | null
          item_status: string | null
          match_confidence: number | null
          matched_product_id: string | null
          normalized_quantity: number | null
          normalized_unit_cost: number | null
          purchase_document_id: string
          raw_product_name: string
          subtotal_before_discount: number | null
          tax_category: string | null
          tax_iaba_10: number | null
          tax_iaba_18: number | null
          tax_ila_cer: number | null
          tax_ila_lic: number | null
          tax_ila_vin: number | null
          venue_id: string | null
        }
        ComputedFields: never
        Insert: {
          classification?: string | null
          confirmed_quantity?: number | null
          confirmed_unit_price?: number | null
          conversion_factor?: number | null
          created_at?: string
          discount_amount?: number | null
          discount_percent?: number | null
          expense_category?: string | null
          extracted_quantity?: number | null
          extracted_total?: number | null
          extracted_unit_price?: number | null
          extracted_uom?: string | null
          id?: string
          is_confirmed?: boolean | null
          item_status?: string | null
          match_confidence?: number | null
          matched_product_id?: string | null
          normalized_quantity?: number | null
          normalized_unit_cost?: number | null
          purchase_document_id: string
          raw_product_name: string
          subtotal_before_discount?: number | null
          tax_category?: string | null
          tax_iaba_10?: number | null
          tax_iaba_18?: number | null
          tax_ila_cer?: number | null
          tax_ila_lic?: number | null
          tax_ila_vin?: number | null
          venue_id?: string | null
        }
        Update: {
          classification?: string | null
          confirmed_quantity?: number | null
          confirmed_unit_price?: number | null
          conversion_factor?: number | null
          created_at?: string
          discount_amount?: number | null
          discount_percent?: number | null
          expense_category?: string | null
          extracted_quantity?: number | null
          extracted_total?: number | null
          extracted_unit_price?: number | null
          extracted_uom?: string | null
          id?: string
          is_confirmed?: boolean | null
          item_status?: string | null
          match_confidence?: number | null
          matched_product_id?: string | null
          normalized_quantity?: number | null
          normalized_unit_cost?: number | null
          purchase_document_id?: string
          raw_product_name?: string
          subtotal_before_discount?: number | null
          tax_category?: string | null
          tax_iaba_10?: number | null
          tax_iaba_18?: number | null
          tax_ila_cer?: number | null
          tax_ila_lic?: number | null
          tax_ila_vin?: number | null
          venue_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "purchase_items_matched_product_id_fkey"
            columns: ["matched_product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchase_items_purchase_document_id_fkey"
            columns: ["purchase_document_id"]
            isOneToOne: false
            referencedRelation: "purchase_documents"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchase_items_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      purchase_lines: {
        Row: {
          cost_unit_net: number
          created_at: string
          id: string
          line_total_net: number
          product_id: string
          purchase_id: string
          units_real: number
        }
        ComputedFields: never
        Insert: {
          cost_unit_net: number
          created_at?: string
          id?: string
          line_total_net: number
          product_id: string
          purchase_id: string
          units_real: number
        }
        Update: {
          cost_unit_net?: number
          created_at?: string
          id?: string
          line_total_net?: number
          product_id?: string
          purchase_id?: string
          units_real?: number
        }
        Relationships: [
          {
            foreignKeyName: "purchase_lines_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchase_lines_purchase_id_fkey"
            columns: ["purchase_id"]
            isOneToOne: false
            referencedRelation: "purchases"
            referencedColumns: ["id"]
          },
        ]
      }
      purchases: {
        Row: {
          confirmed_at: string | null
          confirmed_by: string | null
          created_at: string
          document_date: string | null
          document_number: string | null
          id: string
          location_id: string
          net_subtotal: number | null
          purchase_import_id: string | null
          supplier_name: string | null
          supplier_rut: string | null
          total_amount: number | null
          vat_credit: number | null
          venue_id: string
        }
        ComputedFields: never
        Insert: {
          confirmed_at?: string | null
          confirmed_by?: string | null
          created_at?: string
          document_date?: string | null
          document_number?: string | null
          id?: string
          location_id: string
          net_subtotal?: number | null
          purchase_import_id?: string | null
          supplier_name?: string | null
          supplier_rut?: string | null
          total_amount?: number | null
          vat_credit?: number | null
          venue_id: string
        }
        Update: {
          confirmed_at?: string | null
          confirmed_by?: string | null
          created_at?: string
          document_date?: string | null
          document_number?: string | null
          id?: string
          location_id?: string
          net_subtotal?: number | null
          purchase_import_id?: string | null
          supplier_name?: string | null
          supplier_rut?: string | null
          total_amount?: number | null
          vat_credit?: number | null
          venue_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "purchases_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "stock_locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchases_purchase_import_id_fkey"
            columns: ["purchase_import_id"]
            isOneToOne: true
            referencedRelation: "purchase_imports"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchases_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      replenishment_plan_items: {
        Row: {
          created_at: string
          id: string
          product_id: string
          quantity: number
          replenishment_plan_id: string
          to_location_id: string
          venue_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          product_id: string
          quantity: number
          replenishment_plan_id: string
          to_location_id: string
          venue_id: string
        }
        Update: {
          created_at?: string
          id?: string
          product_id?: string
          quantity?: number
          replenishment_plan_id?: string
          to_location_id?: string
          venue_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "replenishment_plan_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "replenishment_plan_items_replenishment_plan_id_fkey"
            columns: ["replenishment_plan_id"]
            isOneToOne: false
            referencedRelation: "replenishment_plans"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "replenishment_plan_items_to_location_id_fkey"
            columns: ["to_location_id"]
            isOneToOne: false
            referencedRelation: "stock_locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "replenishment_plan_items_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      replenishment_plans: {
        Row: {
          applied_at: string | null
          created_at: string
          created_by: string
          id: string
          jornada_id: string | null
          name: string
          plan_date: string
          status: Database["public"]["Enums"]["replenishment_plan_status"]
          updated_at: string
          venue_id: string
        }
        ComputedFields: never
        Insert: {
          applied_at?: string | null
          created_at?: string
          created_by: string
          id?: string
          jornada_id?: string | null
          name: string
          plan_date?: string
          status?: Database["public"]["Enums"]["replenishment_plan_status"]
          updated_at?: string
          venue_id: string
        }
        Update: {
          applied_at?: string | null
          created_at?: string
          created_by?: string
          id?: string
          jornada_id?: string | null
          name?: string
          plan_date?: string
          status?: Database["public"]["Enums"]["replenishment_plan_status"]
          updated_at?: string
          venue_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "replenishment_plans_jornada_id_fkey"
            columns: ["jornada_id"]
            isOneToOne: false
            referencedRelation: "jornadas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "replenishment_plans_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      replenishment_requests: {
        Row: {
          created_at: string
          id: string
          is_emergency: boolean
          location_id: string
          notes: string | null
          product_id: string
          requested_by_user_id: string
          requested_quantity: number
          review_notes: string | null
          reviewed_at: string | null
          reviewed_by_user_id: string | null
          status: string
          updated_at: string
          venue_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_emergency?: boolean
          location_id: string
          notes?: string | null
          product_id: string
          requested_by_user_id: string
          requested_quantity: number
          review_notes?: string | null
          reviewed_at?: string | null
          reviewed_by_user_id?: string | null
          status?: string
          updated_at?: string
          venue_id: string
        }
        Update: {
          created_at?: string
          id?: string
          is_emergency?: boolean
          location_id?: string
          notes?: string | null
          product_id?: string
          requested_by_user_id?: string
          requested_quantity?: number
          review_notes?: string | null
          reviewed_at?: string | null
          reviewed_by_user_id?: string | null
          status?: string
          updated_at?: string
          venue_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "replenishment_requests_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "stock_locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "replenishment_requests_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "replenishment_requests_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      resettable_tables: {
        Row: {
          created_at: string
          danger_level: number
          description: string | null
          is_enabled: boolean
          key: string
          sort_order: number
          table_name: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          danger_level?: number
          description?: string | null
          is_enabled?: boolean
          key: string
          sort_order?: number
          table_name: string
        }
        Update: {
          created_at?: string
          danger_level?: number
          description?: string | null
          is_enabled?: boolean
          key?: string
          sort_order?: number
          table_name?: string
        }
        Relationships: []
      }
      sale_item_addons: {
        Row: {
          addon_id: string | null
          addon_name: string
          created_at: string | null
          id: string
          price_modifier: number
          sale_item_id: string
        }
        ComputedFields: never
        Insert: {
          addon_id?: string | null
          addon_name: string
          created_at?: string | null
          id?: string
          price_modifier?: number
          sale_item_id: string
        }
        Update: {
          addon_id?: string | null
          addon_name?: string
          created_at?: string | null
          id?: string
          price_modifier?: number
          sale_item_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "sale_item_addons_addon_id_fkey"
            columns: ["addon_id"]
            isOneToOne: false
            referencedRelation: "product_addons"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sale_item_addons_sale_item_id_fkey"
            columns: ["sale_item_id"]
            isOneToOne: false
            referencedRelation: "sale_items"
            referencedColumns: ["id"]
          },
        ]
      }
      sale_items: {
        Row: {
          cocktail_id: string
          created_at: string | null
          id: string
          quantity: number
          sale_id: string
          subtotal: number
          unit_price: number
          venue_id: string
        }
        ComputedFields: never
        Insert: {
          cocktail_id: string
          created_at?: string | null
          id?: string
          quantity: number
          sale_id: string
          subtotal: number
          unit_price: number
          venue_id: string
        }
        Update: {
          cocktail_id?: string
          created_at?: string | null
          id?: string
          quantity?: number
          sale_id?: string
          subtotal?: number
          unit_price?: number
          venue_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "sale_items_cocktail_id_fkey"
            columns: ["cocktail_id"]
            isOneToOne: false
            referencedRelation: "cocktails"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sale_items_sale_id_fkey"
            columns: ["sale_id"]
            isOneToOne: false
            referencedRelation: "sales"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sale_items_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      sales: {
        Row: {
          bar_location_id: string | null
          created_at: string | null
          id: string
          is_cancelled: boolean | null
          iva_debit_amount: number | null
          jornada_id: string
          net_amount: number | null
          payment_method: Database["public"]["Enums"]["payment_method"]
          payment_status: string
          point_of_sale: string
          pos_id: string
          receipt_source: string | null
          sale_category: string
          sale_number: string
          seller_id: string
          total_amount: number
          vat_rate: number | null
          venue_id: string
        }
        ComputedFields: never
        Insert: {
          bar_location_id?: string | null
          created_at?: string | null
          id?: string
          is_cancelled?: boolean | null
          iva_debit_amount?: number | null
          jornada_id: string
          net_amount?: number | null
          payment_method?: Database["public"]["Enums"]["payment_method"]
          payment_status?: string
          point_of_sale: string
          pos_id: string
          receipt_source?: string | null
          sale_category?: string
          sale_number: string
          seller_id: string
          total_amount?: number
          vat_rate?: number | null
          venue_id: string
        }
        Update: {
          bar_location_id?: string | null
          created_at?: string | null
          id?: string
          is_cancelled?: boolean | null
          iva_debit_amount?: number | null
          jornada_id?: string
          net_amount?: number | null
          payment_method?: Database["public"]["Enums"]["payment_method"]
          payment_status?: string
          point_of_sale?: string
          pos_id?: string
          receipt_source?: string | null
          sale_category?: string
          sale_number?: string
          seller_id?: string
          total_amount?: number
          vat_rate?: number | null
          venue_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "sales_bar_location_id_fkey"
            columns: ["bar_location_id"]
            isOneToOne: false
            referencedRelation: "stock_locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sales_jornada_id_fkey"
            columns: ["jornada_id"]
            isOneToOne: false
            referencedRelation: "jornadas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sales_pos_id_fkey"
            columns: ["pos_id"]
            isOneToOne: false
            referencedRelation: "pos_terminals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sales_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      sales_documents: {
        Row: {
          created_at: string
          document_type: Database["public"]["Enums"]["document_type"]
          error_message: string | null
          folio: string | null
          id: string
          idempotency_key: string | null
          issued_at: string | null
          last_attempt_at: string | null
          next_retry_at: string | null
          pdf_url: string | null
          provider: string
          provider_ref: string | null
          retry_count: number
          sale_id: string
          status: Database["public"]["Enums"]["document_status"]
          updated_at: string
          venue_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          document_type?: Database["public"]["Enums"]["document_type"]
          error_message?: string | null
          folio?: string | null
          id?: string
          idempotency_key?: string | null
          issued_at?: string | null
          last_attempt_at?: string | null
          next_retry_at?: string | null
          pdf_url?: string | null
          provider?: string
          provider_ref?: string | null
          retry_count?: number
          sale_id: string
          status?: Database["public"]["Enums"]["document_status"]
          updated_at?: string
          venue_id: string
        }
        Update: {
          created_at?: string
          document_type?: Database["public"]["Enums"]["document_type"]
          error_message?: string | null
          folio?: string | null
          id?: string
          idempotency_key?: string | null
          issued_at?: string | null
          last_attempt_at?: string | null
          next_retry_at?: string | null
          pdf_url?: string | null
          provider?: string
          provider_ref?: string | null
          retry_count?: number
          sale_id?: string
          status?: Database["public"]["Enums"]["document_status"]
          updated_at?: string
          venue_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "sales_documents_sale_id_fkey"
            columns: ["sale_id"]
            isOneToOne: true
            referencedRelation: "sales"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sales_documents_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      shift_count_lines: {
        Row: {
          alerted: boolean
          count_id: string
          created_at: string
          delta: number
          id: string
          pct_diff: number
          product_id: string
          real_qty: number
          theoretical: number
        }
        ComputedFields: never
        Insert: {
          alerted?: boolean
          count_id: string
          created_at?: string
          delta: number
          id?: string
          pct_diff: number
          product_id: string
          real_qty: number
          theoretical: number
        }
        Update: {
          alerted?: boolean
          count_id?: string
          created_at?: string
          delta?: number
          id?: string
          pct_diff?: number
          product_id?: string
          real_qty?: number
          theoretical?: number
        }
        Relationships: [
          {
            foreignKeyName: "shift_count_lines_count_id_fkey"
            columns: ["count_id"]
            isOneToOne: false
            referencedRelation: "shift_counts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "shift_count_lines_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      shift_counts: {
        Row: {
          alerted_lines: number
          created_at: string
          id: string
          jornada_id: string | null
          location_id: string
          max_variance_pct: number
          notes: string | null
          threshold_pct: number
          total_lines: number
          user_id: string | null
          venue_id: string
        }
        ComputedFields: never
        Insert: {
          alerted_lines?: number
          created_at?: string
          id?: string
          jornada_id?: string | null
          location_id: string
          max_variance_pct?: number
          notes?: string | null
          threshold_pct?: number
          total_lines?: number
          user_id?: string | null
          venue_id: string
        }
        Update: {
          alerted_lines?: number
          created_at?: string
          id?: string
          jornada_id?: string | null
          location_id?: string
          max_variance_pct?: number
          notes?: string | null
          threshold_pct?: number
          total_lines?: number
          user_id?: string | null
          venue_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "shift_counts_jornada_id_fkey"
            columns: ["jornada_id"]
            isOneToOne: false
            referencedRelation: "jornadas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "shift_counts_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "stock_locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "shift_counts_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      sidebar_config: {
        Row: {
          created_at: string
          external_path: string | null
          feature_flag: string | null
          icon_name: string
          id: string
          is_enabled: boolean
          menu_key: string
          menu_label: string
          role: string
          sort_order: number
          updated_at: string
          venue_id: string
          view_type: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          external_path?: string | null
          feature_flag?: string | null
          icon_name?: string
          id?: string
          is_enabled?: boolean
          menu_key: string
          menu_label: string
          role: string
          sort_order?: number
          updated_at?: string
          venue_id: string
          view_type: string
        }
        Update: {
          created_at?: string
          external_path?: string | null
          feature_flag?: string | null
          icon_name?: string
          id?: string
          is_enabled?: boolean
          menu_key?: string
          menu_label?: string
          role?: string
          sort_order?: number
          updated_at?: string
          venue_id?: string
          view_type?: string
        }
        Relationships: [
          {
            foreignKeyName: "sidebar_config_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      specific_tax_categories: {
        Row: {
          code: string | null
          created_at: string
          id: string
          is_active: boolean
          label: string | null
          name: string
          rate_pct: number
          venue_id: string | null
        }
        ComputedFields: never
        Insert: {
          code?: string | null
          created_at?: string
          id?: string
          is_active?: boolean
          label?: string | null
          name: string
          rate_pct?: number
          venue_id?: string | null
        }
        Update: {
          code?: string | null
          created_at?: string
          id?: string
          is_active?: boolean
          label?: string | null
          name?: string
          rate_pct?: number
          venue_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "specific_tax_categories_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      stock_alerts: {
        Row: {
          alert_type: string
          created_at: string | null
          id: string
          is_read: boolean | null
          jornada_id: string | null
          message: string
          product_id: string | null
          venue_id: string
        }
        ComputedFields: never
        Insert: {
          alert_type?: string
          created_at?: string | null
          id?: string
          is_read?: boolean | null
          jornada_id?: string | null
          message: string
          product_id?: string | null
          venue_id: string
        }
        Update: {
          alert_type?: string
          created_at?: string | null
          id?: string
          is_read?: boolean | null
          jornada_id?: string | null
          message?: string
          product_id?: string | null
          venue_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "stock_alerts_jornada_id_fkey"
            columns: ["jornada_id"]
            isOneToOne: false
            referencedRelation: "jornadas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_alerts_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_alerts_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      stock_balances: {
        Row: {
          created_at: string
          id: string
          location_id: string
          product_id: string
          quantity: number
          updated_at: string
          venue_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          location_id: string
          product_id: string
          quantity?: number
          updated_at?: string
          venue_id: string
        }
        Update: {
          created_at?: string
          id?: string
          location_id?: string
          product_id?: string
          quantity?: number
          updated_at?: string
          venue_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "stock_balances_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "stock_locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_balances_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_balances_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      stock_import_batches: {
        Row: {
          approved_at: string | null
          approved_by: string | null
          batch_type: string
          created_at: string
          file_name: string | null
          id: string
          invalid_count: number
          row_count: number
          status: string
          summary_json: NonNullable<Json>
          uploaded_at: string
          uploaded_by: string
          valid_count: number
          venue_id: string
        }
        ComputedFields: never
        Insert: {
          approved_at?: string | null
          approved_by?: string | null
          batch_type: string
          created_at?: string
          file_name?: string | null
          id?: string
          invalid_count?: number
          row_count?: number
          status?: string
          summary_json?: NonNullable<Json>
          uploaded_at?: string
          uploaded_by: string
          valid_count?: number
          venue_id: string
        }
        Update: {
          approved_at?: string | null
          approved_by?: string | null
          batch_type?: string
          created_at?: string
          file_name?: string | null
          id?: string
          invalid_count?: number
          row_count?: number
          status?: string
          summary_json?: NonNullable<Json>
          uploaded_at?: string
          uploaded_by?: string
          valid_count?: number
          venue_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "stock_import_batches_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      stock_import_rows: {
        Row: {
          batch_id: string
          computed_base_qty: number | null
          created_at: string
          errors: string[] | null
          id: string
          is_valid: boolean
          location_destino_id: string | null
          location_origen_id: string | null
          match_confidence: string | null
          product_id: string | null
          product_name_excel: string | null
          product_name_matched: string | null
          quantity: number | null
          raw_data: NonNullable<Json>
          row_index: number
          stock_real: number | null
          stock_teorico: number | null
          tipo_consumo: string | null
          unidad_detectada: string | null
          unit_cost: number | null
        }
        ComputedFields: never
        Insert: {
          batch_id: string
          computed_base_qty?: number | null
          created_at?: string
          errors?: string[] | null
          id?: string
          is_valid?: boolean
          location_destino_id?: string | null
          location_origen_id?: string | null
          match_confidence?: string | null
          product_id?: string | null
          product_name_excel?: string | null
          product_name_matched?: string | null
          quantity?: number | null
          raw_data?: NonNullable<Json>
          row_index: number
          stock_real?: number | null
          stock_teorico?: number | null
          tipo_consumo?: string | null
          unidad_detectada?: string | null
          unit_cost?: number | null
        }
        Update: {
          batch_id?: string
          computed_base_qty?: number | null
          created_at?: string
          errors?: string[] | null
          id?: string
          is_valid?: boolean
          location_destino_id?: string | null
          location_origen_id?: string | null
          match_confidence?: string | null
          product_id?: string | null
          product_name_excel?: string | null
          product_name_matched?: string | null
          quantity?: number | null
          raw_data?: NonNullable<Json>
          row_index?: number
          stock_real?: number | null
          stock_teorico?: number | null
          tipo_consumo?: string | null
          unidad_detectada?: string | null
          unit_cost?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "stock_import_rows_batch_id_fkey"
            columns: ["batch_id"]
            isOneToOne: false
            referencedRelation: "stock_import_batches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_import_rows_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      stock_intake_batches: {
        Row: {
          created_at: string
          created_by: string
          default_location_id: string | null
          id: string
          items_count: number
          notes: string | null
          total_amount: number
          total_net: number
          total_other_tax: number
          total_specific_tax: number
          total_vat: number
          venue_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by: string
          default_location_id?: string | null
          id?: string
          items_count?: number
          notes?: string | null
          total_amount?: number
          total_net?: number
          total_other_tax?: number
          total_specific_tax?: number
          total_vat?: number
          venue_id: string
        }
        Update: {
          created_at?: string
          created_by?: string
          default_location_id?: string | null
          id?: string
          items_count?: number
          notes?: string | null
          total_amount?: number
          total_net?: number
          total_other_tax?: number
          total_specific_tax?: number
          total_vat?: number
          venue_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "stock_intake_batches_default_location_id_fkey"
            columns: ["default_location_id"]
            isOneToOne: false
            referencedRelation: "stock_locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_intake_batches_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      stock_intake_items: {
        Row: {
          batch_id: string
          created_at: string
          id: string
          location_id: string
          net_unit_cost: number
          other_tax_unit: number
          product_id: string
          quantity: number
          specific_tax_unit: number
          tax_category_id: string | null
          total_line: number
          total_unit: number
          vat_unit: number
          venue_id: string
        }
        ComputedFields: never
        Insert: {
          batch_id: string
          created_at?: string
          id?: string
          location_id: string
          net_unit_cost: number
          other_tax_unit?: number
          product_id: string
          quantity: number
          specific_tax_unit?: number
          tax_category_id?: string | null
          total_line?: number
          total_unit?: number
          vat_unit?: number
          venue_id: string
        }
        Update: {
          batch_id?: string
          created_at?: string
          id?: string
          location_id?: string
          net_unit_cost?: number
          other_tax_unit?: number
          product_id?: string
          quantity?: number
          specific_tax_unit?: number
          tax_category_id?: string | null
          total_line?: number
          total_unit?: number
          vat_unit?: number
          venue_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "stock_intake_items_batch_id_fkey"
            columns: ["batch_id"]
            isOneToOne: false
            referencedRelation: "stock_intake_batches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_intake_items_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "stock_locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_intake_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_intake_items_tax_category_id_fkey"
            columns: ["tax_category_id"]
            isOneToOne: false
            referencedRelation: "specific_tax_categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_intake_items_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      stock_location_minimums: {
        Row: {
          created_at: string
          id: string
          location_id: string
          minimum_stock: number
          product_id: string
          updated_at: string
          venue_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          location_id: string
          minimum_stock?: number
          product_id: string
          updated_at?: string
          venue_id: string
        }
        Update: {
          created_at?: string
          id?: string
          location_id?: string
          minimum_stock?: number
          product_id?: string
          updated_at?: string
          venue_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "stock_location_minimums_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "stock_locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_location_minimums_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_location_minimums_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      stock_locations: {
        Row: {
          created_at: string
          id: string
          is_active: boolean
          name: string
          type: Database["public"]["Enums"]["location_type"]
          updated_at: string
          venue_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_active?: boolean
          name: string
          type: Database["public"]["Enums"]["location_type"]
          updated_at?: string
          venue_id?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          is_active?: boolean
          name?: string
          type?: Database["public"]["Enums"]["location_type"]
          updated_at?: string
          venue_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "stock_locations_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      stock_lots: {
        Row: {
          created_at: string
          expires_at: string
          id: string
          is_depleted: boolean
          location_id: string
          product_id: string
          quantity: number
          received_at: string
          source: string
          updated_at: string
          venue_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          expires_at: string
          id?: string
          is_depleted?: boolean
          location_id: string
          product_id: string
          quantity?: number
          received_at?: string
          source?: string
          updated_at?: string
          venue_id: string
        }
        Update: {
          created_at?: string
          expires_at?: string
          id?: string
          is_depleted?: boolean
          location_id?: string
          product_id?: string
          quantity?: number
          received_at?: string
          source?: string
          updated_at?: string
          venue_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "stock_lots_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "stock_locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_lots_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_lots_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      stock_movements: {
        Row: {
          created_at: string | null
          from_location_id: string | null
          id: string
          jornada_id: string | null
          movement_type: Database["public"]["Enums"]["movement_type"]
          notes: string | null
          percent_visual: number | null
          pickup_token_id: string | null
          product_id: string | null
          quantity: number
          source_type: string | null
          specific_tax_amount: number | null
          stock_lot_id: string | null
          to_location_id: string | null
          total_cost_snapshot: number | null
          transfer_id: string | null
          unit_cost: number | null
          unit_cost_snapshot: number | null
          vat_amount: number | null
          venue_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          from_location_id?: string | null
          id?: string
          jornada_id?: string | null
          movement_type: Database["public"]["Enums"]["movement_type"]
          notes?: string | null
          percent_visual?: number | null
          pickup_token_id?: string | null
          product_id?: string | null
          quantity: number
          source_type?: string | null
          specific_tax_amount?: number | null
          stock_lot_id?: string | null
          to_location_id?: string | null
          total_cost_snapshot?: number | null
          transfer_id?: string | null
          unit_cost?: number | null
          unit_cost_snapshot?: number | null
          vat_amount?: number | null
          venue_id: string
        }
        Update: {
          created_at?: string | null
          from_location_id?: string | null
          id?: string
          jornada_id?: string | null
          movement_type?: Database["public"]["Enums"]["movement_type"]
          notes?: string | null
          percent_visual?: number | null
          pickup_token_id?: string | null
          product_id?: string | null
          quantity?: number
          source_type?: string | null
          specific_tax_amount?: number | null
          stock_lot_id?: string | null
          to_location_id?: string | null
          total_cost_snapshot?: number | null
          transfer_id?: string | null
          unit_cost?: number | null
          unit_cost_snapshot?: number | null
          vat_amount?: number | null
          venue_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "stock_movements_from_location_id_fkey"
            columns: ["from_location_id"]
            isOneToOne: false
            referencedRelation: "stock_locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_movements_jornada_id_fkey"
            columns: ["jornada_id"]
            isOneToOne: false
            referencedRelation: "jornadas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_movements_pickup_token_id_fkey"
            columns: ["pickup_token_id"]
            isOneToOne: false
            referencedRelation: "pickup_tokens"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_movements_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_movements_stock_lot_id_fkey"
            columns: ["stock_lot_id"]
            isOneToOne: false
            referencedRelation: "stock_lots"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_movements_to_location_id_fkey"
            columns: ["to_location_id"]
            isOneToOne: false
            referencedRelation: "stock_locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_movements_transfer_id_fkey"
            columns: ["transfer_id"]
            isOneToOne: false
            referencedRelation: "stock_transfers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_movements_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      stock_predictions: {
        Row: {
          confidence_score: number | null
          created_at: string | null
          id: string
          predicted_consumption: number
          prediction_period: string
          product_id: string | null
          venue_id: string
        }
        ComputedFields: never
        Insert: {
          confidence_score?: number | null
          created_at?: string | null
          id?: string
          predicted_consumption: number
          prediction_period: string
          product_id?: string | null
          venue_id: string
        }
        Update: {
          confidence_score?: number | null
          created_at?: string | null
          id?: string
          predicted_consumption?: number
          prediction_period?: string
          product_id?: string | null
          venue_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "stock_predictions_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_predictions_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      stock_transfer_items: {
        Row: {
          created_at: string
          id: string
          product_id: string
          quantity: number
          transfer_id: string
          venue_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          product_id: string
          quantity: number
          transfer_id: string
          venue_id: string
        }
        Update: {
          created_at?: string
          id?: string
          product_id?: string
          quantity?: number
          transfer_id?: string
          venue_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "stock_transfer_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_transfer_items_transfer_id_fkey"
            columns: ["transfer_id"]
            isOneToOne: false
            referencedRelation: "stock_transfers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_transfer_items_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      stock_transfers: {
        Row: {
          created_at: string
          from_location_id: string
          id: string
          jornada_id: string | null
          notes: string | null
          to_location_id: string
          transferred_by: string
          venue_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          from_location_id: string
          id?: string
          jornada_id?: string | null
          notes?: string | null
          to_location_id: string
          transferred_by: string
          venue_id: string
        }
        Update: {
          created_at?: string
          from_location_id?: string
          id?: string
          jornada_id?: string | null
          notes?: string | null
          to_location_id?: string
          transferred_by?: string
          venue_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "stock_transfers_from_location_id_fkey"
            columns: ["from_location_id"]
            isOneToOne: false
            referencedRelation: "stock_locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_transfers_jornada_id_fkey"
            columns: ["jornada_id"]
            isOneToOne: false
            referencedRelation: "jornadas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_transfers_to_location_id_fkey"
            columns: ["to_location_id"]
            isOneToOne: false
            referencedRelation: "stock_locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_transfers_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      supplier_product_aliases: {
        Row: {
          confidence: number | null
          created_at: string | null
          id: string
          last_seen: string | null
          normalized_text: string
          pack_multiplier: number | null
          pack_priced: boolean | null
          product_id: string | null
          raw_examples: Json | null
          supplier_name: string
          tax_category: string | null
          times_seen: number | null
          updated_at: string | null
          venue_id: string
        }
        ComputedFields: never
        Insert: {
          confidence?: number | null
          created_at?: string | null
          id?: string
          last_seen?: string | null
          normalized_text: string
          pack_multiplier?: number | null
          pack_priced?: boolean | null
          product_id?: string | null
          raw_examples?: Json | null
          supplier_name: string
          tax_category?: string | null
          times_seen?: number | null
          updated_at?: string | null
          venue_id: string
        }
        Update: {
          confidence?: number | null
          created_at?: string | null
          id?: string
          last_seen?: string | null
          normalized_text?: string
          pack_multiplier?: number | null
          pack_priced?: boolean | null
          product_id?: string | null
          raw_examples?: Json | null
          supplier_name?: string
          tax_category?: string | null
          times_seen?: number | null
          updated_at?: string | null
          venue_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "supplier_product_aliases_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "supplier_product_aliases_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      suppressed_emails: {
        Row: {
          created_at: string
          email: string
          id: string
          metadata: Json | null
          reason: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          metadata?: Json | null
          reason: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          metadata?: Json | null
          reason?: string
        }
        Relationships: []
      }
      ticket_sale_items: {
        Row: {
          created_at: string | null
          id: string
          line_total: number
          quantity: number
          ticket_sale_id: string
          ticket_type_id: string
          unit_price: number
          venue_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          line_total: number
          quantity: number
          ticket_sale_id: string
          ticket_type_id: string
          unit_price: number
          venue_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          line_total?: number
          quantity?: number
          ticket_sale_id?: string
          ticket_type_id?: string
          unit_price?: number
          venue_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ticket_sale_items_ticket_sale_id_fkey"
            columns: ["ticket_sale_id"]
            isOneToOne: false
            referencedRelation: "ticket_sales"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ticket_sale_items_ticket_type_id_fkey"
            columns: ["ticket_type_id"]
            isOneToOne: false
            referencedRelation: "ticket_types"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ticket_sale_items_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      ticket_sales: {
        Row: {
          created_at: string | null
          id: string
          jornada_id: string | null
          payment_method: Database["public"]["Enums"]["payment_method"] | null
          payment_status: string
          pos_id: string | null
          sold_by_worker_id: string
          ticket_number: string
          total: number
          venue_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          jornada_id?: string | null
          payment_method?: Database["public"]["Enums"]["payment_method"] | null
          payment_status?: string
          pos_id?: string | null
          sold_by_worker_id: string
          ticket_number: string
          total: number
          venue_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          jornada_id?: string | null
          payment_method?: Database["public"]["Enums"]["payment_method"] | null
          payment_status?: string
          pos_id?: string | null
          sold_by_worker_id?: string
          ticket_number?: string
          total?: number
          venue_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ticket_sales_jornada_id_fkey"
            columns: ["jornada_id"]
            isOneToOne: false
            referencedRelation: "jornadas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ticket_sales_pos_id_fkey"
            columns: ["pos_id"]
            isOneToOne: false
            referencedRelation: "pos_terminals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ticket_sales_sold_by_worker_id_fkey"
            columns: ["sold_by_worker_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ticket_sales_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      ticket_type_cover_options: {
        Row: {
          cocktail_id: string
          created_at: string
          display_order: number
          id: string
          ticket_type_id: string
          venue_id: string
        }
        ComputedFields: never
        Insert: {
          cocktail_id: string
          created_at?: string
          display_order?: number
          id?: string
          ticket_type_id: string
          venue_id: string
        }
        Update: {
          cocktail_id?: string
          created_at?: string
          display_order?: number
          id?: string
          ticket_type_id?: string
          venue_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ticket_type_cover_options_cocktail_id_fkey"
            columns: ["cocktail_id"]
            isOneToOne: false
            referencedRelation: "cocktails"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ticket_type_cover_options_ticket_type_id_fkey"
            columns: ["ticket_type_id"]
            isOneToOne: false
            referencedRelation: "ticket_types"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ticket_type_cover_options_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      ticket_types: {
        Row: {
          cover_cocktail_id: string | null
          cover_quantity: number | null
          created_at: string | null
          id: string
          includes_cover: boolean | null
          is_active: boolean | null
          name: string
          price: number
          venue_id: string
        }
        ComputedFields: never
        Insert: {
          cover_cocktail_id?: string | null
          cover_quantity?: number | null
          created_at?: string | null
          id?: string
          includes_cover?: boolean | null
          is_active?: boolean | null
          name: string
          price: number
          venue_id: string
        }
        Update: {
          cover_cocktail_id?: string | null
          cover_quantity?: number | null
          created_at?: string | null
          id?: string
          includes_cover?: boolean | null
          is_active?: boolean | null
          name?: string
          price?: number
          venue_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ticket_types_cover_cocktail_id_fkey"
            columns: ["cover_cocktail_id"]
            isOneToOne: false
            referencedRelation: "cocktails"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ticket_types_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      user_venue_roles: {
        Row: {
          created_at: string
          id: string
          role: string
          user_id: string
          venue_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          role: string
          user_id: string
          venue_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: string
          user_id?: string
          venue_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_venue_roles_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      venue_feature_flags: {
        Row: {
          enabled: boolean
          flag_key: string
          updated_at: string
          venue_id: string
        }
        ComputedFields: never
        Insert: {
          enabled: boolean
          flag_key: string
          updated_at?: string
          venue_id: string
        }
        Update: {
          enabled?: boolean
          flag_key?: string
          updated_at?: string
          venue_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "venue_feature_flags_flag_key_fkey"
            columns: ["flag_key"]
            isOneToOne: false
            referencedRelation: "feature_flags_master"
            referencedColumns: ["key"]
          },
          {
            foreignKeyName: "venue_feature_flags_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      venues: {
        Row: {
          created_at: string
          id: string
          is_active: boolean
          is_demo: boolean
          max_bars: number
          max_pos: number
          name: string
          onboarding_completed: boolean
          onboarding_step: number
          plan_type: string
          settings: Json | null
          slug: string | null
          trial_ends_at: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_active?: boolean
          is_demo?: boolean
          max_bars?: number
          max_pos?: number
          name: string
          onboarding_completed?: boolean
          onboarding_step?: number
          plan_type?: string
          settings?: Json | null
          slug?: string | null
          trial_ends_at?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          is_active?: boolean
          is_demo?: boolean
          max_bars?: number
          max_pos?: number
          name?: string
          onboarding_completed?: boolean
          onboarding_step?: number
          plan_type?: string
          settings?: Json | null
          slug?: string | null
          trial_ends_at?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      void_events: {
        Row: {
          approved_by: string | null
          created_at: string
          created_by: string
          event_type: Database["public"]["Enums"]["void_event_type"]
          id: string
          inventory_resolution: Database["public"]["Enums"]["void_inventory_resolution"]
          reason: string | null
          sale_id: string
          venue_id: string
          void_request_id: string
        }
        ComputedFields: never
        Insert: {
          approved_by?: string | null
          created_at?: string
          created_by: string
          event_type: Database["public"]["Enums"]["void_event_type"]
          id?: string
          inventory_resolution?: Database["public"]["Enums"]["void_inventory_resolution"]
          reason?: string | null
          sale_id: string
          venue_id: string
          void_request_id: string
        }
        Update: {
          approved_by?: string | null
          created_at?: string
          created_by?: string
          event_type?: Database["public"]["Enums"]["void_event_type"]
          id?: string
          inventory_resolution?: Database["public"]["Enums"]["void_inventory_resolution"]
          reason?: string | null
          sale_id?: string
          venue_id?: string
          void_request_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "void_events_approved_by_fkey"
            columns: ["approved_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "void_events_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "void_events_sale_id_fkey"
            columns: ["sale_id"]
            isOneToOne: false
            referencedRelation: "sales"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "void_events_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "void_events_void_request_id_fkey"
            columns: ["void_request_id"]
            isOneToOne: false
            referencedRelation: "void_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      void_requests: {
        Row: {
          executed_at: string | null
          execution_mode:
            | Database["public"]["Enums"]["void_execution_mode"]
            | null
          id: string
          notes: string | null
          reason: string
          request_type: Database["public"]["Enums"]["void_request_type"]
          requested_at: string
          requested_by: string
          review_notes: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          sale_id: string
          status: Database["public"]["Enums"]["void_request_status"]
          venue_id: string
        }
        ComputedFields: never
        Insert: {
          executed_at?: string | null
          execution_mode?:
            | Database["public"]["Enums"]["void_execution_mode"]
            | null
          id?: string
          notes?: string | null
          reason: string
          request_type?: Database["public"]["Enums"]["void_request_type"]
          requested_at?: string
          requested_by: string
          review_notes?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          sale_id: string
          status?: Database["public"]["Enums"]["void_request_status"]
          venue_id: string
        }
        Update: {
          executed_at?: string | null
          execution_mode?:
            | Database["public"]["Enums"]["void_execution_mode"]
            | null
          id?: string
          notes?: string | null
          reason?: string
          request_type?: Database["public"]["Enums"]["void_request_type"]
          requested_at?: string
          requested_by?: string
          review_notes?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          sale_id?: string
          status?: Database["public"]["Enums"]["void_request_status"]
          venue_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "void_requests_requested_by_fkey"
            columns: ["requested_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "void_requests_reviewed_by_fkey"
            columns: ["reviewed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "void_requests_sale_id_fkey"
            columns: ["sale_id"]
            isOneToOne: false
            referencedRelation: "sales"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "void_requests_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      waste_requests: {
        Row: {
          approved_at: string | null
          approved_by_user_id: string | null
          bottle_type: string | null
          created_at: string
          estimated_cost: number | null
          evidence_url: string | null
          id: string
          jornada_id: string | null
          location_id: string
          notes: string | null
          percent_visual: number | null
          product_id: string
          quantity: number
          reason: string
          rejection_reason: string | null
          requested_by_user_id: string
          status: string
          unit_type: string
          venue_id: string
        }
        ComputedFields: never
        Insert: {
          approved_at?: string | null
          approved_by_user_id?: string | null
          bottle_type?: string | null
          created_at?: string
          estimated_cost?: number | null
          evidence_url?: string | null
          id?: string
          jornada_id?: string | null
          location_id: string
          notes?: string | null
          percent_visual?: number | null
          product_id: string
          quantity: number
          reason: string
          rejection_reason?: string | null
          requested_by_user_id: string
          status?: string
          unit_type?: string
          venue_id: string
        }
        Update: {
          approved_at?: string | null
          approved_by_user_id?: string | null
          bottle_type?: string | null
          created_at?: string
          estimated_cost?: number | null
          evidence_url?: string | null
          id?: string
          jornada_id?: string | null
          location_id?: string
          notes?: string | null
          percent_visual?: number | null
          product_id?: string
          quantity?: number
          reason?: string
          rejection_reason?: string | null
          requested_by_user_id?: string
          status?: string
          unit_type?: string
          venue_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "waste_requests_jornada_id_fkey"
            columns: ["jornada_id"]
            isOneToOne: false
            referencedRelation: "jornadas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "waste_requests_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "stock_locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "waste_requests_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "waste_requests_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      worker_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          venue_id: string | null
          worker_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          venue_id?: string | null
          worker_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          venue_id?: string | null
          worker_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "worker_roles_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "worker_roles_worker_id_fkey"
            columns: ["worker_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      add_stock_lot: {
        Args: {
          p_expires_at: string
          p_location_id: string
          p_product_id: string
          p_quantity: number
          p_source?: string
          p_venue_id: string
        }
        Returns: Json
      }
      admin_resolve_blind_shift_count: {
        Args: {
          p_count_id: string
          p_decision: string
          p_manual_qty?: number
          p_notes?: string
        }
        Returns: Json
      }
      apply_compra_batch: {
        Args: { p_rows: Json; p_user_id: string; p_venue_id: string }
        Returns: Json
      }
      apply_conteo_batch: {
        Args: { p_rows: Json; p_user_id: string; p_venue_id: string }
        Returns: Json
      }
      apply_external_consumption_batch: {
        Args: { p_batch_id: string }
        Returns: Json
      }
      apply_replenishment_plan: { Args: { p_plan_id: string }; Returns: Json }
      apply_shift_count: {
        Args: {
          p_counts: Json
          p_jornada_id: string
          p_location_id: string
          p_notes?: string
          p_threshold_pct?: number
          p_venue_id: string
        }
        Returns: {
          alerted: boolean
          delta: number
          pct_diff: number
          product_id: string
          real_qty: number
          theoretical: number
        }[]
      }
      apply_transferencia_batch: {
        Args: { p_rows: Json; p_user_id: string; p_venue_id: string }
        Returns: Json
      }
      approve_emergency_request: {
        Args: { p_request_id: string; p_review_notes?: string }
        Returns: Json
      }
      auto_redeem_sale_token:
        | {
            Args: {
              p_bar_location_id: string
              p_sale_id: string
              p_seller_id?: string
            }
            Returns: Json
          }
        | {
            Args: {
              p_bar_location_id: string
              p_mixer_overrides?: Json
              p_sale_id: string
              p_seller_id: string
            }
            Returns: Json
          }
      check_jornada_cost_completeness: {
        Args: { p_jornada_id: string }
        Returns: {
          is_complete: boolean
          missing_items: Json
          total_cogs: number
        }[]
      }
      check_pending_shift_counts: {
        Args: { p_venue_id?: string }
        Returns: Json
      }
      check_sale_mixer_requirements: {
        Args: { p_sale_id: string }
        Returns: Json
      }
      check_venue_limits: { Args: { p_venue_id: string }; Returns: Json }
      clean_berlin_demo_data: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      close_jornada_manual: {
        Args: {
          p_cash_closings?: Json
          p_jornada_id: string
          p_observacion?: string
        }
        Returns: Json
      }
      close_jornada_with_summary: {
        Args: { p_jornada_id: string }
        Returns: Json
      }
      confirm_purchase_intake: {
        Args: { p_items: Json; p_purchase_document_id: string }
        Returns: Json
      }
      consume_stock_fefo: {
        Args: {
          p_allow_expired?: boolean
          p_jornada_id?: string
          p_location_id: string
          p_notes?: string
          p_pickup_token_id?: string
          p_product_id: string
          p_quantity: number
          p_source_type?: string
          p_venue_id?: string
        }
        Returns: Json
      }
      create_ticket_sale_with_covers: {
        Args: {
          p_cover_selections?: Json
          p_items: Json
          p_jornada_id?: string
          p_payment_method?: string
          p_pos_id?: string
          p_venue_id?: string
        }
        Returns: Json
      }
      deduct_open_bottles: {
        Args: {
          p_actor_user_id: string
          p_location_id: string
          p_ml_to_deduct: number
          p_product_id: string
          p_reason?: string
          p_token_id?: string
          p_venue_id: string
        }
        Returns: Json
      }
      dev_clean_venue_data: { Args: { p_venue_id: string }; Returns: Json }
      dev_expire_old_tokens: { Args: Record<PropertyKey, never>; Returns: Json }
      dev_get_all_tables: {
        Args: Record<PropertyKey, never>
        Returns: {
          table_name: string
        }[]
      }
      dev_recalculate_jornada_summaries: {
        Args: { p_jornada_id: string }
        Returns: Json
      }
      dev_reset_flags_to_stable: { Args: { p_venue_id: string }; Returns: Json }
      dev_save_sidebar_config: {
        Args: { p_items: Json; p_role: string; p_venue_id: string }
        Returns: Json
      }
      dev_set_feature_flag: {
        Args: { p_is_enabled: boolean; p_key: string; p_venue_id: string }
        Returns: Json
      }
      developer_get_table_counts: {
        Args: { p_venue_id: string }
        Returns: Json
      }
      developer_reset_table: {
        Args: { p_table_key: string; p_venue_id: string }
        Returns: number
      }
      developer_reset_venue_operational: {
        Args: { p_venue_id: string }
        Returns: Json
      }
      dispatch_jornada_closed_email: {
        Args: { p_jornada_id: string }
        Returns: undefined
      }
      end_worker_session: {
        Args: { p_session_id: string }
        Returns: {
          created_at: string
          ended_at: string | null
          id: string
          is_active: boolean
          location_id: string
          module: string
          started_at: string
          updated_at: string
          venue_id: string
          worker_id: string
        }
        SetofOptions: {
          from: "*"
          to: "active_worker_sessions"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      enqueue_jornada_closed_notifications: {
        Args: { p_jornada_id: string }
        Returns: Json
      }
      execute_void_request: {
        Args: { p_void_request_id: string }
        Returns: undefined
      }
      factory_reset_non_demo: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      force_close_jornada: {
        Args: { p_jornada_id: string; p_reason: string }
        Returns: Json
      }
      generate_jornada_financial_summaries: {
        Args: { p_closed_by: string; p_jornada_id: string }
        Returns: undefined
      }
      generate_pickup_token: { Args: { p_sale_id: string }; Returns: Json }
      generate_product_code: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      generate_qr_token: { Args: Record<PropertyKey, never>; Returns: string }
      generate_sale_number: { Args: { p_pos_prefix?: string }; Returns: string }
      generate_ticket_number: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      get_active_jornada: { Args: Record<PropertyKey, never>; Returns: string }
      get_active_jornada_for_venue: {
        Args: { p_venue_id: string }
        Returns: string
      }
      get_berlin_venue_id: { Args: Record<PropertyKey, never>; Returns: string }
      get_cost_of_sales_by_date_range: {
        Args: { p_from_date: string; p_to_date: string }
        Returns: {
          items_count: number
          products_count: number
          total_cost: number
        }[]
      }
      get_cost_of_sales_by_jornada: {
        Args: { p_jornada_id: string }
        Returns: {
          items_count: number
          products_count: number
          total_cost: number
        }[]
      }
      get_cost_of_sales_by_product: {
        Args: {
          p_from_date?: string
          p_jornada_id?: string
          p_to_date?: string
        }
        Returns: {
          avg_unit_cost: number
          product_id: string
          product_name: string
          total_cost: number
          total_quantity: number
        }[]
      }
      get_effective_flags: {
        Args: { p_venue_id: string }
        Returns: {
          description: string
          enabled: boolean
          flag_key: string
          flag_name: string
          is_overridden: boolean
        }[]
      }
      get_expiring_lots: {
        Args: { p_days_ahead?: number; p_venue_id: string }
        Returns: {
          days_until_expiry: number
          expires_at: string
          location_id: string
          location_name: string
          lot_id: string
          product_id: string
          product_name: string
          quantity: number
        }[]
      }
      get_jornadas_stats_bulk: {
        Args: { p_jornada_ids: string[] }
        Returns: {
          cantidad_ventas: number
          card_sales: number
          cash_sales: number
          jornada_id: string
          logins: number
          other_sales: number
          productos_vendidos: number
          total_ventas: number
        }[]
      }
      get_lock_status: {
        Args: { p_rut_code: string; p_venue_id: string }
        Returns: {
          failed_count: number
          is_locked: boolean
          minutes_remaining: number
        }[]
      }
      get_locked_workers: {
        Args: Record<PropertyKey, never>
        Returns: {
          failed_count: number
          full_name: string
          last_attempt_at: string
          minutes_remaining: number
          rut_code: string
          worker_id: string
        }[]
      }
      get_monthly_jornadas_summary: {
        Args: { p_month: number; p_year: number }
        Returns: {
          alcohol_sales: number
          cancelled_count: number
          cancelled_total: number
          card_sales: number
          cash_sales: number
          estado: string
          fecha: string
          financial: Json
          forced_close: boolean
          hora_apertura: string
          hora_cierre: string
          jornada_id: string
          nombre: string
          numero_jornada: number
          other_payments: number
          requires_review: boolean
          sales_count: number
          semana_inicio: string
          ticket_sales: number
          top_sellers: Json
          total_sales: number
        }[]
      }
      get_open_jornada: { Args: Record<PropertyKey, never>; Returns: Json }
      get_qz_secret: { Args: { secret_name: string }; Returns: string }
      get_realtime_inventory_snapshot: {
        Args: { p_venue_id: string }
        Returns: {
          capacity_ml: number
          category: string
          cpp: number
          is_bottle: boolean
          is_totals: boolean
          last_movement_at: string
          location_id: string
          location_name: string
          location_type: string
          min_quantity: number
          product_id: string
          product_name: string
          quantity: number
          sku_base: string
          status: string
          stock_value: number
        }[]
      }
      get_shift_consumed_products: {
        Args: { p_jornada_id: string; p_location_id: string }
        Returns: {
          capacity_ml: number
          category: string
          product_id: string
          product_name: string
          source: string
          unit: string
        }[]
      }
      get_sidebar_config: {
        Args: { p_role: string; p_venue_id: string }
        Returns: Json
      }
      get_user_venue_id: { Args: Record<PropertyKey, never>; Returns: string }
      get_venue_flags: {
        Args: { p_venue_id: string }
        Returns: {
          description: string
          enabled: boolean
          flag_key: string
          flag_name: string
        }[]
      }
      get_worker_by_rut: {
        Args: { p_rut_code: string; p_venue_id?: string }
        Returns: {
          email: string
          full_name: string
          id: string
          internal_email: string
          is_active: boolean
          roles: Database["public"]["Enums"]["app_role"][]
          rut_code: string
          venue_id: string
        }[]
      }
      get_worker_roles: {
        Args: { p_worker_id: string }
        Returns: Database["public"]["Enums"]["app_role"][]
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      initialize_warehouse_stock: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      inspect_jornada_payment_methods: {
        Args: { p_jornada_id: string }
        Returns: Json
      }
      is_account_locked: {
        Args: { p_rut_code: string; p_venue_id: string }
        Returns: boolean
      }
      is_feature_enabled: { Args: { flag_key: string }; Returns: boolean }
      is_inventory_frozen: { Args: { p_venue_id: string }; Returns: boolean }
      is_product_sellable: { Args: { p_product_id: string }; Returns: boolean }
      issue_coatcheck_ticket: {
        Args: {
          _garment_count: number
          _jornada_id: string
          _note?: string
          _payment_method: string
          _unit_price: number
          _venue_id: string
        }
        Returns: {
          amount: number
          garment_count: number
          id: string
          issued_at: string
          issued_by: string | null
          item_type: string | null
          jornada_id: string | null
          note: string | null
          payment_method: string
          retrieved_at: string | null
          retrieved_by: string | null
          status: string
          ticket_number: number
          unit_price: number
          venue_id: string
        }
        SetofOptions: {
          from: "*"
          to: "coatcheck_tickets"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      issue_coatcheck_ticket_v2: {
        Args: {
          _garment_count: number
          _item_type: string
          _jornada_id: string
          _note?: string
          _payment_method: string
          _unit_price: number
          _venue_id: string
        }
        Returns: {
          amount: number
          garment_count: number
          id: string
          issued_at: string
          issued_by: string | null
          item_type: string | null
          jornada_id: string | null
          note: string | null
          payment_method: string
          retrieved_at: string | null
          retrieved_by: string | null
          status: string
          ticket_number: number
          unit_price: number
          venue_id: string
        }
        SetofOptions: {
          from: "*"
          to: "coatcheck_tickets"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      list_bar_workers: {
        Args: { p_venue_id: string }
        Returns: {
          full_name: string
          id: string
          role: string
        }[]
      }
      log_admin_action: {
        Args: {
          p_action: string
          p_details?: Json
          p_target_worker_id?: string
        }
        Returns: string
      }
      log_audit_event: {
        Args: {
          p_action: string
          p_metadata?: Json
          p_status: string
          p_user_id?: string
          p_venue_id?: string
        }
        Returns: string
      }
      log_purchase_audit: {
        Args: {
          p_action: string
          p_document_id: string
          p_new_state?: Json
          p_previous_state?: Json
        }
        Returns: string
      }
      migrate_stock_to_lots: { Args: Record<PropertyKey, never>; Returns: Json }
      normalize_invoice_text: { Args: { input_text: string }; Returns: string }
      open_jornada_manual: {
        Args: { p_cash_amounts?: Json; p_nombre?: string }
        Returns: Json
      }
      record_login_attempt:
        | {
            Args: {
              p_ip_address?: string
              p_rut_code: string
              p_success: boolean
              p_user_agent?: string
              p_venue_id: string
            }
            Returns: undefined
          }
        | {
            Args: {
              p_failure_reason?: string
              p_ip_address?: string
              p_rut_code: string
              p_success: boolean
              p_user_agent?: string
              p_venue_id: string
            }
            Returns: undefined
          }
      redeem_courtesy_qr:
        | { Args: { p_code: string; p_jornada_id?: string }; Returns: Json }
        | {
            Args: {
              p_code: string
              p_jornada_id?: string
              p_pos_source?: string
            }
            Returns: Json
          }
      redeem_pickup_token: {
        Args: {
          p_bartender_bar_id?: string
          p_delivered_by_worker_id?: string
          p_mixer_overrides?: Json
          p_token: string
        }
        Returns: Json
      }
      register_reprint: {
        Args: {
          _jornada_id: string
          _payload: Json
          _pos_id: string
          _ref_key: string
          _source: string
          _venue_id: string
        }
        Returns: string
      }
      reject_emergency_request: {
        Args: { p_request_id: string; p_review_notes?: string }
        Returns: Json
      }
      request_sale_void: {
        Args: { p_notes?: string; p_reason: string; p_sale_id: string }
        Returns: string
      }
      reset_demo_data: { Args: Record<PropertyKey, never>; Returns: Json }
      reset_venue_data: {
        Args: { p_keep_user_ids?: string[]; p_venue_id: string }
        Returns: Json
      }
      reset_venue_flags: { Args: { p_venue_id: string }; Returns: undefined }
      review_void_request: {
        Args: {
          p_action: string
          p_execution_mode?: string
          p_request_id: string
          p_review_notes?: string
        }
        Returns: undefined
      }
      safe_log_pickup_redemption: {
        Args: {
          p_bartender_id: string
          p_metadata?: Json
          p_pickup_token_id: string
          p_pos_id: string
          p_result: string
          p_sale_id: string
        }
        Returns: undefined
      }
      save_learning_mappings_batch: {
        Args: { p_rows: Json; p_venue_id: string }
        Returns: Json
      }
      seed_demo_data: { Args: Record<PropertyKey, never>; Returns: Json }
      set_inventory_freeze_mode: {
        Args: { p_enabled: boolean; p_venue_id?: string }
        Returns: undefined
      }
      set_venue_flag: {
        Args: { p_enabled: boolean; p_flag_key: string; p_venue_id: string }
        Returns: undefined
      }
      set_worker_pin: {
        Args: { p_new_pin: string; p_worker_id: string }
        Returns: undefined
      }
      start_jornada_with_cash: {
        Args: { p_cash_amounts?: Json; p_jornada_id: string }
        Returns: Json
      }
      start_worker_session: {
        Args: {
          p_location_id: string
          p_module: string
          p_venue_id: string
          p_worker_id: string
        }
        Returns: {
          created_at: string
          ended_at: string | null
          id: string
          is_active: boolean
          location_id: string
          module: string
          started_at: string
          updated_at: string
          venue_id: string
          worker_id: string
        }
        SetofOptions: {
          from: "*"
          to: "active_worker_sessions"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      submit_blind_shift_count: {
        Args: {
          p_jornada_id: string
          p_lines: Json
          p_location_id: string
          p_threshold_pct?: number
        }
        Returns: Json
      }
      transfer_stock: {
        Args: {
          p_from_location_id: string
          p_items: Json
          p_jornada_id?: string
          p_notes?: string
          p_to_location_id: string
        }
        Returns: Json
      }
      transfer_stock_fefo: {
        Args: {
          p_from_location_id: string
          p_jornada_id?: string
          p_notes?: string
          p_product_id: string
          p_quantity: number
          p_to_location_id: string
          p_transferred_by: string
        }
        Returns: Json
      }
      unlock_worker_account: { Args: { p_rut_code: string }; Returns: Json }
      update_purchase_item_status: {
        Args: {
          p_classification?: string
          p_item_id: string
          p_product_id?: string
          p_status: string
        }
        Returns: undefined
      }
      upsert_stock_balance: {
        Args: {
          p_delta: number
          p_location_id: string
          p_product_id: string
          p_set_absolute?: boolean
          p_venue_id: string
        }
        Returns: undefined
      }
      validate_bar_pin: {
        Args: { p_jornada_id: string; p_location_id: string; p_pin: string }
        Returns: {
          worker_id: string
          worker_name: string
        }[]
      }
      validate_cocktail_cost: {
        Args: { p_cocktail_id: string }
        Returns: {
          is_valid: boolean
          missing_ingredients: string[]
          total_cost: number
        }[]
      }
    }
    Enums: {
      app_role:
        | "admin"
        | "vendedor"
        | "gerencia"
        | "bar"
        | "ticket_seller"
        | "developer"
      document_status: "pending" | "issued" | "failed" | "cancelled"
      document_type: "boleta" | "factura"
      ext_consumption_source: "cover_manual" | "totem_manual"
      ext_consumption_status: "draft" | "confirmed" | "applied" | "cancelled"
      location_type: "warehouse" | "bar"
      movement_type:
        | "entrada"
        | "salida"
        | "ajuste"
        | "compra"
        | "transfer_out"
        | "transfer_in"
        | "waste"
        | "reconciliation"
      payment_method: "cash" | "debit" | "credit" | "transfer" | "card"
      pickup_token_status:
        | "issued"
        | "redeemed"
        | "expired"
        | "cancelled"
        | "pending"
      product_category:
        | "ml"
        | "gramos"
        | "unidades"
        | "mixers_tradicionales"
        | "redbull"
        | "mixers_redbull"
        | "botellas_1500"
        | "botellas_1000"
        | "botellas_750"
        | "botellas_700"
        | "botellines"
        | "latas_redbull"
      redemption_result:
        | "success"
        | "already_redeemed"
        | "expired"
        | "invalid"
        | "unpaid"
        | "cancelled"
        | "not_found"
        | "stock_error"
        | "timeout"
      replenishment_plan_status: "draft" | "applied" | "cancelled"
      void_event_type: "void_pre_redeem" | "refund_post_redeem"
      void_execution_mode:
        | "void_only"
        | "refund_with_inventory_return"
        | "refund_with_loss"
      void_inventory_resolution:
        | "none"
        | "returned_to_stock"
        | "recognized_as_loss"
      void_request_status:
        | "pending"
        | "approved"
        | "rejected"
        | "executed"
        | "cancelled"
      void_request_type: "pre_redeem" | "post_redeem" | "unknown"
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
      app_role: [
        "admin",
        "vendedor",
        "gerencia",
        "bar",
        "ticket_seller",
        "developer",
      ],
      document_status: ["pending", "issued", "failed", "cancelled"],
      document_type: ["boleta", "factura"],
      ext_consumption_source: ["cover_manual", "totem_manual"],
      ext_consumption_status: ["draft", "confirmed", "applied", "cancelled"],
      location_type: ["warehouse", "bar"],
      movement_type: [
        "entrada",
        "salida",
        "ajuste",
        "compra",
        "transfer_out",
        "transfer_in",
        "waste",
        "reconciliation",
      ],
      payment_method: ["cash", "debit", "credit", "transfer", "card"],
      pickup_token_status: [
        "issued",
        "redeemed",
        "expired",
        "cancelled",
        "pending",
      ],
      product_category: [
        "ml",
        "gramos",
        "unidades",
        "mixers_tradicionales",
        "redbull",
        "mixers_redbull",
        "botellas_1500",
        "botellas_1000",
        "botellas_750",
        "botellas_700",
        "botellines",
        "latas_redbull",
      ],
      redemption_result: [
        "success",
        "already_redeemed",
        "expired",
        "invalid",
        "unpaid",
        "cancelled",
        "not_found",
        "stock_error",
        "timeout",
      ],
      replenishment_plan_status: ["draft", "applied", "cancelled"],
      void_event_type: ["void_pre_redeem", "refund_post_redeem"],
      void_execution_mode: [
        "void_only",
        "refund_with_inventory_return",
        "refund_with_loss",
      ],
      void_inventory_resolution: [
        "none",
        "returned_to_stock",
        "recognized_as_loss",
      ],
      void_request_status: [
        "pending",
        "approved",
        "rejected",
        "executed",
        "cancelled",
      ],
      void_request_type: ["pre_redeem", "post_redeem", "unknown"],
    },
  },
} as const
