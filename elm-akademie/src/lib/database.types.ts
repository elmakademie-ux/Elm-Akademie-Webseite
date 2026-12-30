/**
 * Types of the database in `supabase/migrations`, in the format of
 * `npx supabase gen types typescript`. Update them with every migration.
 */
type Timestamp = string;
type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          email: string | null;
          full_name: string | null;
          current_level: string | null;
          target_level: string | null;
          onboarding_completed_at: Timestamp | null;
          created_at: Timestamp;
          updated_at: Timestamp;
        };
        // Rows are created by a trigger, so the app never inserts.
        Insert: never;
        Update: {
          full_name?: string;
          current_level?: string;
          target_level?: string;
          onboarding_completed_at?: Timestamp;
        };
        Relationships: [];
      };
      learner_preferences: {
        Row: {
          user_id: string;
          learning_goals: string[];
          study_days: number[];
          minutes_per_day: number | null;
          created_at: Timestamp;
          updated_at: Timestamp;
        };
        Insert: never;
        Update: {
          learning_goals?: string[];
          study_days?: number[];
          minutes_per_day?: number | null;
        };
        Relationships: [];
      };
      ai_conversations: {
        Row: {
          id: string;
          user_id: string;
          mode: string;
          level: string;
          scenario: string | null;
          title: string | null;
          created_at: Timestamp;
          updated_at: Timestamp;
        };
        Insert: {
          user_id: string;
          mode: string;
          level: string;
          scenario?: string | null;
          title?: string | null;
        };
        Update: { title?: string | null; updated_at?: Timestamp };
        Relationships: [];
      };
      ai_messages: {
        Row: {
          id: string;
          conversation_id: string;
          user_id: string;
          role: string;
          content: string;
          feedback: Json | null;
          created_at: Timestamp;
        };
        Insert: {
          conversation_id: string;
          user_id: string;
          role: string;
          content: string;
          feedback?: Json | null;
        };
        Update: never;
        Relationships: [];
      };
      grammar_mistakes: {
        Row: {
          user_id: string;
          category: string;
          level: string;
          example_wrong: string | null;
          example_correct: string | null;
          explanation: string | null;
          occurrences: number;
          first_seen_at: Timestamp;
          last_seen_at: Timestamp;
        };
        Insert: never;
        Update: never;
        Relationships: [];
      };
      completed_exercises: {
        Row: {
          id: string;
          user_id: string;
          kind: string;
          ref: string | null;
          level: string;
          score: number | null;
          created_at: Timestamp;
        };
        Insert: {
          user_id: string;
          kind: string;
          ref?: string | null;
          level: string;
          score?: number | null;
        };
        Update: never;
        Relationships: [];
      };
      writing_submissions: {
        Row: {
          id: string;
          user_id: string;
          level: string;
          original_text: string;
          corrected_text: string;
          feedback: Json;
          created_at: Timestamp;
        };
        Insert: {
          user_id: string;
          level: string;
          original_text: string;
          corrected_text: string;
          feedback: Json;
        };
        Update: never;
        Relationships: [];
      };
    };
    Views: Record<never, never>;
    Functions: {
      record_grammar_mistake: {
        Args: {
          p_category: string;
          p_level: string;
          p_wrong: string;
          p_correct: string;
          p_explanation: string;
        };
        Returns: undefined;
      };
      complete_onboarding: {
        Args: { p_current_level: string; p_target_level: string; p_learning_goals: string[] };
        Returns: undefined;
      };
      update_learner: {
        Args: {
          p_full_name: string;
          p_current_level: string;
          p_target_level: string;
          p_learning_goals: string[];
          p_study_days: number[];
          p_minutes_per_day: number | null;
        };
        Returns: undefined;
      };
    };
    Enums: Record<never, never>;
    CompositeTypes: Record<never, never>;
  };
};
