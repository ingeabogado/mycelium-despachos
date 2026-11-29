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
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      actors: {
        Row: {
          created_at: string
          email: string
          id: string
          name: string
          phone: string
          profile_note: string
        }
        Insert: {
          created_at?: string
          email?: string
          id?: string
          name: string
          phone?: string
          profile_note?: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          name?: string
          phone?: string
          profile_note?: string
        }
        Relationships: []
      }
      appointments: {
        Row: {
          duration_min: number
          id: string
          location: string
          matter_id: string
          modality: string
          professional_id: string
          starts_at: string
          status: string
          summary: string
          title: string
        }
        Insert: {
          duration_min?: number
          id?: string
          location?: string
          matter_id: string
          modality?: string
          professional_id: string
          starts_at: string
          status?: string
          summary?: string
          title: string
        }
        Update: {
          duration_min?: number
          id?: string
          location?: string
          matter_id?: string
          modality?: string
          professional_id?: string
          starts_at?: string
          status?: string
          summary?: string
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "appointments_matter_id_fkey"
            columns: ["matter_id"]
            isOneToOne: false
            referencedRelation: "matters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "appointments_professional_id_fkey"
            columns: ["professional_id"]
            isOneToOne: false
            referencedRelation: "professionals"
            referencedColumns: ["id"]
          },
        ]
      }
      charges: {
        Row: {
          amount_mxn: number
          client_id: string
          concept: string
          due_date: string
          id: string
          issued_at: string
          matter_id: string
          paid_mxn: number
          status: string
        }
        Insert: {
          amount_mxn: number
          client_id: string
          concept: string
          due_date: string
          id?: string
          issued_at?: string
          matter_id: string
          paid_mxn?: number
          status?: string
        }
        Update: {
          amount_mxn?: number
          client_id?: string
          concept?: string
          due_date?: string
          id?: string
          issued_at?: string
          matter_id?: string
          paid_mxn?: number
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "charges_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "charges_matter_id_fkey"
            columns: ["matter_id"]
            isOneToOne: false
            referencedRelation: "matters"
            referencedColumns: ["id"]
          },
        ]
      }
      clients: {
        Row: {
          billing_method: string
          created_at: string
          email: string
          id: string
          last_contact_at: string
          name: string
          phone: string
          relation_note: string
        }
        Insert: {
          billing_method?: string
          created_at?: string
          email: string
          id?: string
          last_contact_at?: string
          name: string
          phone: string
          relation_note?: string
        }
        Update: {
          billing_method?: string
          created_at?: string
          email?: string
          id?: string
          last_contact_at?: string
          name?: string
          phone?: string
          relation_note?: string
        }
        Relationships: []
      }
      follow_ups: {
        Row: {
          assigned_professional_id: string
          created_at: string
          due_date: string
          id: string
          matter_id: string
          priority: string
          status: string
          title: string
        }
        Insert: {
          assigned_professional_id: string
          created_at?: string
          due_date: string
          id?: string
          matter_id: string
          priority?: string
          status?: string
          title: string
        }
        Update: {
          assigned_professional_id?: string
          created_at?: string
          due_date?: string
          id?: string
          matter_id?: string
          priority?: string
          status?: string
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "follow_ups_assigned_professional_id_fkey"
            columns: ["assigned_professional_id"]
            isOneToOne: false
            referencedRelation: "professionals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "follow_ups_matter_id_fkey"
            columns: ["matter_id"]
            isOneToOne: false
            referencedRelation: "matters"
            referencedColumns: ["id"]
          },
        ]
      }
      matter_actors: {
        Row: {
          actor_id: string
          id: string
          is_client: boolean
          matter_id: string
          relationship_note: string
          role: string
        }
        Insert: {
          actor_id: string
          id?: string
          is_client?: boolean
          matter_id: string
          relationship_note?: string
          role: string
        }
        Update: {
          actor_id?: string
          id?: string
          is_client?: boolean
          matter_id?: string
          relationship_note?: string
          role?: string
        }
        Relationships: [
          {
            foreignKeyName: "matter_actors_actor_id_fkey"
            columns: ["actor_id"]
            isOneToOne: false
            referencedRelation: "actors"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "matter_actors_matter_id_fkey"
            columns: ["matter_id"]
            isOneToOne: false
            referencedRelation: "matters"
            referencedColumns: ["id"]
          },
        ]
      }
      matter_professionals: {
        Row: {
          assignment_role: string
          id: string
          matter_id: string
          professional_id: string
        }
        Insert: {
          assignment_role: string
          id?: string
          matter_id: string
          professional_id: string
        }
        Update: {
          assignment_role?: string
          id?: string
          matter_id?: string
          professional_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "matter_professionals_matter_id_fkey"
            columns: ["matter_id"]
            isOneToOne: false
            referencedRelation: "matters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "matter_professionals_professional_id_fkey"
            columns: ["professional_id"]
            isOneToOne: false
            referencedRelation: "professionals"
            referencedColumns: ["id"]
          },
        ]
      }
      matter_subjects: {
        Row: {
          id: string
          matter_id: string
          subject_id: string
        }
        Insert: {
          id?: string
          matter_id: string
          subject_id: string
        }
        Update: {
          id?: string
          matter_id?: string
          subject_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "matter_subjects_matter_id_fkey"
            columns: ["matter_id"]
            isOneToOne: false
            referencedRelation: "matters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "matter_subjects_subject_id_fkey"
            columns: ["subject_id"]
            isOneToOne: false
            referencedRelation: "subjects"
            referencedColumns: ["id"]
          },
        ]
      }
      matters: {
        Row: {
          client_id: string
          code: string
          created_at: string
          id: string
          next_milestone: string
          next_milestone_date: string | null
          opened_at: string
          priority: string
          status: string
          summary: string
          title: string
        }
        Insert: {
          client_id: string
          code: string
          created_at?: string
          id?: string
          next_milestone?: string
          next_milestone_date?: string | null
          opened_at?: string
          priority?: string
          status?: string
          summary?: string
          title: string
        }
        Update: {
          client_id?: string
          code?: string
          created_at?: string
          id?: string
          next_milestone?: string
          next_milestone_date?: string | null
          opened_at?: string
          priority?: string
          status?: string
          summary?: string
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "matters_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
        ]
      }
      notes: {
        Row: {
          author_professional_id: string
          content: string
          created_at: string
          id: string
          matter_id: string
          source: string
          title: string
          verified_at: string
          visibility: string
        }
        Insert: {
          author_professional_id: string
          content: string
          created_at?: string
          id?: string
          matter_id: string
          source?: string
          title: string
          verified_at?: string
          visibility?: string
        }
        Update: {
          author_professional_id?: string
          content?: string
          created_at?: string
          id?: string
          matter_id?: string
          source?: string
          title?: string
          verified_at?: string
          visibility?: string
        }
        Relationships: [
          {
            foreignKeyName: "notes_author_professional_id_fkey"
            columns: ["author_professional_id"]
            isOneToOne: false
            referencedRelation: "professionals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notes_matter_id_fkey"
            columns: ["matter_id"]
            isOneToOne: false
            referencedRelation: "matters"
            referencedColumns: ["id"]
          },
        ]
      }
      professionals: {
        Row: {
          created_at: string
          email: string
          id: string
          name: string
          role_label: string
          slug: string
          specialty: string
        }
        Insert: {
          created_at?: string
          email: string
          id?: string
          name: string
          role_label: string
          slug: string
          specialty: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          name?: string
          role_label?: string
          slug?: string
          specialty?: string
        }
        Relationships: []
      }
      subjects: {
        Row: {
          created_at: string
          discipline: string
          id: string
          name: string
        }
        Insert: {
          created_at?: string
          discipline: string
          id?: string
          name: string
        }
        Update: {
          created_at?: string
          discipline?: string
          id?: string
          name?: string
        }
        Relationships: []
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
    Enums: {},
  },
} as const
