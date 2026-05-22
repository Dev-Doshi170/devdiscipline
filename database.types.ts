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
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      couple_invites: {
        Row: {
          accepted: boolean | null
          code: string
          created_at: string | null
          id: string
          receiver_email: string
          sender_id: string
        }
        Insert: {
          accepted?: boolean | null
          code: string
          created_at?: string | null
          id?: string
          receiver_email: string
          sender_id: string
        }
        Update: {
          accepted?: boolean | null
          code?: string
          created_at?: string | null
          id?: string
          receiver_email?: string
          sender_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "couple_invites_sender_id_fkey"
            columns: ["sender_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      couple_pet: {
        Row: {
          couple_id: string
          health: number | null
          id: string
          last_fed: string | null
          pet_name: string | null
          pet_type: string | null
          updated_at: string | null
        }
        Insert: {
          couple_id: string
          health?: number | null
          id?: string
          last_fed?: string | null
          pet_name?: string | null
          pet_type?: string | null
          updated_at?: string | null
        }
        Update: {
          couple_id?: string
          health?: number | null
          id?: string
          last_fed?: string | null
          pet_name?: string | null
          pet_type?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "couple_pet_couple_id_fkey"
            columns: ["couple_id"]
            isOneToOne: true
            referencedRelation: "couples"
            referencedColumns: ["id"]
          },
        ]
      }
      couple_xp: {
        Row: {
          couple_id: string
          id: string
          level: number | null
          total_xp: number | null
          updated_at: string | null
        }
        Insert: {
          couple_id: string
          id?: string
          level?: number | null
          total_xp?: number | null
          updated_at?: string | null
        }
        Update: {
          couple_id?: string
          id?: string
          level?: number | null
          total_xp?: number | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "couple_xp_couple_id_fkey"
            columns: ["couple_id"]
            isOneToOne: true
            referencedRelation: "couples"
            referencedColumns: ["id"]
          },
        ]
      }
      couples: {
        Row: {
          couple_name: string | null
          created_at: string | null
          id: string
          user1_id: string
          user2_id: string
        }
        Insert: {
          couple_name?: string | null
          created_at?: string | null
          id?: string
          user1_id: string
          user2_id: string
        }
        Update: {
          couple_name?: string | null
          created_at?: string | null
          id?: string
          user1_id?: string
          user2_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "couples_user1_id_fkey"
            columns: ["user1_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "couples_user2_id_fkey"
            columns: ["user2_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      daily_points: {
        Row: {
          base_points: number | null
          current_streak: number | null
          id: string
          log_date: string
          streak_bonus: number | null
          todo_points: number | null
          total_points: number | null
          user_id: string
        }
        Insert: {
          base_points?: number | null
          current_streak?: number | null
          id?: string
          log_date: string
          streak_bonus?: number | null
          todo_points?: number | null
          total_points?: number | null
          user_id: string
        }
        Update: {
          base_points?: number | null
          current_streak?: number | null
          id?: string
          log_date?: string
          streak_bonus?: number | null
          todo_points?: number | null
          total_points?: number | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "daily_points_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      habit_logs: {
        Row: {
          completed: boolean | null
          created_at: string | null
          habit_id: string
          id: string
          log_date: string
          user_id: string
        }
        Insert: {
          completed?: boolean | null
          created_at?: string | null
          habit_id: string
          id?: string
          log_date: string
          user_id: string
        }
        Update: {
          completed?: boolean | null
          created_at?: string | null
          habit_id?: string
          id?: string
          log_date?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "habit_logs_habit_id_fkey"
            columns: ["habit_id"]
            isOneToOne: false
            referencedRelation: "habits"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "habit_logs_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      habits: {
        Row: {
          color: string | null
          created_at: string | null
          icon: string | null
          id: string
          name: string
          user_id: string
          weekly_target: number | null
        }
        Insert: {
          color?: string | null
          created_at?: string | null
          icon?: string | null
          id?: string
          name: string
          user_id: string
          weekly_target?: number | null
        }
        Update: {
          color?: string | null
          created_at?: string | null
          icon?: string | null
          id?: string
          name?: string
          user_id?: string
          weekly_target?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "habits_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      memory_timeline: {
        Row: {
          caption: string | null
          couple_id: string
          created_at: string | null
          description: string | null
          embedding: string | null
          id: string
          milestone_date: string | null
          milestone_type: string | null
          photo_url: string | null
          title: string
          video_url: string | null
        }
        Insert: {
          caption?: string | null
          couple_id: string
          created_at?: string | null
          description?: string | null
          embedding?: string | null
          id?: string
          milestone_date?: string | null
          milestone_type?: string | null
          photo_url?: string | null
          title: string
          video_url?: string | null
        }
        Update: {
          caption?: string | null
          couple_id?: string
          created_at?: string | null
          description?: string | null
          embedding?: string | null
          id?: string
          milestone_date?: string | null
          milestone_type?: string | null
          photo_url?: string | null
          title?: string
          video_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "memory_timeline_couple_id_fkey"
            columns: ["couple_id"]
            isOneToOne: false
            referencedRelation: "couples"
            referencedColumns: ["id"]
          },
        ]
      }
      mood_logs: {
        Row: {
          couple_id: string
          created_at: string | null
          energy: number | null
          id: string
          log_date: string | null
          mood: string | null
          user_id: string
        }
        Insert: {
          couple_id: string
          created_at?: string | null
          energy?: number | null
          id?: string
          log_date?: string | null
          mood?: string | null
          user_id: string
        }
        Update: {
          couple_id?: string
          created_at?: string | null
          energy?: number | null
          id?: string
          log_date?: string | null
          mood?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "mood_logs_couple_id_fkey"
            columns: ["couple_id"]
            isOneToOne: false
            referencedRelation: "couples"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mood_logs_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string | null
          gender: string | null
          id: string
          last_active: string | null
          love_language: string | null
          ui_mode: string | null
          username: string | null
          xp_color: string | null
        }
        Insert: {
          created_at?: string | null
          gender?: string | null
          id: string
          last_active?: string | null
          love_language?: string | null
          ui_mode?: string | null
          username?: string | null
          xp_color?: string | null
        }
        Update: {
          created_at?: string | null
          gender?: string | null
          id?: string
          last_active?: string | null
          love_language?: string | null
          ui_mode?: string | null
          username?: string | null
          xp_color?: string | null
        }
        Relationships: []
      }
      quests: {
        Row: {
          completed: boolean | null
          completed_at: string | null
          couple_id: string | null
          created_at: string | null
          description: string | null
          due_date: string | null
          id: string
          is_couple_quest: boolean | null
          title: string
          user_id: string
          xp_reward: number | null
        }
        Insert: {
          completed?: boolean | null
          completed_at?: string | null
          couple_id?: string | null
          created_at?: string | null
          description?: string | null
          due_date?: string | null
          id?: string
          is_couple_quest?: boolean | null
          title: string
          user_id: string
          xp_reward?: number | null
        }
        Update: {
          completed?: boolean | null
          completed_at?: string | null
          couple_id?: string | null
          created_at?: string | null
          description?: string | null
          due_date?: string | null
          id?: string
          is_couple_quest?: boolean | null
          title?: string
          user_id?: string
          xp_reward?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "quests_couple_id_fkey"
            columns: ["couple_id"]
            isOneToOne: false
            referencedRelation: "couples"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "quests_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      reward_redemptions: {
        Row: {
          couple_id: string
          id: string
          redeemed_at: string | null
          redeemed_by: string
          reward_id: string
          status: string | null
        }
        Insert: {
          couple_id: string
          id?: string
          redeemed_at?: string | null
          redeemed_by: string
          reward_id: string
          status?: string | null
        }
        Update: {
          couple_id?: string
          id?: string
          redeemed_at?: string | null
          redeemed_by?: string
          reward_id?: string
          status?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "reward_redemptions_couple_id_fkey"
            columns: ["couple_id"]
            isOneToOne: false
            referencedRelation: "couples"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reward_redemptions_redeemed_by_fkey"
            columns: ["redeemed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reward_redemptions_reward_id_fkey"
            columns: ["reward_id"]
            isOneToOne: false
            referencedRelation: "rewards"
            referencedColumns: ["id"]
          },
        ]
      }
      rewards: {
        Row: {
          cost_points: number
          couple_id: string
          created_at: string | null
          created_by: string
          description: string | null
          id: string
          is_default: boolean | null
          love_language: string | null
          title: string
        }
        Insert: {
          cost_points: number
          couple_id: string
          created_at?: string | null
          created_by: string
          description?: string | null
          id?: string
          is_default?: boolean | null
          love_language?: string | null
          title: string
        }
        Update: {
          cost_points?: number
          couple_id?: string
          created_at?: string | null
          created_by?: string
          description?: string | null
          id?: string
          is_default?: boolean | null
          love_language?: string | null
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "rewards_couple_id_fkey"
            columns: ["couple_id"]
            isOneToOne: false
            referencedRelation: "couples"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "rewards_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      secret_messages: {
        Row: {
          couple_id: string
          created_at: string | null
          id: string
          message: string
          sender_id: string
          unlock_condition: string
          unlock_xp_threshold: number | null
          unlocked: boolean | null
          unlocked_at: string | null
        }
        Insert: {
          couple_id: string
          created_at?: string | null
          id?: string
          message: string
          sender_id: string
          unlock_condition: string
          unlock_xp_threshold?: number | null
          unlocked?: boolean | null
          unlocked_at?: string | null
        }
        Update: {
          couple_id?: string
          created_at?: string | null
          id?: string
          message?: string
          sender_id?: string
          unlock_condition?: string
          unlock_xp_threshold?: number | null
          unlocked?: boolean | null
          unlocked_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "secret_messages_couple_id_fkey"
            columns: ["couple_id"]
            isOneToOne: false
            referencedRelation: "couples"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "secret_messages_sender_id_fkey"
            columns: ["sender_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      streak_freezes: {
        Row: {
          couple_id: string
          created_at: string | null
          freeze_date: string
          id: string
          saved_user: string
          used_by: string
        }
        Insert: {
          couple_id: string
          created_at?: string | null
          freeze_date: string
          id?: string
          saved_user: string
          used_by: string
        }
        Update: {
          couple_id?: string
          created_at?: string | null
          freeze_date?: string
          id?: string
          saved_user?: string
          used_by?: string
        }
        Relationships: [
          {
            foreignKeyName: "streak_freezes_couple_id_fkey"
            columns: ["couple_id"]
            isOneToOne: false
            referencedRelation: "couples"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "streak_freezes_saved_user_fkey"
            columns: ["saved_user"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "streak_freezes_used_by_fkey"
            columns: ["used_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      todos: {
        Row: {
          completed: boolean | null
          completed_at: string | null
          created_at: string | null
          description: string | null
          due_date: string
          id: string
          title: string
          type: string
          user_id: string
        }
        Insert: {
          completed?: boolean | null
          completed_at?: string | null
          created_at?: string | null
          description?: string | null
          due_date: string
          id?: string
          title: string
          type: string
          user_id: string
        }
        Update: {
          completed?: boolean | null
          completed_at?: string | null
          created_at?: string | null
          description?: string | null
          due_date?: string
          id?: string
          title?: string
          type?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "todos_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      xp_log: {
        Row: {
          couple_id: string
          created_at: string | null
          id: string
          log_date: string | null
          reason: string | null
          user_id: string
          xp_earned: number
        }
        Insert: {
          couple_id: string
          created_at?: string | null
          id?: string
          log_date?: string | null
          reason?: string | null
          user_id: string
          xp_earned: number
        }
        Update: {
          couple_id?: string
          created_at?: string | null
          id?: string
          log_date?: string | null
          reason?: string | null
          user_id?: string
          xp_earned?: number
        }
        Relationships: [
          {
            foreignKeyName: "xp_log_couple_id_fkey"
            columns: ["couple_id"]
            isOneToOne: false
            referencedRelation: "couples"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "xp_log_user_id_fkey"
            columns: ["user_id"]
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
      match_memories: {
        Args: {
          match_count?: number
          match_couple_id: string
          query_embedding: string
        }
        Returns: {
          caption: string
          description: string
          id: string
          milestone_date: string
          milestone_type: string
          photo_url: string
          similarity: number
          title: string
          video_url: string
        }[]
      }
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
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
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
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
