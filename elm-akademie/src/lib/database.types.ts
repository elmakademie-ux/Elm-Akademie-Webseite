/**
 * Types of the database in `supabase/migrations`, in the format of
 * `npx supabase gen types typescript`. Update them with every migration.
 */
type Timestamp = string;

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
    };
    Views: Record<never, never>;
    Functions: {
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
