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
      _backup_question_stats_20260712: {
        Row: {
          backed_up_at: string | null
          id: string | null
          times_answered: number | null
          times_correct: number | null
        }
        ComputedFields: never
        Insert: {
          backed_up_at?: string | null
          id?: string | null
          times_answered?: number | null
          times_correct?: number | null
        }
        Update: {
          backed_up_at?: string | null
          id?: string | null
          times_answered?: number | null
          times_correct?: number | null
        }
        Relationships: []
      }
      _backup_questions_taxonomy_109_20260810: {
        Row: {
          backed_up_at: string
          change_scope: string
          id: string
          new_category: string | null
          new_exam_ref: string | null
          new_published_revision_id: string | null
          old_category: string | null
          old_exam_ref: string | null
          old_published_revision_id: string | null
        }
        ComputedFields: never
        Insert: {
          backed_up_at?: string
          change_scope: string
          id: string
          new_category?: string | null
          new_exam_ref?: string | null
          new_published_revision_id?: string | null
          old_category?: string | null
          old_exam_ref?: string | null
          old_published_revision_id?: string | null
        }
        Update: {
          backed_up_at?: string
          change_scope?: string
          id?: string
          new_category?: string | null
          new_exam_ref?: string | null
          new_published_revision_id?: string | null
          old_category?: string | null
          old_exam_ref?: string | null
          old_published_revision_id?: string | null
        }
        Relationships: []
      }
      _backup_questions_taxonomy_20260810: {
        Row: {
          backed_up_at: string
          id: string
          old_category: string | null
          old_exam_ref: string | null
        }
        ComputedFields: never
        Insert: {
          backed_up_at?: string
          id: string
          old_category?: string | null
          old_exam_ref?: string | null
        }
        Update: {
          backed_up_at?: string
          id?: string
          old_category?: string | null
          old_exam_ref?: string | null
        }
        Relationships: []
      }
      activation_reward_claims: {
        Row: {
          created_at: string
          id: string
          user_id: string
          xp_amount: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id: string
          user_id: string
          xp_amount: number
        }
        Update: {
          created_at?: string
          id?: string
          user_id?: string
          xp_amount?: number
        }
        Relationships: [
          {
            foreignKeyName: "activation_reward_claims_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      adaptive_diagnostic_answers: {
        Row: {
          covered_outcomes_after: number
          created_at: string
          difficulty: number
          evidence_kind: string
          id: string
          is_correct: boolean
          next_question_id: string | null
          outcome_id: string
          question_content_sha256: string | null
          question_id: string
          question_revision_id: string | null
          request_id: string
          response_time_ms: number
          response_time_source: string
          selected_option: number | null
          sequence: number
          server_response_time_ms: number | null
          session_id: string
          status_after: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          covered_outcomes_after: number
          created_at?: string
          difficulty: number
          evidence_kind?: string
          id?: string
          is_correct: boolean
          next_question_id?: string | null
          outcome_id: string
          question_content_sha256?: string | null
          question_id: string
          question_revision_id?: string | null
          request_id: string
          response_time_ms: number
          response_time_source?: string
          selected_option?: number | null
          sequence: number
          server_response_time_ms?: number | null
          session_id: string
          status_after: string
          user_id: string
        }
        Update: {
          covered_outcomes_after?: number
          created_at?: string
          difficulty?: number
          evidence_kind?: string
          id?: string
          is_correct?: boolean
          next_question_id?: string | null
          outcome_id?: string
          question_content_sha256?: string | null
          question_id?: string
          question_revision_id?: string | null
          request_id?: string
          response_time_ms?: number
          response_time_source?: string
          selected_option?: number | null
          sequence?: number
          server_response_time_ms?: number | null
          session_id?: string
          status_after?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "adaptive_diagnostic_answers_next_question_id_fkey"
            columns: ["next_question_id"]
            isOneToOne: false
            referencedRelation: "questions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "adaptive_diagnostic_answers_outcome_id_fkey"
            columns: ["outcome_id"]
            isOneToOne: false
            referencedRelation: "curriculum_outcomes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "adaptive_diagnostic_answers_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "questions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "adaptive_diagnostic_answers_question_revision_id_fkey"
            columns: ["question_revision_id"]
            isOneToOne: false
            referencedRelation: "question_content_revisions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "adaptive_diagnostic_answers_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "adaptive_diagnostic_sessions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "adaptive_diagnostic_answers_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      adaptive_diagnostic_blueprints: {
        Row: {
          blueprint_version: string
          candidate_gate_version: string
          capability_status: string
          created_at: string
          display_exam_ref: string
          game: string
          max_per_outcome: number
          outcome_count: number
          policy_version: string
          question_count: number
          question_exam_ref: string | null
          released_at: string | null
          requires_revision_snapshot: boolean
          taxonomy_version: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          blueprint_version: string
          candidate_gate_version?: string
          capability_status?: string
          created_at?: string
          display_exam_ref: string
          game: string
          max_per_outcome: number
          outcome_count: number
          policy_version: string
          question_count: number
          question_exam_ref?: string | null
          released_at?: string | null
          requires_revision_snapshot?: boolean
          taxonomy_version: string
          updated_at?: string
        }
        Update: {
          blueprint_version?: string
          candidate_gate_version?: string
          capability_status?: string
          created_at?: string
          display_exam_ref?: string
          game?: string
          max_per_outcome?: number
          outcome_count?: number
          policy_version?: string
          question_count?: number
          question_exam_ref?: string | null
          released_at?: string | null
          requires_revision_snapshot?: boolean
          taxonomy_version?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "adaptive_diagnostic_blueprint_scope_fkey"
            columns: ["game", "display_exam_ref"]
            isOneToOne: false
            referencedRelation: "curriculum_scope_releases"
            referencedColumns: ["game", "display_exam_ref"]
          },
        ]
      }
      adaptive_diagnostic_sessions: {
        Row: {
          answered_count: number
          completed_at: string | null
          covered_outcomes: number
          created_at: string
          current_question_base_points: number | null
          current_question_content_sha256: string | null
          current_question_correct_option: number | null
          current_question_difficulty: number | null
          current_question_id: string | null
          current_question_issued_at: string | null
          current_question_option_count: number | null
          current_question_outcome_id: string | null
          current_question_revision_id: string | null
          diagnostic_blueprint_version: string
          exam_ref: string
          expires_at: string
          game: string
          id: string
          kind: string
          max_per_outcome: number
          outcome_count: number
          policy_version: string
          question_count: number
          question_exam_ref: string | null
          started_at: string
          status: string
          taxonomy_version: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          answered_count?: number
          completed_at?: string | null
          covered_outcomes?: number
          created_at?: string
          current_question_base_points?: number | null
          current_question_content_sha256?: string | null
          current_question_correct_option?: number | null
          current_question_difficulty?: number | null
          current_question_id?: string | null
          current_question_issued_at?: string | null
          current_question_option_count?: number | null
          current_question_outcome_id?: string | null
          current_question_revision_id?: string | null
          diagnostic_blueprint_version?: string
          exam_ref: string
          expires_at: string
          game: string
          id: string
          kind: string
          max_per_outcome?: number
          outcome_count?: number
          policy_version?: string
          question_count?: number
          question_exam_ref?: string | null
          started_at?: string
          status: string
          taxonomy_version: string
          updated_at?: string
          user_id: string
        }
        Update: {
          answered_count?: number
          completed_at?: string | null
          covered_outcomes?: number
          created_at?: string
          current_question_base_points?: number | null
          current_question_content_sha256?: string | null
          current_question_correct_option?: number | null
          current_question_difficulty?: number | null
          current_question_id?: string | null
          current_question_issued_at?: string | null
          current_question_option_count?: number | null
          current_question_outcome_id?: string | null
          current_question_revision_id?: string | null
          diagnostic_blueprint_version?: string
          exam_ref?: string
          expires_at?: string
          game?: string
          id?: string
          kind?: string
          max_per_outcome?: number
          outcome_count?: number
          policy_version?: string
          question_count?: number
          question_exam_ref?: string | null
          started_at?: string
          status?: string
          taxonomy_version?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "adaptive_diagnostic_session_blueprint_fkey"
            columns: ["diagnostic_blueprint_version"]
            isOneToOne: false
            referencedRelation: "adaptive_diagnostic_blueprints"
            referencedColumns: ["blueprint_version"]
          },
          {
            foreignKeyName: "adaptive_diagnostic_sessions_current_question_id_fkey"
            columns: ["current_question_id"]
            isOneToOne: false
            referencedRelation: "questions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "adaptive_diagnostic_sessions_current_question_outcome_id_fkey"
            columns: ["current_question_outcome_id"]
            isOneToOne: false
            referencedRelation: "curriculum_outcomes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "adaptive_diagnostic_sessions_current_question_revision_id_fkey"
            columns: ["current_question_revision_id"]
            isOneToOne: false
            referencedRelation: "question_content_revisions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "adaptive_diagnostic_sessions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      admin_logs: {
        Row: {
          action: string
          admin_id: string
          created_at: string | null
          details: Json | null
          id: string
          target_id: string | null
          target_type: string
        }
        ComputedFields: never
        Insert: {
          action: string
          admin_id: string
          created_at?: string | null
          details?: Json | null
          id?: string
          target_id?: string | null
          target_type: string
        }
        Update: {
          action?: string
          admin_id?: string
          created_at?: string | null
          details?: Json | null
          id?: string
          target_id?: string | null
          target_type?: string
        }
        Relationships: []
      }
      admin_rbac_mutation_requests: {
        Row: {
          actor_id: string
          created_at: string
          operation: string
          payload_hash: string
          request_id: string
          result: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          actor_id: string
          created_at?: string
          operation: string
          payload_hash: string
          request_id: string
          result: NonNullable<Json>
        }
        Update: {
          actor_id?: string
          created_at?: string
          operation?: string
          payload_hash?: string
          request_id?: string
          result?: NonNullable<Json>
        }
        Relationships: []
      }
      background_assets: {
        Row: {
          category: string
          coin_cost: number
          created_at: string
          description: string | null
          id: string
          is_published: boolean
          name: string
          poster_url: string | null
          rarity: string
          slug: string
          updated_at: string
          variants: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          category?: string
          coin_cost: number
          created_at?: string
          description?: string | null
          id?: string
          is_published?: boolean
          name: string
          poster_url?: string | null
          rarity?: string
          slug: string
          updated_at?: string
          variants?: NonNullable<Json>
        }
        Update: {
          category?: string
          coin_cost?: number
          created_at?: string
          description?: string | null
          id?: string
          is_published?: boolean
          name?: string
          poster_url?: string | null
          rarity?: string
          slug?: string
          updated_at?: string
          variants?: NonNullable<Json>
        }
        Relationships: []
      }
      badges: {
        Row: {
          category: string | null
          color: string | null
          condition: NonNullable<Json>
          created_at: string | null
          description: string | null
          icon: string | null
          id: string
          is_active: boolean | null
          name: string
          rarity: string | null
          slug: string
          xp_reward: number | null
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          color?: string | null
          condition: NonNullable<Json>
          created_at?: string | null
          description?: string | null
          icon?: string | null
          id?: string
          is_active?: boolean | null
          name: string
          rarity?: string | null
          slug: string
          xp_reward?: number | null
        }
        Update: {
          category?: string | null
          color?: string | null
          condition?: NonNullable<Json>
          created_at?: string | null
          description?: string | null
          icon?: string | null
          id?: string
          is_active?: boolean | null
          name?: string
          rarity?: string | null
          slug?: string
          xp_reward?: number | null
        }
        Relationships: []
      }
      candidate_exam_policy_events: {
        Row: {
          effective_at: string
          id: string
          notice_version: string
          policy_version: string
          privacy_classification: string
          recorded_at: string
          request_id: string
          supersedes_event_id: string | null
          user_id: string
          variant_code: string
        }
        ComputedFields: never
        Insert: {
          effective_at?: string
          id?: string
          notice_version: string
          policy_version: string
          privacy_classification?: string
          recorded_at?: string
          request_id: string
          supersedes_event_id?: string | null
          user_id: string
          variant_code: string
        }
        Update: {
          effective_at?: string
          id?: string
          notice_version?: string
          policy_version?: string
          privacy_classification?: string
          recorded_at?: string
          request_id?: string
          supersedes_event_id?: string | null
          user_id?: string
          variant_code?: string
        }
        Relationships: [
          {
            foreignKeyName: "candidate_exam_policy_events_policy_version_fkey"
            columns: ["policy_version"]
            isOneToOne: false
            referencedRelation: "exam_candidate_policy_versions"
            referencedColumns: ["policy_version"]
          },
          {
            foreignKeyName: "candidate_exam_policy_events_policy_version_variant_code_fkey"
            columns: ["policy_version", "variant_code"]
            isOneToOne: false
            referencedRelation: "exam_candidate_policy_variants"
            referencedColumns: ["policy_version", "variant_code"]
          },
          {
            foreignKeyName: "candidate_exam_policy_events_supersedes_event_id_user_id_p_fkey"
            columns: ["supersedes_event_id", "user_id", "policy_version"]
            isOneToOne: false
            referencedRelation: "candidate_exam_policy_events"
            referencedColumns: ["id", "user_id", "policy_version"]
          },
          {
            foreignKeyName: "candidate_exam_policy_events_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      challenges: {
        Row: {
          category: string | null
          challenger_id: string
          challenger_score: Json | null
          challenger_started_at: string | null
          completed_at: string | null
          created_at: string
          expires_at: string
          game: string
          id: string
          opponent_id: string
          opponent_score: Json | null
          opponent_started_at: string | null
          question_ids: string[]
          status: string
          winner_id: string | null
          xp_awarded: number
          xp_reward: number
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          challenger_id: string
          challenger_score?: Json | null
          challenger_started_at?: string | null
          completed_at?: string | null
          created_at?: string
          expires_at?: string
          game: string
          id?: string
          opponent_id: string
          opponent_score?: Json | null
          opponent_started_at?: string | null
          question_ids: string[]
          status?: string
          winner_id?: string | null
          xp_awarded?: number
          xp_reward?: number
        }
        Update: {
          category?: string | null
          challenger_id?: string
          challenger_score?: Json | null
          challenger_started_at?: string | null
          completed_at?: string | null
          created_at?: string
          expires_at?: string
          game?: string
          id?: string
          opponent_id?: string
          opponent_score?: Json | null
          opponent_started_at?: string | null
          question_ids?: string[]
          status?: string
          winner_id?: string | null
          xp_awarded?: number
          xp_reward?: number
        }
        Relationships: [
          {
            foreignKeyName: "challenges_challenger_id_fkey"
            columns: ["challenger_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "challenges_opponent_id_fkey"
            columns: ["opponent_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "challenges_winner_id_fkey"
            columns: ["winner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      client_logs: {
        Row: {
          created_at: string
          id: string
          message: string
          meta: string | null
          type: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          message: string
          meta?: string | null
          type?: string
          user_id?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          message?: string
          meta?: string | null
          type?: string
          user_id?: string | null
        }
        Relationships: []
      }
      comment_likes: {
        Row: {
          comment_id: string
          created_at: string | null
          id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          comment_id: string
          created_at?: string | null
          id?: string
          user_id: string
        }
        Update: {
          comment_id?: string
          created_at?: string | null
          id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "comment_likes_comment_id_fkey"
            columns: ["comment_id"]
            isOneToOne: false
            referencedRelation: "comments"
            referencedColumns: ["id"]
          },
        ]
      }
      comments: {
        Row: {
          content: string
          created_at: string | null
          id: string
          is_deleted: boolean | null
          likes_count: number | null
          parent_id: string | null
          question_id: string
          updated_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          content: string
          created_at?: string | null
          id?: string
          is_deleted?: boolean | null
          likes_count?: number | null
          parent_id?: string | null
          question_id: string
          updated_at?: string | null
          user_id: string
        }
        Update: {
          content?: string
          created_at?: string | null
          id?: string
          is_deleted?: boolean | null
          likes_count?: number | null
          parent_id?: string | null
          question_id?: string
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "comments_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "comments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comments_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "questions"
            referencedColumns: ["id"]
          },
        ]
      }
      consent_logs: {
        Row: {
          consent_type: string
          consent_value: NonNullable<Json>
          created_at: string
          id: string
          ip_address: string | null
          user_agent: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          consent_type: string
          consent_value: NonNullable<Json>
          created_at?: string
          id?: string
          ip_address?: string | null
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          consent_type?: string
          consent_value?: NonNullable<Json>
          created_at?: string
          id?: string
          ip_address?: string | null
          user_agent?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      content_governance_requests: {
        Row: {
          created_at: string
          operation: string
          payload_hash: string
          request_id: string
          result: NonNullable<Json>
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          operation: string
          payload_hash: string
          request_id: string
          result: NonNullable<Json>
          user_id: string
        }
        Update: {
          created_at?: string
          operation?: string
          payload_hash?: string
          request_id?: string
          result?: NonNullable<Json>
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "content_governance_requests_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      content_governance_runtime: {
        Row: {
          enforce_direct_mutation: boolean
          legacy_report_intake_enabled: boolean
          singleton: boolean
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          enforce_direct_mutation?: boolean
          legacy_report_intake_enabled?: boolean
          singleton?: boolean
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          enforce_direct_mutation?: boolean
          legacy_report_intake_enabled?: boolean
          singleton?: boolean
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "content_governance_runtime_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      content_governance_write_context: {
        Row: {
          backend_pid: number
          created_at: string
          operation: string
          question_id: string
          transaction_id: number
        }
        ComputedFields: never
        Insert: {
          backend_pid: number
          created_at?: string
          operation: string
          question_id: string
          transaction_id: number
        }
        Update: {
          backend_pid?: number
          created_at?: string
          operation?: string
          question_id?: string
          transaction_id?: number
        }
        Relationships: []
      }
      controlled_experiment_assignments: {
        Row: {
          bucket: number
          created_at: string
          experiment_id: string
          id: string
          user_id: string
          variant: string
        }
        ComputedFields: never
        Insert: {
          bucket: number
          created_at?: string
          experiment_id: string
          id?: string
          user_id: string
          variant: string
        }
        Update: {
          bucket?: number
          created_at?: string
          experiment_id?: string
          id?: string
          user_id?: string
          variant?: string
        }
        Relationships: [
          {
            foreignKeyName: "controlled_experiment_assignments_experiment_id_fkey"
            columns: ["experiment_id"]
            isOneToOne: false
            referencedRelation: "controlled_experiments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "controlled_experiment_assignments_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      controlled_experiment_exposures: {
        Row: {
          assignment_id: string
          attempt_id: string
          exposed_at: string
          id: string
          request_id: string
          session_id: string
        }
        ComputedFields: never
        Insert: {
          assignment_id: string
          attempt_id: string
          exposed_at?: string
          id?: string
          request_id: string
          session_id: string
        }
        Update: {
          assignment_id?: string
          attempt_id?: string
          exposed_at?: string
          id?: string
          request_id?: string
          session_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "controlled_experiment_exposures_assignment_id_fkey"
            columns: ["assignment_id"]
            isOneToOne: false
            referencedRelation: "controlled_experiment_assignments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "controlled_experiment_exposures_attempt_id_fkey"
            columns: ["attempt_id"]
            isOneToOne: false
            referencedRelation: "verified_exam_attempts"
            referencedColumns: ["attempt_id"]
          },
          {
            foreignKeyName: "controlled_experiment_exposures_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "game_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      controlled_experiments: {
        Row: {
          activated_at: string | null
          allocation_bps: number
          allocation_salt: string
          created_at: string
          experiment_key: string
          game: string
          id: string
          mode: string
          revision: number
          status: string
        }
        ComputedFields: never
        Insert: {
          activated_at?: string | null
          allocation_bps?: number
          allocation_salt: string
          created_at?: string
          experiment_key: string
          game: string
          id?: string
          mode: string
          revision: number
          status?: string
        }
        Update: {
          activated_at?: string | null
          allocation_bps?: number
          allocation_salt?: string
          created_at?: string
          experiment_key?: string
          game?: string
          id?: string
          mode?: string
          revision?: number
          status?: string
        }
        Relationships: []
      }
      cosmetic_badges: {
        Row: {
          category: string
          coin_cost: number
          created_at: string
          description: string | null
          icon_url: string | null
          id: string
          is_published: boolean
          name: string
          rarity: string
          slug: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category?: string
          coin_cost: number
          created_at?: string
          description?: string | null
          icon_url?: string | null
          id?: string
          is_published?: boolean
          name: string
          rarity?: string
          slug: string
          updated_at?: string
        }
        Update: {
          category?: string
          coin_cost?: number
          created_at?: string
          description?: string | null
          icon_url?: string | null
          id?: string
          is_published?: boolean
          name?: string
          rarity?: string
          slug?: string
          updated_at?: string
        }
        Relationships: []
      }
      curriculum_canonical_exam_scopes: {
        Row: {
          canonical_id: string
          exam_year: number
          reviewed_at: string
          reviewed_by: string
          source_receipt: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          canonical_id: string
          exam_year: number
          reviewed_at?: string
          reviewed_by: string
          source_receipt: NonNullable<Json>
        }
        Update: {
          canonical_id?: string
          exam_year?: number
          reviewed_at?: string
          reviewed_by?: string
          source_receipt?: NonNullable<Json>
        }
        Relationships: [
          {
            foreignKeyName: "curriculum_canonical_exam_scopes_canonical_id_fkey"
            columns: ["canonical_id"]
            isOneToOne: false
            referencedRelation: "curriculum_canonical_outcomes"
            referencedColumns: ["canonical_id"]
          },
          {
            foreignKeyName: "curriculum_canonical_exam_scopes_reviewed_by_fkey"
            columns: ["reviewed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      curriculum_canonical_outcomes: {
        Row: {
          canonical_id: string
          created_at: string
          exam_ref: string
          game: string
          grade: number
          official_code: string
          official_path: NonNullable<Json>
          program_edition: string
          program_key: string
          source_receipt: NonNullable<Json>
          title: string
        }
        ComputedFields: never
        Insert: {
          canonical_id: string
          created_at?: string
          exam_ref: string
          game: string
          grade: number
          official_code: string
          official_path: NonNullable<Json>
          program_edition: string
          program_key: string
          source_receipt: NonNullable<Json>
          title: string
        }
        Update: {
          canonical_id?: string
          created_at?: string
          exam_ref?: string
          game?: string
          grade?: number
          official_code?: string
          official_path?: NonNullable<Json>
          program_edition?: string
          program_key?: string
          source_receipt?: NonNullable<Json>
          title?: string
        }
        Relationships: []
      }
      curriculum_nodes: {
        Row: {
          category: string | null
          code: string
          created_at: string
          exam_ref: string | null
          game: string
          id: string
          is_active: boolean
          node_type: string
          parent_id: string | null
          sort_order: number
          taxonomy_version: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          code: string
          created_at?: string
          exam_ref?: string | null
          game: string
          id?: string
          is_active?: boolean
          node_type: string
          parent_id?: string | null
          sort_order?: number
          taxonomy_version: string
          title: string
          updated_at?: string
        }
        Update: {
          category?: string | null
          code?: string
          created_at?: string
          exam_ref?: string | null
          game?: string
          id?: string
          is_active?: boolean
          node_type?: string
          parent_id?: string | null
          sort_order?: number
          taxonomy_version?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "curriculum_nodes_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "curriculum_nodes"
            referencedColumns: ["id"]
          },
        ]
      }
      curriculum_outcome_canonical_links: {
        Row: {
          canonical_id: string
          created_at: string
          outcome_id: string
          package_sha256: string
          taxonomy_version: string
        }
        ComputedFields: never
        Insert: {
          canonical_id: string
          created_at?: string
          outcome_id: string
          package_sha256: string
          taxonomy_version: string
        }
        Update: {
          canonical_id?: string
          created_at?: string
          outcome_id?: string
          package_sha256?: string
          taxonomy_version?: string
        }
        Relationships: [
          {
            foreignKeyName: "curriculum_outcome_canonical_links_canonical_id_fkey"
            columns: ["canonical_id"]
            isOneToOne: false
            referencedRelation: "curriculum_canonical_outcomes"
            referencedColumns: ["canonical_id"]
          },
          {
            foreignKeyName: "curriculum_outcome_canonical_links_outcome_id_fkey"
            columns: ["outcome_id"]
            isOneToOne: true
            referencedRelation: "curriculum_outcomes"
            referencedColumns: ["id"]
          },
        ]
      }
      curriculum_outcomes: {
        Row: {
          category: string
          code: string
          created_at: string
          description: string | null
          exam_ref: string | null
          game: string
          id: string
          is_active: boolean
          node_id: string | null
          sort_order: number
          taxonomy_version: string | null
          title: string
        }
        ComputedFields: never
        Insert: {
          category: string
          code: string
          created_at?: string
          description?: string | null
          exam_ref?: string | null
          game: string
          id?: string
          is_active?: boolean
          node_id?: string | null
          sort_order?: number
          taxonomy_version?: string | null
          title: string
        }
        Update: {
          category?: string
          code?: string
          created_at?: string
          description?: string | null
          exam_ref?: string | null
          game?: string
          id?: string
          is_active?: boolean
          node_id?: string | null
          sort_order?: number
          taxonomy_version?: string | null
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "curriculum_outcomes_node_id_fkey"
            columns: ["node_id"]
            isOneToOne: false
            referencedRelation: "curriculum_nodes"
            referencedColumns: ["id"]
          },
        ]
      }
      curriculum_scope_evidence_repair_runs: {
        Row: {
          affected_users: number
          candidate_answers: number
          candidate_attempts: number
          candidate_evidence_rows: number
          display_exam_ref: string
          game: string
          inserted_evidence_rows: number
          manual_mapping_rows: number
          mapping_after_answer_rows: number
          mapping_at_or_before_answer_rows: number
          repair_key: string
          repaired_at: string
          run_id: string
          taxonomy_version: string
        }
        ComputedFields: never
        Insert: {
          affected_users: number
          candidate_answers: number
          candidate_attempts: number
          candidate_evidence_rows: number
          display_exam_ref: string
          game: string
          inserted_evidence_rows: number
          manual_mapping_rows: number
          mapping_after_answer_rows: number
          mapping_at_or_before_answer_rows: number
          repair_key: string
          repaired_at?: string
          run_id?: string
          taxonomy_version: string
        }
        Update: {
          affected_users?: number
          candidate_answers?: number
          candidate_attempts?: number
          candidate_evidence_rows?: number
          display_exam_ref?: string
          game?: string
          inserted_evidence_rows?: number
          manual_mapping_rows?: number
          mapping_after_answer_rows?: number
          mapping_at_or_before_answer_rows?: number
          repair_key?: string
          repaired_at?: string
          run_id?: string
          taxonomy_version?: string
        }
        Relationships: []
      }
      curriculum_scope_evidence_repairs: {
        Row: {
          affected_users: number
          candidate_answers: number
          candidate_attempts: number
          candidate_evidence_rows: number
          display_exam_ref: string
          game: string
          inserted_evidence_rows: number
          repaired_at: string
          taxonomy_version: string
        }
        ComputedFields: never
        Insert: {
          affected_users: number
          candidate_answers: number
          candidate_attempts: number
          candidate_evidence_rows: number
          display_exam_ref: string
          game: string
          inserted_evidence_rows: number
          repaired_at?: string
          taxonomy_version: string
        }
        Update: {
          affected_users?: number
          candidate_answers?: number
          candidate_attempts?: number
          candidate_evidence_rows?: number
          display_exam_ref?: string
          game?: string
          inserted_evidence_rows?: number
          repaired_at?: string
          taxonomy_version?: string
        }
        Relationships: []
      }
      curriculum_scope_release_history: {
        Row: {
          captured_at: string
          diagnostic_enabled: boolean
          display_exam_ref: string
          game: string
          history_id: number
          mapping_mode: string
          question_exam_ref: string | null
          release_status: string
          released_at: string | null
          source_created_at: string
          source_updated_at: string
          taxonomy_version: string
          transition_reason: string
        }
        ComputedFields: never
        Insert: {
          captured_at?: string
          diagnostic_enabled: boolean
          display_exam_ref: string
          game: string
          history_id?: never
          mapping_mode: string
          question_exam_ref?: string | null
          release_status: string
          released_at?: string | null
          source_created_at: string
          source_updated_at: string
          taxonomy_version: string
          transition_reason: string
        }
        Update: {
          captured_at?: string
          diagnostic_enabled?: boolean
          display_exam_ref?: string
          game?: string
          history_id?: never
          mapping_mode?: string
          question_exam_ref?: string | null
          release_status?: string
          released_at?: string | null
          source_created_at?: string
          source_updated_at?: string
          taxonomy_version?: string
          transition_reason?: string
        }
        Relationships: []
      }
      curriculum_scope_releases: {
        Row: {
          created_at: string
          diagnostic_enabled: boolean
          display_exam_ref: string
          game: string
          mapping_mode: string
          question_exam_ref: string | null
          release_status: string
          released_at: string | null
          taxonomy_version: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          diagnostic_enabled?: boolean
          display_exam_ref: string
          game: string
          mapping_mode?: string
          question_exam_ref?: string | null
          release_status?: string
          released_at?: string | null
          taxonomy_version: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          diagnostic_enabled?: boolean
          display_exam_ref?: string
          game?: string
          mapping_mode?: string
          question_exam_ref?: string | null
          release_status?: string
          released_at?: string | null
          taxonomy_version?: string
          updated_at?: string
        }
        Relationships: []
      }
      curriculum_scope_source_policy_evidence: {
        Row: {
          approved_question_count: number
          display_exam_ref: string
          evidence_manifest: NonNullable<Json>
          evidence_sha256: string
          game: string
          recorded_at: string
          required_category_count: number
          source_policy_version: string
          taxonomy_version: string
        }
        ComputedFields: never
        Insert: {
          approved_question_count: number
          display_exam_ref: string
          evidence_manifest: NonNullable<Json>
          evidence_sha256: string
          game: string
          recorded_at?: string
          required_category_count: number
          source_policy_version: string
          taxonomy_version: string
        }
        Update: {
          approved_question_count?: number
          display_exam_ref?: string
          evidence_manifest?: NonNullable<Json>
          evidence_sha256?: string
          game?: string
          recorded_at?: string
          required_category_count?: number
          source_policy_version?: string
          taxonomy_version?: string
        }
        Relationships: []
      }
      daily_plan: {
        Row: {
          completed_ids: string[]
          created_at: string
          exam_ref: string | null
          game: string
          id: string
          plan_date: string
          question_ids: string[]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          completed_ids?: string[]
          created_at?: string
          exam_ref?: string | null
          game: string
          id?: string
          plan_date?: string
          question_ids: string[]
          user_id: string
        }
        Update: {
          completed_ids?: string[]
          created_at?: string
          exam_ref?: string | null
          game?: string
          id?: string
          plan_date?: string
          question_ids?: string[]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "daily_plan_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      daily_plan_candidate_policy_snapshots: {
        Row: {
          plan_id: string
          policy_version: string
          resolved_at: string
          rules_sha256: string
          selection_effective_at: string
          selection_event_id: string
          user_id: string
          variant_code: string
        }
        ComputedFields: never
        Insert: {
          plan_id: string
          policy_version: string
          resolved_at?: string
          rules_sha256: string
          selection_effective_at: string
          selection_event_id: string
          user_id: string
          variant_code: string
        }
        Update: {
          plan_id?: string
          policy_version?: string
          resolved_at?: string
          rules_sha256?: string
          selection_effective_at?: string
          selection_event_id?: string
          user_id?: string
          variant_code?: string
        }
        Relationships: [
          {
            foreignKeyName: "daily_plan_candidate_policy_s_selection_event_id_user_id_p_fkey"
            columns: [
              "selection_event_id",
              "user_id",
              "policy_version",
              "variant_code",
              "selection_effective_at",
            ]
            isOneToOne: false
            referencedRelation: "candidate_exam_policy_events"
            referencedColumns: [
              "id",
              "user_id",
              "policy_version",
              "variant_code",
              "effective_at",
            ]
          },
          {
            foreignKeyName: "daily_plan_candidate_policy_sn_policy_version_rules_sha256_fkey"
            columns: ["policy_version", "rules_sha256"]
            isOneToOne: false
            referencedRelation: "exam_candidate_policy_versions"
            referencedColumns: ["policy_version", "rules_sha256"]
          },
          {
            foreignKeyName: "daily_plan_candidate_policy_sn_policy_version_variant_code_fkey"
            columns: ["policy_version", "variant_code"]
            isOneToOne: false
            referencedRelation: "exam_candidate_policy_variants"
            referencedColumns: ["policy_version", "variant_code"]
          },
          {
            foreignKeyName: "daily_plan_candidate_policy_snapshots_plan_id_user_id_fkey"
            columns: ["plan_id", "user_id"]
            isOneToOne: false
            referencedRelation: "daily_plan"
            referencedColumns: ["id", "user_id"]
          },
        ]
      }
      daily_plan_items: {
        Row: {
          completed_at: string | null
          created_at: string
          plan_id: string
          position: number
          question_id: string
          slot_type: string
          source_ref: string | null
          source_type: string
        }
        ComputedFields: never
        Insert: {
          completed_at?: string | null
          created_at?: string
          plan_id: string
          position: number
          question_id: string
          slot_type: string
          source_ref?: string | null
          source_type: string
        }
        Update: {
          completed_at?: string | null
          created_at?: string
          plan_id?: string
          position?: number
          question_id?: string
          slot_type?: string
          source_ref?: string | null
          source_type?: string
        }
        Relationships: [
          {
            foreignKeyName: "daily_plan_items_plan_id_fkey"
            columns: ["plan_id"]
            isOneToOne: false
            referencedRelation: "daily_plan"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "daily_plan_items_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "questions"
            referencedColumns: ["id"]
          },
        ]
      }
      daily_plan_question_exam_role_snapshots: {
        Row: {
          exam_role: string
          plan_id: string
          policy_version: string
          position: number
          question_id: string
          revision_id: string
        }
        ComputedFields: never
        Insert: {
          exam_role: string
          plan_id: string
          policy_version: string
          position: number
          question_id: string
          revision_id: string
        }
        Update: {
          exam_role?: string
          plan_id?: string
          policy_version?: string
          position?: number
          question_id?: string
          revision_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "daily_plan_question_exam_role_policy_version_revision_id_e_fkey"
            columns: ["policy_version", "revision_id", "exam_role"]
            isOneToOne: false
            referencedRelation: "question_revision_exam_roles"
            referencedColumns: ["policy_version", "revision_id", "exam_role"]
          },
          {
            foreignKeyName: "daily_plan_question_exam_role_snap_revision_id_question_id_fkey"
            columns: ["revision_id", "question_id"]
            isOneToOne: false
            referencedRelation: "question_content_revisions"
            referencedColumns: ["id", "question_id"]
          },
          {
            foreignKeyName: "daily_plan_question_exam_role_snaps_plan_id_policy_version_fkey"
            columns: ["plan_id", "policy_version"]
            isOneToOne: false
            referencedRelation: "daily_plan_candidate_policy_snapshots"
            referencedColumns: ["plan_id", "policy_version"]
          },
          {
            foreignKeyName: "daily_plan_question_exam_role_snapshots_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "questions"
            referencedColumns: ["id"]
          },
        ]
      }
      daily_quests: {
        Row: {
          description: string | null
          icon: string | null
          id: string
          is_active: boolean | null
          quest_type: string | null
          slug: string
          target_game: string | null
          target_value: number
          title: string
          xp_reward: number | null
        }
        ComputedFields: never
        Insert: {
          description?: string | null
          icon?: string | null
          id?: string
          is_active?: boolean | null
          quest_type?: string | null
          slug: string
          target_game?: string | null
          target_value: number
          title: string
          xp_reward?: number | null
        }
        Update: {
          description?: string | null
          icon?: string | null
          id?: string
          is_active?: boolean | null
          quest_type?: string | null
          slug?: string
          target_game?: string | null
          target_value?: number
          title?: string
          xp_reward?: number | null
        }
        Relationships: []
      }
      disposable_email_domains: {
        Row: {
          added_at: string
          domain: string
          source: string | null
        }
        ComputedFields: never
        Insert: {
          added_at?: string
          domain: string
          source?: string | null
        }
        Update: {
          added_at?: string
          domain?: string
          source?: string | null
        }
        Relationships: []
      }
      error_reports: {
        Row: {
          admin_note: string | null
          created_at: string | null
          description: string | null
          id: string
          question_id: string
          report_type: Database["public"]["Enums"]["report_type"]
          resolved_by: string | null
          rewarded_at: string | null
          rewarded_coins: number | null
          status: Database["public"]["Enums"]["report_status"] | null
          updated_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          admin_note?: string | null
          created_at?: string | null
          description?: string | null
          id?: string
          question_id: string
          report_type: Database["public"]["Enums"]["report_type"]
          resolved_by?: string | null
          rewarded_at?: string | null
          rewarded_coins?: number | null
          status?: Database["public"]["Enums"]["report_status"] | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          admin_note?: string | null
          created_at?: string | null
          description?: string | null
          id?: string
          question_id?: string
          report_type?: Database["public"]["Enums"]["report_type"]
          resolved_by?: string | null
          rewarded_at?: string | null
          rewarded_coins?: number | null
          status?: Database["public"]["Enums"]["report_status"] | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "error_reports_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "questions"
            referencedColumns: ["id"]
          },
        ]
      }
      exam_candidate_policy_variants: {
        Row: {
          allowed_roles: string[]
          created_at: string
          policy_version: string
          question_range: unknown
          variant_code: string
        }
        ComputedFields: never
        Insert: {
          allowed_roles: string[]
          created_at?: string
          policy_version: string
          question_range: unknown
          variant_code: string
        }
        Update: {
          allowed_roles?: string[]
          created_at?: string
          policy_version?: string
          question_range?: unknown
          variant_code?: string
        }
        Relationships: [
          {
            foreignKeyName: "exam_candidate_policy_variants_policy_version_fkey"
            columns: ["policy_version"]
            isOneToOne: false
            referencedRelation: "exam_candidate_policy_versions"
            referencedColumns: ["policy_version"]
          },
        ]
      }
      exam_candidate_policy_versions: {
        Row: {
          created_at: string
          display_exam_ref: string
          game: string
          official_source_url: string
          policy_version: string
          question_exam_ref: string
          released_at: string | null
          rules: NonNullable<Json>
          rules_sha256: string
          status: string
          taxonomy_version: string
          valid_from: string
          valid_until: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          display_exam_ref: string
          game: string
          official_source_url: string
          policy_version: string
          question_exam_ref: string
          released_at?: string | null
          rules: NonNullable<Json>
          rules_sha256: string
          status: string
          taxonomy_version: string
          valid_from: string
          valid_until?: string | null
        }
        Update: {
          created_at?: string
          display_exam_ref?: string
          game?: string
          official_source_url?: string
          policy_version?: string
          question_exam_ref?: string
          released_at?: string | null
          rules?: NonNullable<Json>
          rules_sha256?: string
          status?: string
          taxonomy_version?: string
          valid_from?: string
          valid_until?: string | null
        }
        Relationships: []
      }
      friendships: {
        Row: {
          created_at: string | null
          friend_id: string
          id: string
          status: string
          updated_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          friend_id: string
          id?: string
          status?: string
          updated_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          friend_id?: string
          id?: string
          status?: string
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "friendships_friend_id_fkey"
            columns: ["friend_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "friendships_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      game_sessions: {
        Row: {
          avg_time_sec: number | null
          base_xp: number | null
          bonus_xp: number | null
          client_request_id: string | null
          completed_at: string | null
          correct_count: number | null
          filter_category: string | null
          filter_difficulty: number | null
          game: string
          id: string
          mode: string | null
          repeat_questions: number | null
          skipped_count: number | null
          started_at: string | null
          status: string | null
          streak_at_start: number | null
          time_spent_sec: number | null
          total_questions: number | null
          total_xp: number | null
          user_id: string
          wrong_count: number | null
          xp_awarded: number | null
          xp_repeat_withheld: number | null
        }
        ComputedFields: never
        Insert: {
          avg_time_sec?: number | null
          base_xp?: number | null
          bonus_xp?: number | null
          client_request_id?: string | null
          completed_at?: string | null
          correct_count?: number | null
          filter_category?: string | null
          filter_difficulty?: number | null
          game: string
          id?: string
          mode?: string | null
          repeat_questions?: number | null
          skipped_count?: number | null
          started_at?: string | null
          status?: string | null
          streak_at_start?: number | null
          time_spent_sec?: number | null
          total_questions?: number | null
          total_xp?: number | null
          user_id: string
          wrong_count?: number | null
          xp_awarded?: number | null
          xp_repeat_withheld?: number | null
        }
        Update: {
          avg_time_sec?: number | null
          base_xp?: number | null
          bonus_xp?: number | null
          client_request_id?: string | null
          completed_at?: string | null
          correct_count?: number | null
          filter_category?: string | null
          filter_difficulty?: number | null
          game?: string
          id?: string
          mode?: string | null
          repeat_questions?: number | null
          skipped_count?: number | null
          started_at?: string | null
          status?: string | null
          streak_at_start?: number | null
          time_spent_sec?: number | null
          total_questions?: number | null
          total_xp?: number | null
          user_id?: string
          wrong_count?: number | null
          xp_awarded?: number | null
          xp_repeat_withheld?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "game_sessions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      homepage_admin_mutation_requests: {
        Row: {
          actor_id: string
          created_at: string
          operation: string
          payload_hash: string
          request_id: string
          result: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          actor_id: string
          created_at?: string
          operation: string
          payload_hash: string
          request_id: string
          result: NonNullable<Json>
        }
        Update: {
          actor_id?: string
          created_at?: string
          operation?: string
          payload_hash?: string
          request_id?: string
          result?: NonNullable<Json>
        }
        Relationships: []
      }
      homepage_elements: {
        Row: {
          alignment: string
          alt_text: string
          content: string | null
          created_at: string
          created_by: string | null
          element_type: string
          id: string
          image_url: string | null
          is_published: boolean
          placement: string
          section_key: string
          size: string
          sort_order: number
          styles: NonNullable<Json>
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          alignment?: string
          alt_text?: string
          content?: string | null
          created_at?: string
          created_by?: string | null
          element_type: string
          id?: string
          image_url?: string | null
          is_published?: boolean
          placement?: string
          section_key: string
          size?: string
          sort_order?: number
          styles?: NonNullable<Json>
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          alignment?: string
          alt_text?: string
          content?: string | null
          created_at?: string
          created_by?: string | null
          element_type?: string
          id?: string
          image_url?: string | null
          is_published?: boolean
          placement?: string
          section_key?: string
          size?: string
          sort_order?: number
          styles?: NonNullable<Json>
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      homepage_sections: {
        Row: {
          config: NonNullable<Json>
          created_at: string
          id: string
          is_published: boolean
          section_key: string
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          config?: NonNullable<Json>
          created_at?: string
          id?: string
          is_published?: boolean
          section_key: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          config?: NonNullable<Json>
          created_at?: string
          id?: string
          is_published?: boolean
          section_key?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      institution_free_pilot_readiness_attestations: {
        Row: {
          account_readiness_ref: string
          accountable_owner_ref: string
          backup_restore_ref: string
          created_at: string
          credential_rotation_ref: string
          database_actor: string
          institution_dpa_ref: string
          legal_approval_ref: string
          readiness_ref: string
          retention_decision_ref: string
          tenant_ab_evidence_ref: string
          valid_until: string
          vendor_register_ref: string
        }
        ComputedFields: never
        Insert: {
          account_readiness_ref: string
          accountable_owner_ref: string
          backup_restore_ref: string
          created_at?: string
          credential_rotation_ref: string
          database_actor?: string
          institution_dpa_ref: string
          legal_approval_ref: string
          readiness_ref: string
          retention_decision_ref: string
          tenant_ab_evidence_ref: string
          valid_until: string
          vendor_register_ref: string
        }
        Update: {
          account_readiness_ref?: string
          accountable_owner_ref?: string
          backup_restore_ref?: string
          created_at?: string
          credential_rotation_ref?: string
          database_actor?: string
          institution_dpa_ref?: string
          legal_approval_ref?: string
          readiness_ref?: string
          retention_decision_ref?: string
          tenant_ab_evidence_ref?: string
          valid_until?: string
          vendor_register_ref?: string
        }
        Relationships: []
      }
      institution_free_pilot_readiness_consumptions: {
        Row: {
          consumed_at: string
          database_actor: string
          institution_id: string
          readiness_ref: string
        }
        ComputedFields: never
        Insert: {
          consumed_at?: string
          database_actor?: string
          institution_id: string
          readiness_ref: string
        }
        Update: {
          consumed_at?: string
          database_actor?: string
          institution_id?: string
          readiness_ref?: string
        }
        Relationships: [
          {
            foreignKeyName: "institution_free_pilot_readiness_consumptio_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: true
            referencedRelation: "pilot_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "institution_free_pilot_readiness_consumption_readiness_ref_fkey"
            columns: ["readiness_ref"]
            isOneToOne: true
            referencedRelation: "institution_free_pilot_readiness_attestations"
            referencedColumns: ["readiness_ref"]
          },
        ]
      }
      institution_membership_roles: {
        Row: {
          assigned_at: string
          assigned_by: string
          institution_id: string
          membership_id: string
          role_id: string
        }
        ComputedFields: never
        Insert: {
          assigned_at?: string
          assigned_by: string
          institution_id: string
          membership_id: string
          role_id: string
        }
        Update: {
          assigned_at?: string
          assigned_by?: string
          institution_id?: string
          membership_id?: string
          role_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "institution_membership_roles_assigned_by_fkey"
            columns: ["assigned_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "institution_membership_roles_membership_id_institution_id_fkey"
            columns: ["membership_id", "institution_id"]
            isOneToOne: false
            referencedRelation: "pilot_institution_memberships"
            referencedColumns: ["id", "institution_id"]
          },
          {
            foreignKeyName: "institution_membership_roles_role_id_institution_id_fkey"
            columns: ["role_id", "institution_id"]
            isOneToOne: false
            referencedRelation: "institution_roles"
            referencedColumns: ["id", "institution_id"]
          },
        ]
      }
      institution_operation_events: {
        Row: {
          actor_user_id: string
          classroom_id: string | null
          created_at: string
          event_ref: string
          event_type: string
          id: string
          institution_id: string
          metadata: NonNullable<Json>
          request_id: string
          source: string
          target_ref: string | null
        }
        ComputedFields: never
        Insert: {
          actor_user_id: string
          classroom_id?: string | null
          created_at?: string
          event_ref?: string
          event_type: string
          id?: string
          institution_id: string
          metadata?: NonNullable<Json>
          request_id: string
          source: string
          target_ref?: string | null
        }
        Update: {
          actor_user_id?: string
          classroom_id?: string | null
          created_at?: string
          event_ref?: string
          event_type?: string
          id?: string
          institution_id?: string
          metadata?: NonNullable<Json>
          request_id?: string
          source?: string
          target_ref?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "institution_operation_events_actor_user_id_fkey"
            columns: ["actor_user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "institution_operation_events_classroom_id_fkey"
            columns: ["classroom_id"]
            isOneToOne: false
            referencedRelation: "teacher_classrooms"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "institution_operation_events_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "pilot_institutions"
            referencedColumns: ["id"]
          },
        ]
      }
      institution_permission_catalog: {
        Row: {
          delegable: boolean
          description: string
          label: string
          permission: string
        }
        ComputedFields: never
        Insert: {
          delegable?: boolean
          description: string
          label: string
          permission: string
        }
        Update: {
          delegable?: boolean
          description?: string
          label?: string
          permission?: string
        }
        Relationships: []
      }
      institution_pilot_control_events: {
        Row: {
          change_reference: string
          changed_at: string
          control_key: string
          database_actor: string
          enabled: boolean
          id: string
          onboarding_mode: string
          previous_enabled: boolean
          readiness_ref: string | null
        }
        ComputedFields: never
        Insert: {
          change_reference: string
          changed_at?: string
          control_key: string
          database_actor: string
          enabled: boolean
          id?: string
          onboarding_mode?: string
          previous_enabled: boolean
          readiness_ref?: string | null
        }
        Update: {
          change_reference?: string
          changed_at?: string
          control_key?: string
          database_actor?: string
          enabled?: boolean
          id?: string
          onboarding_mode?: string
          previous_enabled?: boolean
          readiness_ref?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "institution_pilot_control_events_readiness_ref_fkey"
            columns: ["readiness_ref"]
            isOneToOne: false
            referencedRelation: "institution_free_pilot_readiness_attestations"
            referencedColumns: ["readiness_ref"]
          },
        ]
      }
      institution_pilot_controls: {
        Row: {
          control_key: string
          enabled: boolean
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          control_key: string
          enabled?: boolean
          updated_at?: string
        }
        Update: {
          control_key?: string
          enabled?: boolean
          updated_at?: string
        }
        Relationships: []
      }
      institution_program_item_reconciliations: {
        Row: {
          id: string
          institution_id: string
          migration_id: string
          origin: string
          original_snapshot: NonNullable<Json>
          position: number
          program_id: string
          reason: string
          reconciled_at: string
          reconciled_snapshot: NonNullable<Json>
          student_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          institution_id: string
          migration_id: string
          origin: string
          original_snapshot: NonNullable<Json>
          position: number
          program_id: string
          reason: string
          reconciled_at?: string
          reconciled_snapshot: NonNullable<Json>
          student_id: string
        }
        Update: {
          id?: string
          institution_id?: string
          migration_id?: string
          origin?: string
          original_snapshot?: NonNullable<Json>
          position?: number
          program_id?: string
          reason?: string
          reconciled_at?: string
          reconciled_snapshot?: NonNullable<Json>
          student_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "institution_program_item_reconciliatio_program_id_position_fkey"
            columns: ["program_id", "position"]
            isOneToOne: false
            referencedRelation: "institution_study_program_items"
            referencedColumns: ["program_id", "position"]
          },
          {
            foreignKeyName: "institution_program_item_reconciliations_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "pilot_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "institution_program_item_reconciliations_program_id_fkey"
            columns: ["program_id"]
            isOneToOne: false
            referencedRelation: "institution_study_programs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "institution_program_item_reconciliations_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      institution_request_tombstones: {
        Row: {
          pruned_at: string
          request_key: string
          source: string
        }
        ComputedFields: never
        Insert: {
          pruned_at?: string
          request_key: string
          source: string
        }
        Update: {
          pruned_at?: string
          request_key?: string
          source?: string
        }
        Relationships: []
      }
      institution_role_permissions: {
        Row: {
          created_at: string
          institution_id: string
          permission: string
          role_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          institution_id: string
          permission: string
          role_id: string
        }
        Update: {
          created_at?: string
          institution_id?: string
          permission?: string
          role_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "institution_role_permissions_permission_fkey"
            columns: ["permission"]
            isOneToOne: false
            referencedRelation: "institution_permission_catalog"
            referencedColumns: ["permission"]
          },
          {
            foreignKeyName: "institution_role_permissions_role_id_institution_id_fkey"
            columns: ["role_id", "institution_id"]
            isOneToOne: false
            referencedRelation: "institution_roles"
            referencedColumns: ["id", "institution_id"]
          },
        ]
      }
      institution_roles: {
        Row: {
          created_at: string
          created_by: string
          description: string | null
          id: string
          institution_id: string
          is_system: boolean
          name: string
          role_key: string | null
          role_ref: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by: string
          description?: string | null
          id?: string
          institution_id: string
          is_system?: boolean
          name: string
          role_key?: string | null
          role_ref?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string
          description?: string | null
          id?: string
          institution_id?: string
          is_system?: boolean
          name?: string
          role_key?: string | null
          role_ref?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "institution_roles_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "institution_roles_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "pilot_institutions"
            referencedColumns: ["id"]
          },
        ]
      }
      institution_scope_capabilities: {
        Row: {
          aggregate_enabled: boolean
          capability_status: string
          created_at: string
          display_exam_ref: string
          game: string
          program_enabled: boolean
          question_exam_ref: string | null
          released_at: string | null
          report_enabled: boolean
          scope_policy_version: string
          student_analysis_enabled: boolean
          taxonomy_version: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          aggregate_enabled?: boolean
          capability_status?: string
          created_at?: string
          display_exam_ref: string
          game: string
          program_enabled?: boolean
          question_exam_ref?: string | null
          released_at?: string | null
          report_enabled?: boolean
          scope_policy_version: string
          student_analysis_enabled?: boolean
          taxonomy_version: string
          updated_at?: string
        }
        Update: {
          aggregate_enabled?: boolean
          capability_status?: string
          created_at?: string
          display_exam_ref?: string
          game?: string
          program_enabled?: boolean
          question_exam_ref?: string | null
          released_at?: string | null
          report_enabled?: boolean
          scope_policy_version?: string
          student_analysis_enabled?: boolean
          taxonomy_version?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "institution_scope_capabilities_game_display_exam_ref_fkey"
            columns: ["game", "display_exam_ref"]
            isOneToOne: true
            referencedRelation: "curriculum_scope_releases"
            referencedColumns: ["game", "display_exam_ref"]
          },
        ]
      }
      institution_student_followups: {
        Row: {
          classroom_id: string
          display_exam_ref: string
          followup_ref: string
          game: string
          id: string
          institution_id: string
          membership_id: string
          note: string | null
          opened_at: string
          question_exam_ref: string | null
          reason_code: string
          resolved_at: string | null
          scope_policy_version: string
          status: string
          student_id: string
          taxonomy_version: string
          teacher_id: string
        }
        ComputedFields: never
        Insert: {
          classroom_id: string
          display_exam_ref?: string
          followup_ref?: string
          game?: string
          id?: string
          institution_id: string
          membership_id: string
          note?: string | null
          opened_at?: string
          question_exam_ref?: string | null
          reason_code: string
          resolved_at?: string | null
          scope_policy_version?: string
          status?: string
          student_id: string
          taxonomy_version?: string
          teacher_id: string
        }
        Update: {
          classroom_id?: string
          display_exam_ref?: string
          followup_ref?: string
          game?: string
          id?: string
          institution_id?: string
          membership_id?: string
          note?: string | null
          opened_at?: string
          question_exam_ref?: string | null
          reason_code?: string
          resolved_at?: string | null
          scope_policy_version?: string
          status?: string
          student_id?: string
          taxonomy_version?: string
          teacher_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "institution_student_followups_classroom_id_fkey"
            columns: ["classroom_id"]
            isOneToOne: false
            referencedRelation: "teacher_classrooms"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "institution_student_followups_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "pilot_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "institution_student_followups_membership_id_fkey"
            columns: ["membership_id"]
            isOneToOne: false
            referencedRelation: "teacher_classroom_memberships"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "institution_student_followups_membership_id_student_id_cla_fkey"
            columns: ["membership_id", "student_id", "classroom_id"]
            isOneToOne: false
            referencedRelation: "teacher_classroom_memberships"
            referencedColumns: ["id", "student_id", "classroom_id"]
          },
          {
            foreignKeyName: "institution_student_followups_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "institution_student_followups_teacher_id_fkey"
            columns: ["teacher_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      institution_student_reports: {
        Row: {
          classroom_id: string
          created_at: string
          display_exam_ref: string
          game: string
          id: string
          institution_id: string
          membership_id: string
          model_version: string
          period_end: string
          period_start: string
          question_exam_ref: string | null
          report_ref: string
          scope_policy_version: string
          snapshot: NonNullable<Json>
          student_id: string
          taxonomy_version: string
          teacher_id: string
        }
        ComputedFields: never
        Insert: {
          classroom_id: string
          created_at?: string
          display_exam_ref: string
          game: string
          id?: string
          institution_id: string
          membership_id: string
          model_version: string
          period_end: string
          period_start: string
          question_exam_ref?: string | null
          report_ref?: string
          scope_policy_version: string
          snapshot: NonNullable<Json>
          student_id: string
          taxonomy_version: string
          teacher_id: string
        }
        Update: {
          classroom_id?: string
          created_at?: string
          display_exam_ref?: string
          game?: string
          id?: string
          institution_id?: string
          membership_id?: string
          model_version?: string
          period_end?: string
          period_start?: string
          question_exam_ref?: string | null
          report_ref?: string
          scope_policy_version?: string
          snapshot?: NonNullable<Json>
          student_id?: string
          taxonomy_version?: string
          teacher_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "institution_student_reports_classroom_id_fkey"
            columns: ["classroom_id"]
            isOneToOne: false
            referencedRelation: "teacher_classrooms"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "institution_student_reports_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "pilot_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "institution_student_reports_membership_id_fkey"
            columns: ["membership_id"]
            isOneToOne: false
            referencedRelation: "teacher_classroom_memberships"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "institution_student_reports_membership_id_student_id_class_fkey"
            columns: ["membership_id", "student_id", "classroom_id"]
            isOneToOne: false
            referencedRelation: "teacher_classroom_memberships"
            referencedColumns: ["id", "student_id", "classroom_id"]
          },
          {
            foreignKeyName: "institution_student_reports_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "institution_student_reports_teacher_id_fkey"
            columns: ["teacher_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      institution_study_program_item_executions: {
        Row: {
          completed_at: string | null
          diagnostic_session_id: string | null
          display_exam_ref: string
          expired_at: string | null
          expires_at: string
          game: string
          id: string
          position: number
          program_id: string
          question_exam_ref: string | null
          request_id: string
          started_at: string
          status: string
          student_id: string
          task_type: string
          taxonomy_version: string
          verified_attempt_id: string | null
        }
        ComputedFields: never
        Insert: {
          completed_at?: string | null
          diagnostic_session_id?: string | null
          display_exam_ref: string
          expired_at?: string | null
          expires_at?: string
          game: string
          id?: string
          position: number
          program_id: string
          question_exam_ref?: string | null
          request_id: string
          started_at?: string
          status?: string
          student_id: string
          task_type: string
          taxonomy_version: string
          verified_attempt_id?: string | null
        }
        Update: {
          completed_at?: string | null
          diagnostic_session_id?: string | null
          display_exam_ref?: string
          expired_at?: string | null
          expires_at?: string
          game?: string
          id?: string
          position?: number
          program_id?: string
          question_exam_ref?: string | null
          request_id?: string
          started_at?: string
          status?: string
          student_id?: string
          task_type?: string
          taxonomy_version?: string
          verified_attempt_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "institution_program_execution_item_fkey"
            columns: ["program_id", "position"]
            isOneToOne: false
            referencedRelation: "institution_study_program_items"
            referencedColumns: ["program_id", "position"]
          },
          {
            foreignKeyName: "institution_study_program_item_execu_diagnostic_session_id_fkey"
            columns: ["diagnostic_session_id"]
            isOneToOne: true
            referencedRelation: "adaptive_diagnostic_sessions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "institution_study_program_item_executi_verified_attempt_id_fkey"
            columns: ["verified_attempt_id"]
            isOneToOne: true
            referencedRelation: "verified_attempts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "institution_study_program_item_executions_program_id_fkey"
            columns: ["program_id"]
            isOneToOne: false
            referencedRelation: "institution_study_programs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "institution_study_program_item_executions_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      institution_study_program_items: {
        Row: {
          completed_at: string | null
          duration_minutes: number
          outcome_code: string | null
          position: number
          program_id: string
          reason_code: string
          scheduled_date: string
          status: string
          target_question_count: number | null
          task_type: string
          title: string
        }
        ComputedFields: never
        Insert: {
          completed_at?: string | null
          duration_minutes: number
          outcome_code?: string | null
          position: number
          program_id: string
          reason_code: string
          scheduled_date: string
          status?: string
          target_question_count?: number | null
          task_type: string
          title: string
        }
        Update: {
          completed_at?: string | null
          duration_minutes?: number
          outcome_code?: string | null
          position?: number
          program_id?: string
          reason_code?: string
          scheduled_date?: string
          status?: string
          target_question_count?: number | null
          task_type?: string
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "institution_study_program_items_program_id_fkey"
            columns: ["program_id"]
            isOneToOne: false
            referencedRelation: "institution_study_programs"
            referencedColumns: ["id"]
          },
        ]
      }
      institution_study_program_reviews: {
        Row: {
          classroom_id: string
          evidence: NonNullable<Json>
          id: string
          institution_id: string
          membership_id: string
          note: string | null
          program_id: string
          review_ref: string
          reviewed_at: string
          student_id: string
          system_suggestion: string
          teacher_id: string
          teacher_result: string
        }
        ComputedFields: never
        Insert: {
          classroom_id: string
          evidence: NonNullable<Json>
          id?: string
          institution_id: string
          membership_id: string
          note?: string | null
          program_id: string
          review_ref?: string
          reviewed_at?: string
          student_id: string
          system_suggestion: string
          teacher_id: string
          teacher_result: string
        }
        Update: {
          classroom_id?: string
          evidence?: NonNullable<Json>
          id?: string
          institution_id?: string
          membership_id?: string
          note?: string | null
          program_id?: string
          review_ref?: string
          reviewed_at?: string
          student_id?: string
          system_suggestion?: string
          teacher_id?: string
          teacher_result?: string
        }
        Relationships: [
          {
            foreignKeyName: "institution_study_program_reviews_classroom_id_fkey"
            columns: ["classroom_id"]
            isOneToOne: false
            referencedRelation: "teacher_classrooms"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "institution_study_program_reviews_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "pilot_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "institution_study_program_reviews_membership_id_fkey"
            columns: ["membership_id"]
            isOneToOne: false
            referencedRelation: "teacher_classroom_memberships"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "institution_study_program_reviews_program_id_fkey"
            columns: ["program_id"]
            isOneToOne: true
            referencedRelation: "institution_study_programs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "institution_study_program_reviews_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "institution_study_program_reviews_teacher_id_fkey"
            columns: ["teacher_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      institution_study_programs: {
        Row: {
          archived_at: string | null
          classroom_id: string
          completed_at: string | null
          created_at: string
          daily_minute_limit: number
          display_exam_ref: string
          game: string
          id: string
          institution_id: string
          item_count: number
          membership_id: string
          model_version: string
          program_ref: string
          published_at: string | null
          question_exam_ref: string | null
          reviewed_at: string | null
          scope_policy_version: string
          status: string
          student_id: string
          taxonomy_version: string
          teacher_id: string
          week_start: string
        }
        ComputedFields: never
        Insert: {
          archived_at?: string | null
          classroom_id: string
          completed_at?: string | null
          created_at?: string
          daily_minute_limit: number
          display_exam_ref: string
          game: string
          id?: string
          institution_id: string
          item_count: number
          membership_id: string
          model_version: string
          program_ref?: string
          published_at?: string | null
          question_exam_ref?: string | null
          reviewed_at?: string | null
          scope_policy_version: string
          status?: string
          student_id: string
          taxonomy_version: string
          teacher_id: string
          week_start: string
        }
        Update: {
          archived_at?: string | null
          classroom_id?: string
          completed_at?: string | null
          created_at?: string
          daily_minute_limit?: number
          display_exam_ref?: string
          game?: string
          id?: string
          institution_id?: string
          item_count?: number
          membership_id?: string
          model_version?: string
          program_ref?: string
          published_at?: string | null
          question_exam_ref?: string | null
          reviewed_at?: string | null
          scope_policy_version?: string
          status?: string
          student_id?: string
          taxonomy_version?: string
          teacher_id?: string
          week_start?: string
        }
        Relationships: [
          {
            foreignKeyName: "institution_study_programs_classroom_id_fkey"
            columns: ["classroom_id"]
            isOneToOne: false
            referencedRelation: "teacher_classrooms"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "institution_study_programs_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "pilot_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "institution_study_programs_membership_id_fkey"
            columns: ["membership_id"]
            isOneToOne: false
            referencedRelation: "teacher_classroom_memberships"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "institution_study_programs_membership_id_student_id_classr_fkey"
            columns: ["membership_id", "student_id", "classroom_id"]
            isOneToOne: false
            referencedRelation: "teacher_classroom_memberships"
            referencedColumns: ["id", "student_id", "classroom_id"]
          },
          {
            foreignKeyName: "institution_study_programs_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "institution_study_programs_teacher_id_fkey"
            columns: ["teacher_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      institution_support_grants: {
        Row: {
          expires_at: string
          grant_ref: string
          granted_at: string
          granted_by: string
          id: string
          institution_id: string
          reason: string
          revoked_at: string | null
          revoked_by: string | null
          scope: string
        }
        ComputedFields: never
        Insert: {
          expires_at: string
          grant_ref?: string
          granted_at?: string
          granted_by: string
          id?: string
          institution_id: string
          reason: string
          revoked_at?: string | null
          revoked_by?: string | null
          scope?: string
        }
        Update: {
          expires_at?: string
          grant_ref?: string
          granted_at?: string
          granted_by?: string
          id?: string
          institution_id?: string
          reason?: string
          revoked_at?: string | null
          revoked_by?: string | null
          scope?: string
        }
        Relationships: [
          {
            foreignKeyName: "institution_support_grants_granted_by_fkey"
            columns: ["granted_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "institution_support_grants_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "pilot_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "institution_support_grants_revoked_by_fkey"
            columns: ["revoked_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      leaderboard_visibility_events: {
        Row: {
          changed_at: string
          id: number
          new_visible: boolean
          previous_visible: boolean
          user_id: string
        }
        ComputedFields: never
        Insert: {
          changed_at?: string
          id?: number
          new_visible: boolean
          previous_visible: boolean
          user_id: string
        }
        Update: {
          changed_at?: string
          id?: number
          new_visible?: boolean
          previous_visible?: boolean
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "leaderboard_visibility_events_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      leaderboard_weekly: {
        Row: {
          accuracy_pct: number | null
          correct_answers: number | null
          id: string
          rank: number | null
          sessions_played: number | null
          user_id: string
          week_end: string
          week_start: string
          xp_earned: number | null
        }
        ComputedFields: never
        Insert: {
          accuracy_pct?: number | null
          correct_answers?: number | null
          id?: string
          rank?: number | null
          sessions_played?: number | null
          user_id: string
          week_end: string
          week_start: string
          xp_earned?: number | null
        }
        Update: {
          accuracy_pct?: number | null
          correct_answers?: number | null
          id?: string
          rank?: number | null
          sessions_played?: number | null
          user_id?: string
          week_end?: string
          week_start?: string
          xp_earned?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "leaderboard_weekly_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      mastery_materialized_attempts: {
        Row: {
          attempt_id: string
          materialized_at: string
        }
        ComputedFields: never
        Insert: {
          attempt_id: string
          materialized_at?: string
        }
        Update: {
          attempt_id?: string
          materialized_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "mastery_materialized_attempts_attempt_id_fkey"
            columns: ["attempt_id"]
            isOneToOne: true
            referencedRelation: "verified_attempts"
            referencedColumns: ["id"]
          },
        ]
      }
      mastery_outcome_evidence: {
        Row: {
          answer_id: string
          attempt_id: string
          base_already_recorded: boolean
          created_at: string
          delayed_correct: boolean
          difficulty: number
          difficulty_weighted_earned: number
          difficulty_weighted_possible: number
          evidence_day_tr: string | null
          fast_wrong: boolean
          is_correct: boolean
          mapping_weight: number
          max_hint_stage: number
          outcome_id: string
          question_id: string
          session_id: string
          time_taken_sec: number | null
          user_id: string
          verified_completed_at: string
        }
        ComputedFields: never
        Insert: {
          answer_id: string
          attempt_id: string
          base_already_recorded: boolean
          created_at?: string
          delayed_correct?: boolean
          difficulty: number
          difficulty_weighted_earned: number
          difficulty_weighted_possible: number
          evidence_day_tr?: never
          fast_wrong?: boolean
          is_correct: boolean
          mapping_weight: number
          max_hint_stage?: number
          outcome_id: string
          question_id: string
          session_id: string
          time_taken_sec?: number | null
          user_id: string
          verified_completed_at: string
        }
        Update: {
          answer_id?: string
          attempt_id?: string
          base_already_recorded?: boolean
          created_at?: string
          delayed_correct?: boolean
          difficulty?: number
          difficulty_weighted_earned?: number
          difficulty_weighted_possible?: number
          evidence_day_tr?: never
          fast_wrong?: boolean
          is_correct?: boolean
          mapping_weight?: number
          max_hint_stage?: number
          outcome_id?: string
          question_id?: string
          session_id?: string
          time_taken_sec?: number | null
          user_id?: string
          verified_completed_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "mastery_outcome_evidence_answer_id_fkey"
            columns: ["answer_id"]
            isOneToOne: false
            referencedRelation: "session_answers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mastery_outcome_evidence_attempt_id_fkey"
            columns: ["attempt_id"]
            isOneToOne: false
            referencedRelation: "verified_attempts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mastery_outcome_evidence_outcome_id_fkey"
            columns: ["outcome_id"]
            isOneToOne: false
            referencedRelation: "curriculum_outcomes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mastery_outcome_evidence_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "questions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mastery_outcome_evidence_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "game_sessions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mastery_outcome_evidence_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      mastery_outcome_evidence_days: {
        Row: {
          evidence_day_tr: string
          first_answer_id: string
          first_attempt_id: string
          first_question_id: string
          first_verified_completed_at: string
          outcome_id: string
          recorded_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          evidence_day_tr: string
          first_answer_id: string
          first_attempt_id: string
          first_question_id: string
          first_verified_completed_at: string
          outcome_id: string
          recorded_at?: string
          user_id: string
        }
        Update: {
          evidence_day_tr?: string
          first_answer_id?: string
          first_attempt_id?: string
          first_question_id?: string
          first_verified_completed_at?: string
          outcome_id?: string
          recorded_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "mastery_outcome_evidence_days_first_attempt_id_fkey"
            columns: ["first_attempt_id"]
            isOneToOne: false
            referencedRelation: "verified_attempts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mastery_outcome_evidence_days_first_question_id_fkey"
            columns: ["first_question_id"]
            isOneToOne: false
            referencedRelation: "questions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mastery_outcome_evidence_days_outcome_id_fkey"
            columns: ["outcome_id"]
            isOneToOne: false
            referencedRelation: "curriculum_outcomes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mastery_outcome_evidence_days_source_fkey"
            columns: ["first_answer_id", "outcome_id"]
            isOneToOne: false
            referencedRelation: "mastery_outcome_evidence"
            referencedColumns: ["answer_id", "outcome_id"]
          },
          {
            foreignKeyName: "mastery_outcome_evidence_days_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      measurement_form_releases: {
        Row: {
          enabled: boolean
          form_id: string
        }
        ComputedFields: never
        Insert: {
          enabled?: boolean
          form_id: string
        }
        Update: {
          enabled?: boolean
          form_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "measurement_form_releases_form_id_fkey"
            columns: ["form_id"]
            isOneToOne: true
            referencedRelation: "measurement_forms"
            referencedColumns: ["id"]
          },
        ]
      }
      measurement_forms: {
        Row: {
          acceptance_ref: string
          accepted_at: string
          accepted_by: string
          exam_ref: string
          exam_year: number
          form_sha256: string
          game: string
          id: string
          pins: NonNullable<Json>
          protocol: string
        }
        ComputedFields: never
        Insert: {
          acceptance_ref: string
          accepted_at?: string
          accepted_by: string
          exam_ref: string
          exam_year: number
          form_sha256: string
          game: string
          id?: string
          pins: NonNullable<Json>
          protocol?: string
        }
        Update: {
          acceptance_ref?: string
          accepted_at?: string
          accepted_by?: string
          exam_ref?: string
          exam_year?: number
          form_sha256?: string
          game?: string
          id?: string
          pins?: NonNullable<Json>
          protocol?: string
        }
        Relationships: [
          {
            foreignKeyName: "measurement_forms_accepted_by_fkey"
            columns: ["accepted_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      measurement_items: {
        Row: {
          acknowledged_at: string | null
          answered_at: string | null
          assistance_used: boolean
          content_sha256: string
          interrupted: boolean
          issued_at: string | null
          position: number
          prior_recorded_exposure: boolean
          question_id: string
          render_ok: boolean
          render_version: string | null
          request_id: string | null
          revision_id: string
          selected_option: number | null
          server_elapsed_ms: number | null
          session_id: string
        }
        ComputedFields: never
        Insert: {
          acknowledged_at?: string | null
          answered_at?: string | null
          assistance_used?: boolean
          content_sha256: string
          interrupted?: boolean
          issued_at?: string | null
          position: number
          prior_recorded_exposure: boolean
          question_id: string
          render_ok?: boolean
          render_version?: string | null
          request_id?: string | null
          revision_id: string
          selected_option?: number | null
          server_elapsed_ms?: number | null
          session_id: string
        }
        Update: {
          acknowledged_at?: string | null
          answered_at?: string | null
          assistance_used?: boolean
          content_sha256?: string
          interrupted?: boolean
          issued_at?: string | null
          position?: number
          prior_recorded_exposure?: boolean
          question_id?: string
          render_ok?: boolean
          render_version?: string | null
          request_id?: string | null
          revision_id?: string
          selected_option?: number | null
          server_elapsed_ms?: number | null
          session_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "measurement_items_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "questions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "measurement_items_revision_id_fkey"
            columns: ["revision_id"]
            isOneToOne: false
            referencedRelation: "question_content_revisions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "measurement_items_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "measurement_evidence_v1"
            referencedColumns: ["session_id"]
          },
          {
            foreignKeyName: "measurement_items_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "measurement_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      measurement_sessions: {
        Row: {
          answered: number
          completed_at: string | null
          expires_at: string
          form_id: string
          id: string
          request_id: string
          started_at: string
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          answered?: number
          completed_at?: string | null
          expires_at?: string
          form_id: string
          id?: string
          request_id: string
          started_at?: string
          status?: string
          user_id: string
        }
        Update: {
          answered?: number
          completed_at?: string | null
          expires_at?: string
          form_id?: string
          id?: string
          request_id?: string
          started_at?: string
          status?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "measurement_sessions_form_id_fkey"
            columns: ["form_id"]
            isOneToOne: false
            referencedRelation: "measurement_forms"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "measurement_sessions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      multiplayer_room_stats_log: {
        Row: {
          first_place: boolean
          id: string
          room_id: string
          synced_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          first_place?: boolean
          id?: string
          room_id: string
          synced_at?: string
          user_id: string
        }
        Update: {
          first_place?: boolean
          id?: string
          room_id?: string
          synced_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "multiplayer_room_stats_log_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          body: string | null
          created_at: string
          id: string
          is_read: boolean
          link: string | null
          title: string
          type: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          body?: string | null
          created_at?: string
          id?: string
          is_read?: boolean
          link?: string | null
          title: string
          type: string
          user_id: string
        }
        Update: {
          body?: string | null
          created_at?: string
          id?: string
          is_read?: boolean
          link?: string | null
          title?: string
          type?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "notifications_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      paper_outcome_evidence: {
        Row: {
          created_at: string
          is_correct: boolean
          mapping_weight: number
          mastery_delta: number
          outcome_id: string
          pack_id: string
          position: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          is_correct: boolean
          mapping_weight: number
          mastery_delta: number
          outcome_id: string
          pack_id: string
          position: number
          user_id: string
        }
        Update: {
          created_at?: string
          is_correct?: boolean
          mapping_weight?: number
          mastery_delta?: number
          outcome_id?: string
          pack_id?: string
          position?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "paper_outcome_evidence_pack_id_fkey"
            columns: ["pack_id"]
            isOneToOne: false
            referencedRelation: "paper_study_packs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "paper_outcome_evidence_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      paper_study_pack_item_outcomes: {
        Row: {
          mapping_weight: number
          outcome_id: string
          pack_id: string
          position: number
        }
        ComputedFields: never
        Insert: {
          mapping_weight: number
          outcome_id: string
          pack_id: string
          position: number
        }
        Update: {
          mapping_weight?: number
          outcome_id?: string
          pack_id?: string
          position?: number
        }
        Relationships: [
          {
            foreignKeyName: "paper_study_pack_item_outcomes_outcome_id_fkey"
            columns: ["outcome_id"]
            isOneToOne: false
            referencedRelation: "curriculum_outcomes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "paper_study_pack_item_outcomes_pack_id_position_fkey"
            columns: ["pack_id", "position"]
            isOneToOne: false
            referencedRelation: "paper_study_pack_items"
            referencedColumns: ["pack_id", "position"]
          },
        ]
      }
      paper_study_pack_items: {
        Row: {
          category: string | null
          content: NonNullable<Json>
          correct_option: number
          difficulty: number
          game: string
          is_correct: boolean | null
          pack_id: string
          position: number
          question_id: string
          selected_option: number | null
          topic: string | null
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          content: NonNullable<Json>
          correct_option: number
          difficulty: number
          game: string
          is_correct?: boolean | null
          pack_id: string
          position: number
          question_id: string
          selected_option?: number | null
          topic?: string | null
        }
        Update: {
          category?: string | null
          content?: NonNullable<Json>
          correct_option?: number
          difficulty?: number
          game?: string
          is_correct?: boolean | null
          pack_id?: string
          position?: number
          question_id?: string
          selected_option?: number | null
          topic?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "paper_study_pack_items_pack_id_fkey"
            columns: ["pack_id"]
            isOneToOne: false
            referencedRelation: "paper_study_packs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "paper_study_pack_items_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "questions"
            referencedColumns: ["id"]
          },
        ]
      }
      paper_study_pack_submission_requests: {
        Row: {
          created_at: string
          pack_id: string
          payload_hash: string
          request_id: string
          result: NonNullable<Json>
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          pack_id: string
          payload_hash: string
          request_id: string
          result: NonNullable<Json>
          user_id: string
        }
        Update: {
          created_at?: string
          pack_id?: string
          payload_hash?: string
          request_id?: string
          result?: NonNullable<Json>
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "paper_study_pack_submission_requests_pack_id_fkey"
            columns: ["pack_id"]
            isOneToOne: false
            referencedRelation: "paper_study_packs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "paper_study_pack_submission_requests_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      paper_study_packs: {
        Row: {
          created_at: string
          expires_at: string
          id: string
          issue_request_id: string
          plan_id: string
          status: string
          submit_result: Json | null
          submitted_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          expires_at: string
          id?: string
          issue_request_id: string
          plan_id: string
          status?: string
          submit_result?: Json | null
          submitted_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          expires_at?: string
          id?: string
          issue_request_id?: string
          plan_id?: string
          status?: string
          submit_result?: Json | null
          submitted_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "paper_study_packs_plan_id_fkey"
            columns: ["plan_id"]
            isOneToOne: false
            referencedRelation: "daily_plan"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "paper_study_packs_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      pilot_institution_memberships: {
        Row: {
          assigned_by: string
          ended_at: string | null
          id: string
          institution_id: string
          joined_at: string
          member_ref: string
          role: string
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          assigned_by: string
          ended_at?: string | null
          id?: string
          institution_id: string
          joined_at?: string
          member_ref?: string
          role: string
          status?: string
          user_id: string
        }
        Update: {
          assigned_by?: string
          ended_at?: string | null
          id?: string
          institution_id?: string
          joined_at?: string
          member_ref?: string
          role?: string
          status?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "pilot_institution_memberships_assigned_by_fkey"
            columns: ["assigned_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pilot_institution_memberships_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "pilot_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pilot_institution_memberships_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      pilot_institution_requests: {
        Row: {
          created_at: string
          operation: string
          payload_hash: string
          request_id: string
          result: NonNullable<Json>
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          operation: string
          payload_hash: string
          request_id: string
          result: NonNullable<Json>
          user_id: string
        }
        Update: {
          created_at?: string
          operation?: string
          payload_hash?: string
          request_id?: string
          result?: NonNullable<Json>
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "pilot_institution_requests_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      pilot_institutions: {
        Row: {
          approval_ref: string | null
          archived_at: string | null
          created_at: string
          created_by: string
          id: string
          name: string
          pilot_kind: string
          review_due_at: string | null
          staff_limit: number
          status: string
          student_limit: number
        }
        ComputedFields: never
        Insert: {
          approval_ref?: string | null
          archived_at?: string | null
          created_at?: string
          created_by: string
          id?: string
          name: string
          pilot_kind?: string
          review_due_at?: string | null
          staff_limit?: number
          status?: string
          student_limit?: number
        }
        Update: {
          approval_ref?: string | null
          archived_at?: string | null
          created_at?: string
          created_by?: string
          id?: string
          name?: string
          pilot_kind?: string
          review_due_at?: string | null
          staff_limit?: number
          status?: string
          student_limit?: number
        }
        Relationships: [
          {
            foreignKeyName: "pilot_institutions_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      premium_waitlist: {
        Row: {
          contacted_at: string | null
          created_at: string
          email: string
          id: string
          ip_address: string | null
          kvkk_consent_at: string
          plan: string
          source: string | null
          user_agent: string | null
        }
        ComputedFields: never
        Insert: {
          contacted_at?: string | null
          created_at?: string
          email: string
          id?: string
          ip_address?: string | null
          kvkk_consent_at: string
          plan: string
          source?: string | null
          user_agent?: string | null
        }
        Update: {
          contacted_at?: string | null
          created_at?: string
          email?: string
          id?: string
          ip_address?: string | null
          kvkk_consent_at?: string
          plan?: string
          source?: string | null
          user_agent?: string | null
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          city: string | null
          coin_balance: number
          correct_answers: number | null
          created_at: string | null
          current_streak: number | null
          deleted_at: string | null
          display_name: string | null
          exam_type: string | null
          grade: number | null
          id: string
          is_discoverable: boolean
          is_premium: boolean | null
          last_played_at: string | null
          leaderboard_opt_in: boolean
          level: number | null
          level_name: string | null
          longest_streak: number | null
          multiplayer_firsts: number
          multiplayer_wins: number
          notifications: boolean | null
          onboarding_completed: boolean | null
          owned_avatar_decorations: string[]
          owned_backgrounds: string[]
          owned_cosmetic_badges: string[]
          owned_frames: string[]
          owned_nameplates: string[]
          preferred_theme: string | null
          premium_until: string | null
          profile_visibility: string
          referral_code: string | null
          referred_by: string | null
          role: string | null
          rooms_completed: number
          selected_avatar_decorations: string[]
          selected_nameplate: string
          total_questions: number | null
          total_sessions: number | null
          total_xp: number | null
          updated_at: string | null
          username: string
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          city?: string | null
          coin_balance?: number
          correct_answers?: number | null
          created_at?: string | null
          current_streak?: number | null
          deleted_at?: string | null
          display_name?: string | null
          exam_type?: string | null
          grade?: number | null
          id: string
          is_discoverable?: boolean
          is_premium?: boolean | null
          last_played_at?: string | null
          leaderboard_opt_in?: boolean
          level?: number | null
          level_name?: string | null
          longest_streak?: number | null
          multiplayer_firsts?: number
          multiplayer_wins?: number
          notifications?: boolean | null
          onboarding_completed?: boolean | null
          owned_avatar_decorations?: string[]
          owned_backgrounds?: string[]
          owned_cosmetic_badges?: string[]
          owned_frames?: string[]
          owned_nameplates?: string[]
          preferred_theme?: string | null
          premium_until?: string | null
          profile_visibility?: string
          referral_code?: string | null
          referred_by?: string | null
          role?: string | null
          rooms_completed?: number
          selected_avatar_decorations?: string[]
          selected_nameplate?: string
          total_questions?: number | null
          total_sessions?: number | null
          total_xp?: number | null
          updated_at?: string | null
          username: string
        }
        Update: {
          avatar_url?: string | null
          city?: string | null
          coin_balance?: number
          correct_answers?: number | null
          created_at?: string | null
          current_streak?: number | null
          deleted_at?: string | null
          display_name?: string | null
          exam_type?: string | null
          grade?: number | null
          id?: string
          is_discoverable?: boolean
          is_premium?: boolean | null
          last_played_at?: string | null
          leaderboard_opt_in?: boolean
          level?: number | null
          level_name?: string | null
          longest_streak?: number | null
          multiplayer_firsts?: number
          multiplayer_wins?: number
          notifications?: boolean | null
          onboarding_completed?: boolean | null
          owned_avatar_decorations?: string[]
          owned_backgrounds?: string[]
          owned_cosmetic_badges?: string[]
          owned_frames?: string[]
          owned_nameplates?: string[]
          preferred_theme?: string | null
          premium_until?: string | null
          profile_visibility?: string
          referral_code?: string | null
          referred_by?: string | null
          role?: string | null
          rooms_completed?: number
          selected_avatar_decorations?: string[]
          selected_nameplate?: string
          total_questions?: number | null
          total_sessions?: number | null
          total_xp?: number | null
          updated_at?: string | null
          username?: string
        }
        Relationships: [
          {
            foreignKeyName: "profiles_referred_by_fkey"
            columns: ["referred_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      purchase_ledger: {
        Row: {
          category: string
          cost: number | null
          id: string
          item_id: string
          purchased_at: string | null
          recorded_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          category: string
          cost?: number | null
          id?: string
          item_id: string
          purchased_at?: string | null
          recorded_at?: string
          user_id: string
        }
        Update: {
          category?: string
          cost?: number | null
          id?: string
          item_id?: string
          purchased_at?: string | null
          recorded_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "purchase_ledger_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      push_subscriptions: {
        Row: {
          auth: string
          created_at: string | null
          endpoint: string
          id: string
          p256dh: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          auth: string
          created_at?: string | null
          endpoint: string
          id?: string
          p256dh: string
          user_id: string
        }
        Update: {
          auth?: string
          created_at?: string | null
          endpoint?: string
          id?: string
          p256dh?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "push_subscriptions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      question_answer_reveals: {
        Row: {
          attempt_id: string
          question_id: string
          revealed_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          attempt_id: string
          question_id: string
          revealed_at?: string
          user_id: string
        }
        Update: {
          attempt_id?: string
          question_id?: string
          revealed_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "question_answer_reveals_attempt_id_fkey"
            columns: ["attempt_id"]
            isOneToOne: false
            referencedRelation: "verified_attempts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "question_answer_reveals_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      question_appeal_events: {
        Row: {
          actor_id: string | null
          appeal_id: string
          created_at: string
          event_type: string
          id: string
          internal_note: string | null
          public_message: string | null
        }
        ComputedFields: never
        Insert: {
          actor_id?: string | null
          appeal_id: string
          created_at?: string
          event_type: string
          id?: string
          internal_note?: string | null
          public_message?: string | null
        }
        Update: {
          actor_id?: string | null
          appeal_id?: string
          created_at?: string
          event_type?: string
          id?: string
          internal_note?: string | null
          public_message?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "question_appeal_events_actor_id_fkey"
            columns: ["actor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "question_appeal_events_appeal_id_fkey"
            columns: ["appeal_id"]
            isOneToOne: false
            referencedRelation: "question_appeals"
            referencedColumns: ["id"]
          },
        ]
      }
      question_appeals: {
        Row: {
          ack_due_at: string
          acknowledged_at: string | null
          attempt_id: string | null
          description: string
          evidence_kind: string
          id: string
          legacy_error_report_id: string | null
          question_id: string
          reason_code: string
          resolve_due_at: string
          resolved_at: string | null
          revision_id: string | null
          session_answer_id: string | null
          sla_breached_at: string | null
          status: string
          submitted_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          ack_due_at?: string
          acknowledged_at?: string | null
          attempt_id?: string | null
          description: string
          evidence_kind: string
          id?: string
          legacy_error_report_id?: string | null
          question_id: string
          reason_code: string
          resolve_due_at?: string
          resolved_at?: string | null
          revision_id?: string | null
          session_answer_id?: string | null
          sla_breached_at?: string | null
          status?: string
          submitted_at?: string
          user_id: string
        }
        Update: {
          ack_due_at?: string
          acknowledged_at?: string | null
          attempt_id?: string | null
          description?: string
          evidence_kind?: string
          id?: string
          legacy_error_report_id?: string | null
          question_id?: string
          reason_code?: string
          resolve_due_at?: string
          resolved_at?: string | null
          revision_id?: string | null
          session_answer_id?: string | null
          sla_breached_at?: string | null
          status?: string
          submitted_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "question_appeals_attempt_id_fkey"
            columns: ["attempt_id"]
            isOneToOne: false
            referencedRelation: "verified_attempts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "question_appeals_legacy_error_report_id_fkey"
            columns: ["legacy_error_report_id"]
            isOneToOne: true
            referencedRelation: "error_reports"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "question_appeals_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "questions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "question_appeals_revision_id_fkey"
            columns: ["revision_id"]
            isOneToOne: false
            referencedRelation: "question_content_revisions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "question_appeals_session_answer_id_fkey"
            columns: ["session_answer_id"]
            isOneToOne: false
            referencedRelation: "session_answers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "question_appeals_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      question_content_revisions: {
        Row: {
          base_revision_id: string | null
          category: string
          change_kind: string
          change_summary: string
          content: NonNullable<Json>
          content_sha256: string
          difficulty: number
          exam_ref: string | null
          game: string
          id: string
          is_boss: boolean
          level_tag: string | null
          outcomes_prepared_by: string | null
          prepared_at: string
          prepared_by: string | null
          published_at: string | null
          question_id: string
          revision_no: number
          status: string
          subcategory: string | null
          topic: string | null
        }
        ComputedFields: never
        Insert: {
          base_revision_id?: string | null
          category: string
          change_kind: string
          change_summary: string
          content: NonNullable<Json>
          content_sha256: string
          difficulty: number
          exam_ref?: string | null
          game: string
          id?: string
          is_boss?: boolean
          level_tag?: string | null
          outcomes_prepared_by?: string | null
          prepared_at?: string
          prepared_by?: string | null
          published_at?: string | null
          question_id: string
          revision_no: number
          status?: string
          subcategory?: string | null
          topic?: string | null
        }
        Update: {
          base_revision_id?: string | null
          category?: string
          change_kind?: string
          change_summary?: string
          content?: NonNullable<Json>
          content_sha256?: string
          difficulty?: number
          exam_ref?: string | null
          game?: string
          id?: string
          is_boss?: boolean
          level_tag?: string | null
          outcomes_prepared_by?: string | null
          prepared_at?: string
          prepared_by?: string | null
          published_at?: string | null
          question_id?: string
          revision_no?: number
          status?: string
          subcategory?: string | null
          topic?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "question_content_revisions_base_revision_id_fkey"
            columns: ["base_revision_id"]
            isOneToOne: false
            referencedRelation: "question_content_revisions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "question_content_revisions_outcomes_prepared_by_fkey"
            columns: ["outcomes_prepared_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "question_content_revisions_prepared_by_fkey"
            columns: ["prepared_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "question_content_revisions_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "questions"
            referencedColumns: ["id"]
          },
        ]
      }
      question_difficulty_reclassifications: {
        Row: {
          base_revision_id: string
          created_at: string
          grading_sha256: string
          new_difficulty: number
          old_difficulty: number
          published_by: string
          question_id: string
          rationale: string
          revision_id: string
          rubric_version: string
        }
        ComputedFields: never
        Insert: {
          base_revision_id: string
          created_at?: string
          grading_sha256: string
          new_difficulty: number
          old_difficulty: number
          published_by: string
          question_id: string
          rationale: string
          revision_id: string
          rubric_version: string
        }
        Update: {
          base_revision_id?: string
          created_at?: string
          grading_sha256?: string
          new_difficulty?: number
          old_difficulty?: number
          published_by?: string
          question_id?: string
          rationale?: string
          revision_id?: string
          rubric_version?: string
        }
        Relationships: [
          {
            foreignKeyName: "question_difficulty_reclassifications_base_revision_id_fkey"
            columns: ["base_revision_id"]
            isOneToOne: false
            referencedRelation: "question_content_revisions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "question_difficulty_reclassifications_published_by_fkey"
            columns: ["published_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "question_difficulty_reclassifications_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "questions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "question_difficulty_reclassifications_revision_id_fkey"
            columns: ["revision_id"]
            isOneToOne: true
            referencedRelation: "question_content_revisions"
            referencedColumns: ["id"]
          },
        ]
      }
      question_error_incidents: {
        Row: {
          changed_count: number
          closed_at: string | null
          corrected_revision_id: string
          created_at: string
          created_by: string
          eligible_count: number
          erroneous_revision_id: string
          error_type: string
          id: string
          manual_required_count: number
          question_id: string
          status: string
        }
        ComputedFields: never
        Insert: {
          changed_count?: number
          closed_at?: string | null
          corrected_revision_id: string
          created_at?: string
          created_by: string
          eligible_count?: number
          erroneous_revision_id: string
          error_type: string
          id?: string
          manual_required_count?: number
          question_id: string
          status?: string
        }
        Update: {
          changed_count?: number
          closed_at?: string | null
          corrected_revision_id?: string
          created_at?: string
          created_by?: string
          eligible_count?: number
          erroneous_revision_id?: string
          error_type?: string
          id?: string
          manual_required_count?: number
          question_id?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "question_error_incidents_corrected_revision_id_fkey"
            columns: ["corrected_revision_id"]
            isOneToOne: false
            referencedRelation: "question_content_revisions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "question_error_incidents_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "question_error_incidents_erroneous_revision_id_fkey"
            columns: ["erroneous_revision_id"]
            isOneToOne: false
            referencedRelation: "question_content_revisions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "question_error_incidents_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "questions"
            referencedColumns: ["id"]
          },
        ]
      }
      question_governance_events: {
        Row: {
          actor_id: string | null
          created_at: string
          event_type: string
          id: string
          private_note: string | null
          public_reason: string | null
          question_id: string
          revision_id: string | null
        }
        ComputedFields: never
        Insert: {
          actor_id?: string | null
          created_at?: string
          event_type: string
          id?: string
          private_note?: string | null
          public_reason?: string | null
          question_id: string
          revision_id?: string | null
        }
        Update: {
          actor_id?: string | null
          created_at?: string
          event_type?: string
          id?: string
          private_note?: string | null
          public_reason?: string | null
          question_id?: string
          revision_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "question_governance_events_actor_id_fkey"
            columns: ["actor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "question_governance_events_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "questions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "question_governance_events_revision_id_fkey"
            columns: ["revision_id"]
            isOneToOne: false
            referencedRelation: "question_content_revisions"
            referencedColumns: ["id"]
          },
        ]
      }
      question_likes: {
        Row: {
          created_at: string | null
          id: string
          question_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          question_id: string
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          question_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "question_likes_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "questions"
            referencedColumns: ["id"]
          },
        ]
      }
      question_minor_text_corrections: {
        Row: {
          base_policy_verdict: string
          base_revision_id: string
          changes: NonNullable<Json>
          created_at: string
          published_by: string
          question_id: string
          revision_id: string
          rule_version: string
        }
        ComputedFields: never
        Insert: {
          base_policy_verdict: string
          base_revision_id: string
          changes: NonNullable<Json>
          created_at?: string
          published_by: string
          question_id: string
          revision_id: string
          rule_version: string
        }
        Update: {
          base_policy_verdict?: string
          base_revision_id?: string
          changes?: NonNullable<Json>
          created_at?: string
          published_by?: string
          question_id?: string
          revision_id?: string
          rule_version?: string
        }
        Relationships: [
          {
            foreignKeyName: "question_minor_text_corrections_base_revision_id_fkey"
            columns: ["base_revision_id"]
            isOneToOne: false
            referencedRelation: "question_content_revisions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "question_minor_text_corrections_published_by_fkey"
            columns: ["published_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "question_minor_text_corrections_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "questions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "question_minor_text_corrections_revision_id_fkey"
            columns: ["revision_id"]
            isOneToOne: true
            referencedRelation: "question_content_revisions"
            referencedColumns: ["id"]
          },
        ]
      }
      question_option_statistics: {
        Row: {
          discrimination: number | null
          eligibility_policy: string
          is_correct_option: boolean
          materialized_at: string
          option_index: number
          revision_id: string
          selected_n: number
          selected_rate: number | null
          window_end: string
          window_start: string
        }
        ComputedFields: never
        Insert: {
          discrimination?: number | null
          eligibility_policy: string
          is_correct_option: boolean
          materialized_at?: string
          option_index: number
          revision_id: string
          selected_n: number
          selected_rate?: number | null
          window_end: string
          window_start: string
        }
        Update: {
          discrimination?: number | null
          eligibility_policy?: string
          is_correct_option?: boolean
          materialized_at?: string
          option_index?: number
          revision_id?: string
          selected_n?: number
          selected_rate?: number | null
          window_end?: string
          window_start?: string
        }
        Relationships: [
          {
            foreignKeyName: "question_option_statistics_revision_id_fkey"
            columns: ["revision_id"]
            isOneToOne: false
            referencedRelation: "question_content_revisions"
            referencedColumns: ["id"]
          },
        ]
      }
      question_outcome_mapping_candidate_events: {
        Row: {
          actor_id: string
          candidate_id: string
          created_at: string
          details: NonNullable<Json>
          event_type: string
          id: string
          question_id: string
          request_id: string
        }
        ComputedFields: never
        Insert: {
          actor_id: string
          candidate_id: string
          created_at?: string
          details?: NonNullable<Json>
          event_type: string
          id?: string
          question_id: string
          request_id: string
        }
        Update: {
          actor_id?: string
          candidate_id?: string
          created_at?: string
          details?: NonNullable<Json>
          event_type?: string
          id?: string
          question_id?: string
          request_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "question_outcome_mapping_candidate_events_actor_id_fkey"
            columns: ["actor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "question_outcome_mapping_candidate_events_candidate_id_fkey"
            columns: ["candidate_id"]
            isOneToOne: false
            referencedRelation: "question_outcome_mapping_candidates"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "question_outcome_mapping_candidate_events_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "questions"
            referencedColumns: ["id"]
          },
        ]
      }
      question_outcome_mapping_candidates: {
        Row: {
          base_revision_id: string
          candidate_count: number
          candidate_kind: string
          candidate_set_sha256: string
          content_sha256: string
          evidence_sha256: string
          generated_at: string
          generated_by: string
          id: string
          proposed_outcome_id: string | null
          question_id: string
          resolution_rationale: string | null
          resolution_revision_id: string | null
          resolved_at: string | null
          resolved_by: string | null
          scope_category: string
          scope_exam_ref: string | null
          scope_game: string
          status: string
          strategy_version: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          base_revision_id: string
          candidate_count: number
          candidate_kind: string
          candidate_set_sha256: string
          content_sha256: string
          evidence_sha256: string
          generated_at?: string
          generated_by: string
          id?: string
          proposed_outcome_id?: string | null
          question_id: string
          resolution_rationale?: string | null
          resolution_revision_id?: string | null
          resolved_at?: string | null
          resolved_by?: string | null
          scope_category: string
          scope_exam_ref?: string | null
          scope_game: string
          status?: string
          strategy_version: string
          updated_at?: string
        }
        Update: {
          base_revision_id?: string
          candidate_count?: number
          candidate_kind?: string
          candidate_set_sha256?: string
          content_sha256?: string
          evidence_sha256?: string
          generated_at?: string
          generated_by?: string
          id?: string
          proposed_outcome_id?: string | null
          question_id?: string
          resolution_rationale?: string | null
          resolution_revision_id?: string | null
          resolved_at?: string | null
          resolved_by?: string | null
          scope_category?: string
          scope_exam_ref?: string | null
          scope_game?: string
          status?: string
          strategy_version?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "question_outcome_mapping_candidates_base_revision_id_fkey"
            columns: ["base_revision_id"]
            isOneToOne: false
            referencedRelation: "question_content_revisions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "question_outcome_mapping_candidates_generated_by_fkey"
            columns: ["generated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "question_outcome_mapping_candidates_proposed_outcome_id_fkey"
            columns: ["proposed_outcome_id"]
            isOneToOne: false
            referencedRelation: "curriculum_outcomes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "question_outcome_mapping_candidates_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "questions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "question_outcome_mapping_candidates_resolution_revision_id_fkey"
            columns: ["resolution_revision_id"]
            isOneToOne: false
            referencedRelation: "question_content_revisions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "question_outcome_mapping_candidates_resolved_by_fkey"
            columns: ["resolved_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      question_outcomes: {
        Row: {
          created_at: string
          is_primary: boolean
          mapping_source: string
          outcome_id: string
          question_id: string
          weight: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          is_primary?: boolean
          mapping_source?: string
          outcome_id: string
          question_id: string
          weight?: number
        }
        Update: {
          created_at?: string
          is_primary?: boolean
          mapping_source?: string
          outcome_id?: string
          question_id?: string
          weight?: number
        }
        Relationships: [
          {
            foreignKeyName: "question_outcomes_outcome_id_fkey"
            columns: ["outcome_id"]
            isOneToOne: false
            referencedRelation: "curriculum_outcomes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "question_outcomes_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "questions"
            referencedColumns: ["id"]
          },
        ]
      }
      question_quality_case_proofs: {
        Row: {
          case_id: string
          created_at: string
          created_by: string
          direction: string
          evidence: NonNullable<Json>
          id: string
          inputs_sha256: string
          proof_kind: string
        }
        ComputedFields: never
        Insert: {
          case_id: string
          created_at?: string
          created_by: string
          direction: string
          evidence: NonNullable<Json>
          id?: string
          inputs_sha256: string
          proof_kind: string
        }
        Update: {
          case_id?: string
          created_at?: string
          created_by?: string
          direction?: string
          evidence?: NonNullable<Json>
          id?: string
          inputs_sha256?: string
          proof_kind?: string
        }
        Relationships: [
          {
            foreignKeyName: "question_quality_case_proofs_case_id_fkey"
            columns: ["case_id"]
            isOneToOne: false
            referencedRelation: "question_quality_cases"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "question_quality_case_proofs_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      question_quality_cases: {
        Row: {
          content_sha256: string
          id: string
          independent_cluster_count: number
          independent_user_count: number
          leading_correction_fingerprint: string | null
          leading_reason_code: string | null
          opened_at: string
          posterior_defect_probability: number | null
          question_id: string
          resolved_at: string | null
          revision_id: string
          state: string
          trusted_agreement_count: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          content_sha256: string
          id?: string
          independent_cluster_count?: number
          independent_user_count?: number
          leading_correction_fingerprint?: string | null
          leading_reason_code?: string | null
          opened_at?: string
          posterior_defect_probability?: number | null
          question_id: string
          resolved_at?: string | null
          revision_id: string
          state?: string
          trusted_agreement_count?: number
          updated_at?: string
        }
        Update: {
          content_sha256?: string
          id?: string
          independent_cluster_count?: number
          independent_user_count?: number
          leading_correction_fingerprint?: string | null
          leading_reason_code?: string | null
          opened_at?: string
          posterior_defect_probability?: number | null
          question_id?: string
          resolved_at?: string | null
          revision_id?: string
          state?: string
          trusted_agreement_count?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "question_quality_cases_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "questions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "question_quality_cases_revision_id_fkey"
            columns: ["revision_id"]
            isOneToOne: true
            referencedRelation: "question_content_revisions"
            referencedColumns: ["id"]
          },
        ]
      }
      question_quality_claims: {
        Row: {
          case_id: string | null
          confidence: number
          correction_fingerprint: string | null
          correction_text: string | null
          created_at: string
          explanation: string
          id: string
          independence_key: string
          mission_id: string
          proposed_answer_index: number | null
          reason_code: string | null
          revision_id: string
          solved_answer_index: number | null
          user_id: string
          verdict: string
        }
        ComputedFields: never
        Insert: {
          case_id?: string | null
          confidence: number
          correction_fingerprint?: string | null
          correction_text?: string | null
          created_at?: string
          explanation: string
          id?: string
          independence_key: string
          mission_id: string
          proposed_answer_index?: number | null
          reason_code?: string | null
          revision_id: string
          solved_answer_index?: number | null
          user_id: string
          verdict: string
        }
        Update: {
          case_id?: string | null
          confidence?: number
          correction_fingerprint?: string | null
          correction_text?: string | null
          created_at?: string
          explanation?: string
          id?: string
          independence_key?: string
          mission_id?: string
          proposed_answer_index?: number | null
          reason_code?: string | null
          revision_id?: string
          solved_answer_index?: number | null
          user_id?: string
          verdict?: string
        }
        Relationships: [
          {
            foreignKeyName: "question_quality_claims_case_id_fkey"
            columns: ["case_id"]
            isOneToOne: false
            referencedRelation: "question_quality_cases"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "question_quality_claims_mission_id_fkey"
            columns: ["mission_id"]
            isOneToOne: true
            referencedRelation: "question_quality_missions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "question_quality_claims_mission_id_user_id_revision_id_ind_fkey"
            columns: [
              "mission_id",
              "user_id",
              "revision_id",
              "independence_key",
            ]
            isOneToOne: false
            referencedRelation: "question_quality_missions"
            referencedColumns: [
              "id",
              "user_id",
              "revision_id",
              "independence_key",
            ]
          },
          {
            foreignKeyName: "question_quality_claims_revision_id_fkey"
            columns: ["revision_id"]
            isOneToOne: false
            referencedRelation: "question_content_revisions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "question_quality_claims_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      question_quality_consensus_decisions: {
        Row: {
          actor_id: string
          case_id: string
          created_at: string
          decision: string
          external_proof_kind: string
          id: string
          independent_cluster_count: number
          independent_user_count: number
          inputs_sha256: string
          leading_correction_fingerprint: string | null
          leading_reason_code: string | null
          policy_version: string
          posterior_defect_probability: number
          rationale: string
          trusted_agreement_count: number
        }
        ComputedFields: never
        Insert: {
          actor_id: string
          case_id: string
          created_at?: string
          decision: string
          external_proof_kind?: string
          id?: string
          independent_cluster_count: number
          independent_user_count: number
          inputs_sha256: string
          leading_correction_fingerprint?: string | null
          leading_reason_code?: string | null
          policy_version: string
          posterior_defect_probability: number
          rationale: string
          trusted_agreement_count: number
        }
        Update: {
          actor_id?: string
          case_id?: string
          created_at?: string
          decision?: string
          external_proof_kind?: string
          id?: string
          independent_cluster_count?: number
          independent_user_count?: number
          inputs_sha256?: string
          leading_correction_fingerprint?: string | null
          leading_reason_code?: string | null
          policy_version?: string
          posterior_defect_probability?: number
          rationale?: string
          trusted_agreement_count?: number
        }
        Relationships: [
          {
            foreignKeyName: "question_quality_consensus_decisions_actor_id_fkey"
            columns: ["actor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "question_quality_consensus_decisions_case_id_fkey"
            columns: ["case_id"]
            isOneToOne: false
            referencedRelation: "question_quality_cases"
            referencedColumns: ["id"]
          },
        ]
      }
      question_quality_consensus_queue: {
        Row: {
          attempts: number
          case_id: string
          claimed_at: string | null
          claimed_by: string | null
          dirty_at: string
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          case_id: string
          claimed_at?: string | null
          claimed_by?: string | null
          dirty_at?: string
        }
        Update: {
          attempts?: number
          case_id?: string
          claimed_at?: string | null
          claimed_by?: string | null
          dirty_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "question_quality_consensus_queue_case_id_fkey"
            columns: ["case_id"]
            isOneToOne: true
            referencedRelation: "question_quality_cases"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "question_quality_consensus_queue_claimed_by_fkey"
            columns: ["claimed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      question_quality_controls: {
        Row: {
          active: boolean
          content_sha256: string
          created_at: string
          created_by: string
          expected_answer_index: number
          expected_correction_fingerprint: string | null
          expected_reason_code: string | null
          expected_verdict: string
          id: string
          proof_evidence: NonNullable<Json>
          proof_kind: string
          question_id: string
          revision_id: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          content_sha256: string
          created_at?: string
          created_by: string
          expected_answer_index: number
          expected_correction_fingerprint?: string | null
          expected_reason_code?: string | null
          expected_verdict: string
          id?: string
          proof_evidence?: NonNullable<Json>
          proof_kind: string
          question_id: string
          revision_id: string
        }
        Update: {
          active?: boolean
          content_sha256?: string
          created_at?: string
          created_by?: string
          expected_answer_index?: number
          expected_correction_fingerprint?: string | null
          expected_reason_code?: string | null
          expected_verdict?: string
          id?: string
          proof_evidence?: NonNullable<Json>
          proof_kind?: string
          question_id?: string
          revision_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "question_quality_controls_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "question_quality_controls_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "questions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "question_quality_controls_revision_id_fkey"
            columns: ["revision_id"]
            isOneToOne: true
            referencedRelation: "question_content_revisions"
            referencedColumns: ["id"]
          },
        ]
      }
      question_quality_missions: {
        Row: {
          appeal_id: string | null
          assigned_at: string
          case_id: string | null
          content_sha256: string
          control_id: string | null
          expires_at: string
          id: string
          independence_key: string
          locked_answer_index: number | null
          locked_at: string | null
          question_id: string
          revision_id: string
          source: string
          status: string
          submitted_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          appeal_id?: string | null
          assigned_at?: string
          case_id?: string | null
          content_sha256: string
          control_id?: string | null
          expires_at?: string
          id?: string
          independence_key: string
          locked_answer_index?: number | null
          locked_at?: string | null
          question_id: string
          revision_id: string
          source: string
          status?: string
          submitted_at?: string | null
          user_id: string
        }
        Update: {
          appeal_id?: string | null
          assigned_at?: string
          case_id?: string | null
          content_sha256?: string
          control_id?: string | null
          expires_at?: string
          id?: string
          independence_key?: string
          locked_answer_index?: number | null
          locked_at?: string | null
          question_id?: string
          revision_id?: string
          source?: string
          status?: string
          submitted_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "question_quality_missions_appeal_id_fkey"
            columns: ["appeal_id"]
            isOneToOne: true
            referencedRelation: "question_appeals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "question_quality_missions_case_id_fkey"
            columns: ["case_id"]
            isOneToOne: false
            referencedRelation: "question_quality_cases"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "question_quality_missions_case_id_question_id_revision_id__fkey"
            columns: ["case_id", "question_id", "revision_id", "content_sha256"]
            isOneToOne: false
            referencedRelation: "question_quality_cases"
            referencedColumns: [
              "id",
              "question_id",
              "revision_id",
              "content_sha256",
            ]
          },
          {
            foreignKeyName: "question_quality_missions_control_id_fkey"
            columns: ["control_id"]
            isOneToOne: false
            referencedRelation: "question_quality_controls"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "question_quality_missions_control_id_question_id_revision__fkey"
            columns: [
              "control_id",
              "question_id",
              "revision_id",
              "content_sha256",
            ]
            isOneToOne: false
            referencedRelation: "question_quality_controls"
            referencedColumns: [
              "id",
              "question_id",
              "revision_id",
              "content_sha256",
            ]
          },
          {
            foreignKeyName: "question_quality_missions_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "questions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "question_quality_missions_revision_id_fkey"
            columns: ["revision_id"]
            isOneToOne: false
            referencedRelation: "question_content_revisions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "question_quality_missions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      question_quality_verifications: {
        Row: {
          attempts: number
          case_id: string
          completed_at: string | null
          direction: string | null
          evidence: NonNullable<Json>
          finding_codes: NonNullable<Json>
          id: string
          input_sha256: string | null
          last_error: string | null
          model_id: string | null
          predicted_answer_index: number | null
          prompt_version: string | null
          provider_id: string | null
          role: string
          sources: NonNullable<Json>
          started_at: string | null
          status: string
          strength: number | null
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          case_id: string
          completed_at?: string | null
          direction?: string | null
          evidence?: NonNullable<Json>
          finding_codes?: NonNullable<Json>
          id?: string
          input_sha256?: string | null
          last_error?: string | null
          model_id?: string | null
          predicted_answer_index?: number | null
          prompt_version?: string | null
          provider_id?: string | null
          role: string
          sources?: NonNullable<Json>
          started_at?: string | null
          status?: string
          strength?: number | null
        }
        Update: {
          attempts?: number
          case_id?: string
          completed_at?: string | null
          direction?: string | null
          evidence?: NonNullable<Json>
          finding_codes?: NonNullable<Json>
          id?: string
          input_sha256?: string | null
          last_error?: string | null
          model_id?: string | null
          predicted_answer_index?: number | null
          prompt_version?: string | null
          provider_id?: string | null
          role?: string
          sources?: NonNullable<Json>
          started_at?: string | null
          status?: string
          strength?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "question_quality_verifications_case_id_fkey"
            columns: ["case_id"]
            isOneToOne: false
            referencedRelation: "question_quality_cases"
            referencedColumns: ["id"]
          },
        ]
      }
      question_quality_worker_profiles: {
        Row: {
          clean_controls: number
          clean_controls_correct: number
          correction_checks: number
          correction_checks_correct: number
          domain: string
          flawed_controls: number
          flawed_controls_correct: number
          last_resolved_at: string | null
          resolved_total: number
          trust_state: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          clean_controls?: number
          clean_controls_correct?: number
          correction_checks?: number
          correction_checks_correct?: number
          domain: string
          flawed_controls?: number
          flawed_controls_correct?: number
          last_resolved_at?: string | null
          resolved_total?: number
          trust_state?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          clean_controls?: number
          clean_controls_correct?: number
          correction_checks?: number
          correction_checks_correct?: number
          domain?: string
          flawed_controls?: number
          flawed_controls_correct?: number
          last_resolved_at?: string | null
          resolved_total?: number
          trust_state?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "question_quality_worker_profiles_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      question_result_corrections: {
        Row: {
          applied_at: string
          corrected_revision_id: string
          id: string
          incident_id: string
          new_is_correct: boolean
          old_is_correct: boolean
          presented_revision_id: string
          score_delta: number
          session_answer_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          applied_at?: string
          corrected_revision_id: string
          id?: string
          incident_id: string
          new_is_correct: boolean
          old_is_correct: boolean
          presented_revision_id: string
          score_delta: number
          session_answer_id: string
          user_id: string
        }
        Update: {
          applied_at?: string
          corrected_revision_id?: string
          id?: string
          incident_id?: string
          new_is_correct?: boolean
          old_is_correct?: boolean
          presented_revision_id?: string
          score_delta?: number
          session_answer_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "question_result_corrections_corrected_revision_id_fkey"
            columns: ["corrected_revision_id"]
            isOneToOne: false
            referencedRelation: "question_content_revisions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "question_result_corrections_incident_id_fkey"
            columns: ["incident_id"]
            isOneToOne: false
            referencedRelation: "question_error_incidents"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "question_result_corrections_presented_revision_id_fkey"
            columns: ["presented_revision_id"]
            isOneToOne: false
            referencedRelation: "question_content_revisions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "question_result_corrections_session_answer_id_fkey"
            columns: ["session_answer_id"]
            isOneToOne: false
            referencedRelation: "session_answers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "question_result_corrections_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      question_revision_approvals: {
        Row: {
          decided_at: string
          decision: string
          rationale: string
          reviewer_id: string
          revision_id: string
          stage: number
        }
        ComputedFields: never
        Insert: {
          decided_at?: string
          decision: string
          rationale: string
          reviewer_id: string
          revision_id: string
          stage: number
        }
        Update: {
          decided_at?: string
          decision?: string
          rationale?: string
          reviewer_id?: string
          revision_id?: string
          stage?: number
        }
        Relationships: [
          {
            foreignKeyName: "question_revision_approvals_reviewer_id_fkey"
            columns: ["reviewer_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "question_revision_approvals_revision_id_fkey"
            columns: ["revision_id"]
            isOneToOne: false
            referencedRelation: "question_content_revisions"
            referencedColumns: ["id"]
          },
        ]
      }
      question_revision_authority_publishes: {
        Row: {
          actor_id: string
          content_sha256: string
          created_at: string
          rationale: string
          revision_id: string
        }
        ComputedFields: never
        Insert: {
          actor_id: string
          content_sha256: string
          created_at?: string
          rationale: string
          revision_id: string
        }
        Update: {
          actor_id?: string
          content_sha256?: string
          created_at?: string
          rationale?: string
          revision_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "question_revision_authority_publishes_actor_id_fkey"
            columns: ["actor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "question_revision_authority_publishes_revision_id_fkey"
            columns: ["revision_id"]
            isOneToOne: true
            referencedRelation: "question_content_revisions"
            referencedColumns: ["id"]
          },
        ]
      }
      question_revision_exam_role_candidates: {
        Row: {
          decided_at: string | null
          id: string
          policy_version: string
          prepared_at: string
          prepared_by: string
          proposed_role: string
          rationale: string
          revision_id: string
          status: string
        }
        ComputedFields: never
        Insert: {
          decided_at?: string | null
          id?: string
          policy_version: string
          prepared_at?: string
          prepared_by: string
          proposed_role: string
          rationale: string
          revision_id: string
          status?: string
        }
        Update: {
          decided_at?: string | null
          id?: string
          policy_version?: string
          prepared_at?: string
          prepared_by?: string
          proposed_role?: string
          rationale?: string
          revision_id?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "question_revision_exam_role_candidates_policy_version_fkey"
            columns: ["policy_version"]
            isOneToOne: false
            referencedRelation: "exam_candidate_policy_versions"
            referencedColumns: ["policy_version"]
          },
          {
            foreignKeyName: "question_revision_exam_role_candidates_prepared_by_fkey"
            columns: ["prepared_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "question_revision_exam_role_candidates_revision_id_fkey"
            columns: ["revision_id"]
            isOneToOne: false
            referencedRelation: "question_content_revisions"
            referencedColumns: ["id"]
          },
        ]
      }
      question_revision_exam_role_reviews: {
        Row: {
          candidate_id: string
          decided_at: string
          decision: string
          rationale: string
          request_id: string
          reviewer_id: string
          stage: number
        }
        ComputedFields: never
        Insert: {
          candidate_id: string
          decided_at?: string
          decision: string
          rationale: string
          request_id: string
          reviewer_id: string
          stage: number
        }
        Update: {
          candidate_id?: string
          decided_at?: string
          decision?: string
          rationale?: string
          request_id?: string
          reviewer_id?: string
          stage?: number
        }
        Relationships: [
          {
            foreignKeyName: "question_revision_exam_role_reviews_candidate_id_fkey"
            columns: ["candidate_id"]
            isOneToOne: false
            referencedRelation: "question_revision_exam_role_candidates"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "question_revision_exam_role_reviews_reviewer_id_fkey"
            columns: ["reviewer_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      question_revision_exam_roles: {
        Row: {
          acceptance_mode: string
          ai_preparation: Json | null
          approved_at: string
          candidate_id: string
          exam_role: string
          policy_version: string
          preparation_pool_id: string | null
          revision_id: string
          stage1_reviewer_id: string
          stage2_reviewer_id: string | null
        }
        ComputedFields: never
        Insert: {
          acceptance_mode?: string
          ai_preparation?: Json | null
          approved_at?: string
          candidate_id: string
          exam_role: string
          policy_version: string
          preparation_pool_id?: string | null
          revision_id: string
          stage1_reviewer_id: string
          stage2_reviewer_id?: string | null
        }
        Update: {
          acceptance_mode?: string
          ai_preparation?: Json | null
          approved_at?: string
          candidate_id?: string
          exam_role?: string
          policy_version?: string
          preparation_pool_id?: string | null
          revision_id?: string
          stage1_reviewer_id?: string
          stage2_reviewer_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "question_revision_exam_roles_candidate_id_policy_version_r_fkey"
            columns: [
              "candidate_id",
              "policy_version",
              "revision_id",
              "exam_role",
            ]
            isOneToOne: false
            referencedRelation: "question_revision_exam_role_candidates"
            referencedColumns: [
              "id",
              "policy_version",
              "revision_id",
              "proposed_role",
            ]
          },
          {
            foreignKeyName: "question_revision_exam_roles_policy_version_fkey"
            columns: ["policy_version"]
            isOneToOne: false
            referencedRelation: "exam_candidate_policy_versions"
            referencedColumns: ["policy_version"]
          },
          {
            foreignKeyName: "question_revision_exam_roles_preparation_pool_id_fkey"
            columns: ["preparation_pool_id"]
            isOneToOne: false
            referencedRelation: "tyt_social_reviewed_preparation_pools"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "question_revision_exam_roles_revision_id_fkey"
            columns: ["revision_id"]
            isOneToOne: false
            referencedRelation: "question_content_revisions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "question_revision_exam_roles_stage1_reviewer_id_fkey"
            columns: ["stage1_reviewer_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "question_revision_exam_roles_stage2_reviewer_id_fkey"
            columns: ["stage2_reviewer_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      question_revision_outcomes: {
        Row: {
          is_primary: boolean
          outcome_id: string
          revision_id: string
          weight: number
        }
        ComputedFields: never
        Insert: {
          is_primary?: boolean
          outcome_id: string
          revision_id: string
          weight: number
        }
        Update: {
          is_primary?: boolean
          outcome_id?: string
          revision_id?: string
          weight?: number
        }
        Relationships: [
          {
            foreignKeyName: "question_revision_outcomes_outcome_id_fkey"
            columns: ["outcome_id"]
            isOneToOne: false
            referencedRelation: "curriculum_outcomes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "question_revision_outcomes_revision_id_fkey"
            columns: ["revision_id"]
            isOneToOne: false
            referencedRelation: "question_content_revisions"
            referencedColumns: ["id"]
          },
        ]
      }
      question_revision_psychometrics: {
        Row: {
          correct_n: number
          discrimination: number | null
          eligibility_policy: string
          fast_response_rate: number | null
          materialization_hash: string
          materialized_at: string
          median_response_time_sec: number | null
          omitted_n: number
          p_correct: number | null
          revision_id: string
          sample_n: number
          wilson_high: number | null
          wilson_low: number | null
          window_end: string
          window_start: string
        }
        ComputedFields: never
        Insert: {
          correct_n: number
          discrimination?: number | null
          eligibility_policy?: string
          fast_response_rate?: number | null
          materialization_hash: string
          materialized_at?: string
          median_response_time_sec?: number | null
          omitted_n?: number
          p_correct?: number | null
          revision_id: string
          sample_n: number
          wilson_high?: number | null
          wilson_low?: number | null
          window_end: string
          window_start: string
        }
        Update: {
          correct_n?: number
          discrimination?: number | null
          eligibility_policy?: string
          fast_response_rate?: number | null
          materialization_hash?: string
          materialized_at?: string
          median_response_time_sec?: number | null
          omitted_n?: number
          p_correct?: number | null
          revision_id?: string
          sample_n?: number
          wilson_high?: number | null
          wilson_low?: number | null
          window_end?: string
          window_start?: string
        }
        Relationships: [
          {
            foreignKeyName: "question_revision_psychometrics_revision_id_fkey"
            columns: ["revision_id"]
            isOneToOne: false
            referencedRelation: "question_content_revisions"
            referencedColumns: ["id"]
          },
        ]
      }
      question_revision_retirement_reviews: {
        Row: {
          acceptance_mode: string
          ai_preparation: NonNullable<Json>
          content_sha256: string
          evidence: NonNullable<Json>
          evidence_fingerprint: string
          evidence_sha256: string
          reviewed_at: string
          reviewer_id: string
          revision_id: string
        }
        ComputedFields: never
        Insert: {
          acceptance_mode?: string
          ai_preparation: NonNullable<Json>
          content_sha256: string
          evidence: NonNullable<Json>
          evidence_fingerprint: string
          evidence_sha256: string
          reviewed_at: string
          reviewer_id: string
          revision_id: string
        }
        Update: {
          acceptance_mode?: string
          ai_preparation?: NonNullable<Json>
          content_sha256?: string
          evidence?: NonNullable<Json>
          evidence_fingerprint?: string
          evidence_sha256?: string
          reviewed_at?: string
          reviewer_id?: string
          revision_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "question_revision_retirement_reviews_reviewer_id_fkey"
            columns: ["reviewer_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "question_revision_retirement_reviews_revision_id_fkey"
            columns: ["revision_id"]
            isOneToOne: true
            referencedRelation: "question_content_revisions"
            referencedColumns: ["id"]
          },
        ]
      }
      question_revision_source_exceptions: {
        Row: {
          content_sha256: string
          declaration: NonNullable<Json>
          evidence_fingerprint: string
          report_sha256: string
          request_id: string
          reviewed_at: string
          reviewer_id: string
          revision_id: string
        }
        ComputedFields: never
        Insert: {
          content_sha256: string
          declaration: NonNullable<Json>
          evidence_fingerprint: string
          report_sha256: string
          request_id: string
          reviewed_at?: string
          reviewer_id: string
          revision_id: string
        }
        Update: {
          content_sha256?: string
          declaration?: NonNullable<Json>
          evidence_fingerprint?: string
          report_sha256?: string
          request_id?: string
          reviewed_at?: string
          reviewer_id?: string
          revision_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "question_revision_source_exceptions_reviewer_id_fkey"
            columns: ["reviewer_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "question_revision_source_exceptions_revision_id_fkey"
            columns: ["revision_id"]
            isOneToOne: true
            referencedRelation: "question_content_revisions"
            referencedColumns: ["id"]
          },
        ]
      }
      question_revision_source_reviews: {
        Row: {
          acceptance_mode: string
          ai_preparation: Json | null
          content_sha256: string
          created_at: string
          evidence_fingerprint: string
          id: string
          policy_version: string
          report: NonNullable<Json>
          report_sha256: string
          reviewed_at: string
          reviewer_id: string
          revision_id: string
        }
        ComputedFields: never
        Insert: {
          acceptance_mode?: string
          ai_preparation?: Json | null
          content_sha256: string
          created_at?: string
          evidence_fingerprint: string
          id?: string
          policy_version?: string
          report: NonNullable<Json>
          report_sha256: string
          reviewed_at: string
          reviewer_id: string
          revision_id: string
        }
        Update: {
          acceptance_mode?: string
          ai_preparation?: Json | null
          content_sha256?: string
          created_at?: string
          evidence_fingerprint?: string
          id?: string
          policy_version?: string
          report?: NonNullable<Json>
          report_sha256?: string
          reviewed_at?: string
          reviewer_id?: string
          revision_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "question_revision_source_reviews_reviewer_id_fkey"
            columns: ["reviewer_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "question_revision_source_reviews_revision_id_fkey"
            columns: ["revision_id"]
            isOneToOne: false
            referencedRelation: "question_content_revisions"
            referencedColumns: ["id"]
          },
        ]
      }
      question_revision_sources: {
        Row: {
          attribution: string | null
          created_at: string
          license_code: string
          license_url: string | null
          provenance_ref: string | null
          revision_id: string
          source_kind: string
          source_title: string
          source_url: string | null
        }
        ComputedFields: never
        Insert: {
          attribution?: string | null
          created_at?: string
          license_code: string
          license_url?: string | null
          provenance_ref?: string | null
          revision_id: string
          source_kind: string
          source_title: string
          source_url?: string | null
        }
        Update: {
          attribution?: string | null
          created_at?: string
          license_code?: string
          license_url?: string | null
          provenance_ref?: string | null
          revision_id?: string
          source_kind?: string
          source_title?: string
          source_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "question_revision_sources_revision_id_fkey"
            columns: ["revision_id"]
            isOneToOne: true
            referencedRelation: "question_content_revisions"
            referencedColumns: ["id"]
          },
        ]
      }
      question_submissions: {
        Row: {
          category: string
          content: NonNullable<Json>
          created_at: string
          difficulty: number
          game: string
          id: string
          question_id: string | null
          review_note: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          category: string
          content: NonNullable<Json>
          created_at?: string
          difficulty: number
          game: string
          id?: string
          question_id?: string | null
          review_note?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          user_id: string
        }
        Update: {
          category?: string
          content?: NonNullable<Json>
          created_at?: string
          difficulty?: number
          game?: string
          id?: string
          question_id?: string | null
          review_note?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "question_submissions_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "questions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "question_submissions_reviewed_by_fkey"
            columns: ["reviewed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "question_submissions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      question_turkish_restoration_stems: {
        Row: {
          ascii_stem: string
          turkish_stem: string
        }
        ComputedFields: never
        Insert: {
          ascii_stem: string
          turkish_stem: string
        }
        Update: {
          ascii_stem?: string
          turkish_stem?: string
        }
        Relationships: []
      }
      question_turkish_restorations: {
        Row: {
          base_revision_id: string
          created_at: string
          published_by: string
          question_id: string
          revision_id: string
          rule_version: string
          words: string[]
        }
        ComputedFields: never
        Insert: {
          base_revision_id: string
          created_at?: string
          published_by: string
          question_id: string
          revision_id: string
          rule_version: string
          words: string[]
        }
        Update: {
          base_revision_id?: string
          created_at?: string
          published_by?: string
          question_id?: string
          revision_id?: string
          rule_version?: string
          words?: string[]
        }
        Relationships: [
          {
            foreignKeyName: "question_turkish_restorations_base_revision_id_fkey"
            columns: ["base_revision_id"]
            isOneToOne: false
            referencedRelation: "question_content_revisions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "question_turkish_restorations_published_by_fkey"
            columns: ["published_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "question_turkish_restorations_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "questions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "question_turkish_restorations_revision_id_fkey"
            columns: ["revision_id"]
            isOneToOne: true
            referencedRelation: "question_content_revisions"
            referencedColumns: ["id"]
          },
        ]
      }
      question_validation_decisions: {
        Row: {
          blind_agreement_ratio: number | null
          blind_consensus_index: number | null
          content_sha256: string
          created_at: string
          decided_at: string
          findings: NonNullable<Json>
          id: string
          policy_version: string
          question_id: string
          rationale: string
          revision_id: string
          run_id: string
          verdict: string
        }
        ComputedFields: never
        Insert: {
          blind_agreement_ratio?: number | null
          blind_consensus_index?: number | null
          content_sha256: string
          created_at?: string
          decided_at: string
          findings: NonNullable<Json>
          id?: string
          policy_version: string
          question_id: string
          rationale: string
          revision_id: string
          run_id: string
          verdict: string
        }
        Update: {
          blind_agreement_ratio?: number | null
          blind_consensus_index?: number | null
          content_sha256?: string
          created_at?: string
          decided_at?: string
          findings?: NonNullable<Json>
          id?: string
          policy_version?: string
          question_id?: string
          rationale?: string
          revision_id?: string
          run_id?: string
          verdict?: string
        }
        Relationships: [
          {
            foreignKeyName: "question_validation_decisions_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "questions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "question_validation_decisions_revision_id_fkey"
            columns: ["revision_id"]
            isOneToOne: false
            referencedRelation: "question_content_revisions"
            referencedColumns: ["id"]
          },
        ]
      }
      question_validation_revision_policies: {
        Row: {
          audit_code_commit: string
          audit_execution: NonNullable<Json>
          audit_policy_version: string
          base_policy_version: string
          benchmark_ref: string
          benchmark_sha256: string
          code_commit: string
          content_sha256: string
          created_at: string
          evidence_ref: string
          evidence_sha256: string
          policy_version: string
          question_id: string
          revision_id: string
          revision_metadata_sha256: string | null
          run_id: string
          question_revision_validation_run_complete: boolean | null
        }
        ComputedFields: "question_revision_validation_run_complete"
        Insert: {
          audit_code_commit: string
          audit_execution: NonNullable<Json>
          audit_policy_version: string
          base_policy_version: string
          benchmark_ref: string
          benchmark_sha256: string
          code_commit: string
          content_sha256: string
          created_at?: string
          evidence_ref: string
          evidence_sha256: string
          policy_version: string
          question_id: string
          revision_id: string
          revision_metadata_sha256?: string | null
          run_id: string
        }
        Update: {
          audit_code_commit?: string
          audit_execution?: NonNullable<Json>
          audit_policy_version?: string
          base_policy_version?: string
          benchmark_ref?: string
          benchmark_sha256?: string
          code_commit?: string
          content_sha256?: string
          created_at?: string
          evidence_ref?: string
          evidence_sha256?: string
          policy_version?: string
          question_id?: string
          revision_id?: string
          revision_metadata_sha256?: string | null
          run_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "question_validation_revision_policies_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "questions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "question_validation_revision_policies_revision_id_fkey"
            columns: ["revision_id"]
            isOneToOne: true
            referencedRelation: "question_content_revisions"
            referencedColumns: ["id"]
          },
        ]
      }
      question_validation_runs: {
        Row: {
          agent: string
          content_sha256: string
          created_at: string
          error_kind: string | null
          error_message: string | null
          error_retryable: boolean | null
          executed_at: string | null
          finish_reason: string | null
          generation_config: Json | null
          generation_config_sha256: string | null
          id: string
          input_snapshot: Json | null
          input_tokens: number | null
          latency_ms: number | null
          model_id: string
          output_tokens: number | null
          parsed_output: Json | null
          policy_version: string | null
          prompt_version: string
          provider_id: string | null
          question_id: string
          raw_output: string | null
          revision_id: string | null
          run_id: string
          sample_index: number
          skip_reason: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          agent: string
          content_sha256: string
          created_at?: string
          error_kind?: string | null
          error_message?: string | null
          error_retryable?: boolean | null
          executed_at?: string | null
          finish_reason?: string | null
          generation_config?: Json | null
          generation_config_sha256?: string | null
          id?: string
          input_snapshot?: Json | null
          input_tokens?: number | null
          latency_ms?: number | null
          model_id: string
          output_tokens?: number | null
          parsed_output?: Json | null
          policy_version?: string | null
          prompt_version: string
          provider_id?: string | null
          question_id: string
          raw_output?: string | null
          revision_id?: string | null
          run_id: string
          sample_index?: number
          skip_reason?: string | null
          status: string
        }
        Update: {
          agent?: string
          content_sha256?: string
          created_at?: string
          error_kind?: string | null
          error_message?: string | null
          error_retryable?: boolean | null
          executed_at?: string | null
          finish_reason?: string | null
          generation_config?: Json | null
          generation_config_sha256?: string | null
          id?: string
          input_snapshot?: Json | null
          input_tokens?: number | null
          latency_ms?: number | null
          model_id?: string
          output_tokens?: number | null
          parsed_output?: Json | null
          policy_version?: string | null
          prompt_version?: string
          provider_id?: string | null
          question_id?: string
          raw_output?: string | null
          revision_id?: string | null
          run_id?: string
          sample_index?: number
          skip_reason?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "question_validation_runs_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "questions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "question_validation_runs_revision_fkey"
            columns: ["revision_id"]
            isOneToOne: false
            referencedRelation: "question_content_revisions"
            referencedColumns: ["id"]
          },
        ]
      }
      question_validation_runtime: {
        Row: {
          enforce_publish_gate: boolean
          required_policy_version: string
          singleton: boolean
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          enforce_publish_gate?: boolean
          required_policy_version?: string
          singleton?: boolean
          updated_at?: string
        }
        Update: {
          enforce_publish_gate?: boolean
          required_policy_version?: string
          singleton?: boolean
          updated_at?: string
        }
        Relationships: []
      }
      questions: {
        Row: {
          base_points: number | null
          category: string
          content: NonNullable<Json>
          created_at: string | null
          difficulty: number | null
          exam_ref: string | null
          external_id: string | null
          game: string
          id: string
          is_active: boolean | null
          is_boss: boolean | null
          level_tag: string | null
          published_revision_id: string | null
          source: string | null
          subcategory: string | null
          times_answered: number | null
          times_correct: number | null
          topic: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          base_points?: never
          category: string
          content: NonNullable<Json>
          created_at?: string | null
          difficulty?: number | null
          exam_ref?: string | null
          external_id?: string | null
          game: string
          id?: string
          is_active?: boolean | null
          is_boss?: boolean | null
          level_tag?: string | null
          published_revision_id?: string | null
          source?: string | null
          subcategory?: string | null
          times_answered?: number | null
          times_correct?: number | null
          topic?: string | null
          updated_at?: string | null
        }
        Update: {
          base_points?: never
          category?: string
          content?: NonNullable<Json>
          created_at?: string | null
          difficulty?: number | null
          exam_ref?: string | null
          external_id?: string | null
          game?: string
          id?: string
          is_active?: boolean | null
          is_boss?: boolean | null
          level_tag?: string | null
          published_revision_id?: string | null
          source?: string | null
          subcategory?: string | null
          times_answered?: number | null
          times_correct?: number | null
          topic?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "questions_published_revision_id_fkey"
            columns: ["published_revision_id"]
            isOneToOne: false
            referencedRelation: "question_content_revisions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "questions_published_revision_question_fkey"
            columns: ["published_revision_id", "id"]
            isOneToOne: false
            referencedRelation: "question_content_revisions"
            referencedColumns: ["id", "question_id"]
          },
        ]
      }
      referral_rewards: {
        Row: {
          created_at: string | null
          id: string
          referred_id: string
          referrer_id: string
          xp_awarded: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          referred_id: string
          referrer_id: string
          xp_awarded?: number
        }
        Update: {
          created_at?: string | null
          id?: string
          referred_id?: string
          referrer_id?: string
          xp_awarded?: number
        }
        Relationships: [
          {
            foreignKeyName: "referral_rewards_referred_id_fkey"
            columns: ["referred_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "referral_rewards_referrer_id_fkey"
            columns: ["referrer_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      review_cards: {
        Row: {
          created_at: string
          difficulty: number
          due_at: string
          elapsed_days: number
          lapses: number
          last_answer_id: string | null
          last_review_at: string | null
          learning_steps: number
          question_id: string
          reps: number
          revision: number
          scheduled_days: number
          stability: number
          state: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          difficulty?: number
          due_at: string
          elapsed_days?: number
          lapses?: number
          last_answer_id?: string | null
          last_review_at?: string | null
          learning_steps?: number
          question_id: string
          reps?: number
          revision?: number
          scheduled_days?: number
          stability?: number
          state?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          difficulty?: number
          due_at?: string
          elapsed_days?: number
          lapses?: number
          last_answer_id?: string | null
          last_review_at?: string | null
          learning_steps?: number
          question_id?: string
          reps?: number
          revision?: number
          scheduled_days?: number
          stability?: number
          state?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "review_cards_last_answer_id_fkey"
            columns: ["last_answer_id"]
            isOneToOne: false
            referencedRelation: "session_answers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "review_cards_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "questions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "review_cards_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      review_error_annotations: {
        Row: {
          created_at: string
          reason_code: string
          review_log_id: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          reason_code: string
          review_log_id: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          reason_code?: string
          review_log_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "review_error_annotations_log_owner_fkey"
            columns: ["review_log_id", "user_id"]
            isOneToOne: false
            referencedRelation: "review_logs"
            referencedColumns: ["id", "user_id"]
          },
          {
            foreignKeyName: "review_error_annotations_reason_code_fkey"
            columns: ["reason_code"]
            isOneToOne: false
            referencedRelation: "review_error_reasons"
            referencedColumns: ["code"]
          },
          {
            foreignKeyName: "review_error_annotations_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      review_error_reasons: {
        Row: {
          code: string
          is_active: boolean
          label_tr: string
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          code: string
          is_active?: boolean
          label_tr: string
          sort_order: number
        }
        Update: {
          code?: string
          is_active?: boolean
          label_tr?: string
          sort_order?: number
        }
        Relationships: []
      }
      review_logs: {
        Row: {
          answer_id: string
          created_at: string
          id: string
          question_id: string
          rating: number
          reviewed_at: string
          session_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          answer_id: string
          created_at?: string
          id?: string
          question_id: string
          rating: number
          reviewed_at: string
          session_id: string
          user_id: string
        }
        Update: {
          answer_id?: string
          created_at?: string
          id?: string
          question_id?: string
          rating?: number
          reviewed_at?: string
          session_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "review_logs_answer_id_fkey"
            columns: ["answer_id"]
            isOneToOne: true
            referencedRelation: "session_answers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "review_logs_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "questions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "review_logs_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "game_sessions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "review_logs_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      reward_ledger: {
        Row: {
          amount: number
          created_at: string
          id: string
          metadata: NonNullable<Json>
          reward_key: string
          reward_type: string
          source_id: string
          source_type: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          id?: string
          metadata?: NonNullable<Json>
          reward_key: string
          reward_type: string
          source_id: string
          source_type: string
          user_id: string
        }
        Update: {
          amount?: number
          created_at?: string
          id?: string
          metadata?: NonNullable<Json>
          reward_key?: string
          reward_type?: string
          source_id?: string
          source_type?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "reward_ledger_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      role_permissions: {
        Row: {
          created_at: string
          id: string
          permission: string
          role_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          permission: string
          role_id: string
        }
        Update: {
          created_at?: string
          id?: string
          permission?: string
          role_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "role_permissions_role_id_fkey"
            columns: ["role_id"]
            isOneToOne: false
            referencedRelation: "roles"
            referencedColumns: ["id"]
          },
        ]
      }
      roles: {
        Row: {
          created_at: string
          description: string | null
          id: string
          is_system: boolean
          name: string
          slug: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          is_system?: boolean
          name: string
          slug: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          is_system?: boolean
          name?: string
          slug?: string
        }
        Relationships: []
      }
      session_answers: {
        Row: {
          answered_at: string | null
          id: string
          is_correct: boolean
          is_fast: boolean | null
          is_skipped: boolean | null
          question_id: string
          question_order: number | null
          question_revision_id: string | null
          selected_option: number | null
          session_id: string
          time_taken_sec: number | null
          user_id: string
          xp_earned: number | null
        }
        ComputedFields: never
        Insert: {
          answered_at?: string | null
          id?: string
          is_correct: boolean
          is_fast?: boolean | null
          is_skipped?: boolean | null
          question_id: string
          question_order?: number | null
          question_revision_id?: string | null
          selected_option?: number | null
          session_id: string
          time_taken_sec?: number | null
          user_id: string
          xp_earned?: number | null
        }
        Update: {
          answered_at?: string | null
          id?: string
          is_correct?: boolean
          is_fast?: boolean | null
          is_skipped?: boolean | null
          question_id?: string
          question_order?: number | null
          question_revision_id?: string | null
          selected_option?: number | null
          session_id?: string
          time_taken_sec?: number | null
          user_id?: string
          xp_earned?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "session_answers_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "questions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "session_answers_question_revision_id_fkey"
            columns: ["question_revision_id"]
            isOneToOne: false
            referencedRelation: "question_content_revisions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "session_answers_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "game_sessions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "session_answers_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      site_settings: {
        Row: {
          key: string
          updated_at: string | null
          updated_by: string | null
          value: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          key: string
          updated_at?: string | null
          updated_by?: string | null
          value: NonNullable<Json>
        }
        Update: {
          key?: string
          updated_at?: string | null
          updated_by?: string | null
          value?: NonNullable<Json>
        }
        Relationships: []
      }
      social_discovery_answers: {
        Row: {
          answered_at: string
          is_correct: boolean
          pack_id: string
          payload_sha256: string
          question_id: string
          request_id: string
          response_time_ms: number
          result_after: NonNullable<Json>
          selected_option: number
          sequence: number
          server_response_time_ms: number
          session_id: string
        }
        ComputedFields: never
        Insert: {
          answered_at?: string
          is_correct: boolean
          pack_id: string
          payload_sha256: string
          question_id: string
          request_id: string
          response_time_ms: number
          result_after: NonNullable<Json>
          selected_option: number
          sequence: number
          server_response_time_ms: number
          session_id: string
        }
        Update: {
          answered_at?: string
          is_correct?: boolean
          pack_id?: string
          payload_sha256?: string
          question_id?: string
          request_id?: string
          response_time_ms?: number
          result_after?: NonNullable<Json>
          selected_option?: number
          sequence?: number
          server_response_time_ms?: number
          session_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "social_discovery_answers_pack_id_question_id_fkey"
            columns: ["pack_id", "question_id"]
            isOneToOne: false
            referencedRelation: "social_discovery_pack_candidates"
            referencedColumns: ["pack_id", "question_id"]
          },
          {
            foreignKeyName: "social_discovery_answers_session_id_pack_id_fkey"
            columns: ["session_id", "pack_id"]
            isOneToOne: false
            referencedRelation: "social_discovery_sessions"
            referencedColumns: ["id", "pack_id"]
          },
        ]
      }
      social_discovery_pack_candidates: {
        Row: {
          category: string
          content_sha256: string
          content_snapshot: NonNullable<Json>
          difficulty: number
          level_tag: string | null
          pack_id: string
          question_id: string
          revision_id: string
          subcategory: string | null
          topic: string | null
        }
        ComputedFields: never
        Insert: {
          category: string
          content_sha256: string
          content_snapshot?: NonNullable<Json>
          difficulty: number
          level_tag?: string | null
          pack_id: string
          question_id: string
          revision_id: string
          subcategory?: string | null
          topic?: string | null
        }
        Update: {
          category?: string
          content_sha256?: string
          content_snapshot?: NonNullable<Json>
          difficulty?: number
          level_tag?: string | null
          pack_id?: string
          question_id?: string
          revision_id?: string
          subcategory?: string | null
          topic?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "social_discovery_pack_candidates_pack_id_fkey"
            columns: ["pack_id"]
            isOneToOne: false
            referencedRelation: "social_discovery_packs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "social_discovery_pack_candidates_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "questions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "social_discovery_pack_candidates_revision_id_fkey"
            columns: ["revision_id"]
            isOneToOne: false
            referencedRelation: "question_content_revisions"
            referencedColumns: ["id"]
          },
        ]
      }
      social_discovery_packs: {
        Row: {
          acceptance_reference: string | null
          accepted_at: string | null
          accepted_by: string | null
          created_at: string
          id: string
          manifest_sha256: string | null
          policy_version: string
          released_at: string | null
          source_package_sha256: string | null
          status: string
          version: string
        }
        ComputedFields: never
        Insert: {
          acceptance_reference?: string | null
          accepted_at?: string | null
          accepted_by?: string | null
          created_at?: string
          id?: string
          manifest_sha256?: string | null
          policy_version?: string
          released_at?: string | null
          source_package_sha256?: string | null
          status?: string
          version: string
        }
        Update: {
          acceptance_reference?: string | null
          accepted_at?: string | null
          accepted_by?: string | null
          created_at?: string
          id?: string
          manifest_sha256?: string | null
          policy_version?: string
          released_at?: string | null
          source_package_sha256?: string | null
          status?: string
          version?: string
        }
        Relationships: [
          {
            foreignKeyName: "social_discovery_packs_accepted_by_fkey"
            columns: ["accepted_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      social_discovery_sessions: {
        Row: {
          answered_count: number
          completed_at: string | null
          current_question_id: string | null
          expires_at: string
          id: string
          issued_at: string | null
          pack_id: string
          started_at: string
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          answered_count?: number
          completed_at?: string | null
          current_question_id?: string | null
          expires_at?: string
          id: string
          issued_at?: string | null
          pack_id: string
          started_at?: string
          status?: string
          user_id: string
        }
        Update: {
          answered_count?: number
          completed_at?: string | null
          current_question_id?: string | null
          expires_at?: string
          id?: string
          issued_at?: string | null
          pack_id?: string
          started_at?: string
          status?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "social_discovery_sessions_pack_id_current_question_id_fkey"
            columns: ["pack_id", "current_question_id"]
            isOneToOne: false
            referencedRelation: "social_discovery_pack_candidates"
            referencedColumns: ["pack_id", "question_id"]
          },
          {
            foreignKeyName: "social_discovery_sessions_pack_id_fkey"
            columns: ["pack_id"]
            isOneToOne: false
            referencedRelation: "social_discovery_packs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "social_discovery_sessions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      teacher_assignment_items: {
        Row: {
          assignment_id: string
          category: string | null
          content: NonNullable<Json>
          correct_option: number
          difficulty: number
          game: string
          position: number
          question_id: string
          topic: string | null
        }
        ComputedFields: never
        Insert: {
          assignment_id: string
          category?: string | null
          content: NonNullable<Json>
          correct_option: number
          difficulty: number
          game: string
          position: number
          question_id: string
          topic?: string | null
        }
        Update: {
          assignment_id?: string
          category?: string | null
          content?: NonNullable<Json>
          correct_option?: number
          difficulty?: number
          game?: string
          position?: number
          question_id?: string
          topic?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "teacher_assignment_items_assignment_id_fkey"
            columns: ["assignment_id"]
            isOneToOne: false
            referencedRelation: "teacher_assignments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "teacher_assignment_items_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "questions"
            referencedColumns: ["id"]
          },
        ]
      }
      teacher_assignment_recipients: {
        Row: {
          assigned_at: string
          assignment_id: string
          classroom_id: string
          membership_id: string
          student_id: string
        }
        ComputedFields: never
        Insert: {
          assigned_at?: string
          assignment_id: string
          classroom_id: string
          membership_id: string
          student_id: string
        }
        Update: {
          assigned_at?: string
          assignment_id?: string
          classroom_id?: string
          membership_id?: string
          student_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "teacher_assignment_recipients_assignment_id_classroom_id_fkey"
            columns: ["assignment_id", "classroom_id"]
            isOneToOne: false
            referencedRelation: "teacher_assignments"
            referencedColumns: ["id", "classroom_id"]
          },
          {
            foreignKeyName: "teacher_assignment_recipients_membership_id_student_id_cla_fkey"
            columns: ["membership_id", "student_id", "classroom_id"]
            isOneToOne: false
            referencedRelation: "teacher_classroom_memberships"
            referencedColumns: ["id", "student_id", "classroom_id"]
          },
        ]
      }
      teacher_assignment_submission_items: {
        Row: {
          assignment_id: string
          is_correct: boolean | null
          position: number
          selected_option: number | null
          submission_id: string
        }
        ComputedFields: never
        Insert: {
          assignment_id: string
          is_correct?: boolean | null
          position: number
          selected_option?: number | null
          submission_id: string
        }
        Update: {
          assignment_id?: string
          is_correct?: boolean | null
          position?: number
          selected_option?: number | null
          submission_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "teacher_assignment_submission__submission_id_assignment_id_fkey"
            columns: ["submission_id", "assignment_id"]
            isOneToOne: false
            referencedRelation: "teacher_assignment_submissions"
            referencedColumns: ["id", "assignment_id"]
          },
          {
            foreignKeyName: "teacher_assignment_submission_items_assignment_id_position_fkey"
            columns: ["assignment_id", "position"]
            isOneToOne: false
            referencedRelation: "teacher_assignment_items"
            referencedColumns: ["assignment_id", "position"]
          },
        ]
      }
      teacher_assignment_submissions: {
        Row: {
          answered_count: number
          assignment_id: string
          correct_count: number
          id: string
          recipient_membership_id: string
          student_id: string
          submitted_at: string
        }
        ComputedFields: never
        Insert: {
          answered_count: number
          assignment_id: string
          correct_count: number
          id?: string
          recipient_membership_id: string
          student_id: string
          submitted_at?: string
        }
        Update: {
          answered_count?: number
          assignment_id?: string
          correct_count?: number
          id?: string
          recipient_membership_id?: string
          student_id?: string
          submitted_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "teacher_assignment_submission_assignment_id_recipient_memb_fkey"
            columns: ["assignment_id", "recipient_membership_id", "student_id"]
            isOneToOne: false
            referencedRelation: "teacher_assignment_recipients"
            referencedColumns: ["assignment_id", "membership_id", "student_id"]
          },
        ]
      }
      teacher_assignments: {
        Row: {
          available_at: string
          classroom_id: string
          created_at: string
          due_at: string
          id: string
          item_count: number
          status: string
          teacher_id: string
          title: string
        }
        ComputedFields: never
        Insert: {
          available_at: string
          classroom_id: string
          created_at?: string
          due_at: string
          id?: string
          item_count: number
          status?: string
          teacher_id: string
          title: string
        }
        Update: {
          available_at?: string
          classroom_id?: string
          created_at?: string
          due_at?: string
          id?: string
          item_count?: number
          status?: string
          teacher_id?: string
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "teacher_assignments_classroom_id_fkey"
            columns: ["classroom_id"]
            isOneToOne: false
            referencedRelation: "teacher_classrooms"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "teacher_assignments_teacher_id_fkey"
            columns: ["teacher_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      teacher_classroom_invites: {
        Row: {
          classroom_id: string
          created_at: string
          expires_at: string
          id: string
          invite_ref: string
          issuer_id: string
          max_uses: number
          revoked_at: string | null
          token_digest: string
          used_count: number
        }
        ComputedFields: never
        Insert: {
          classroom_id: string
          created_at?: string
          expires_at: string
          id?: string
          invite_ref?: string
          issuer_id: string
          max_uses: number
          revoked_at?: string | null
          token_digest: string
          used_count?: number
        }
        Update: {
          classroom_id?: string
          created_at?: string
          expires_at?: string
          id?: string
          invite_ref?: string
          issuer_id?: string
          max_uses?: number
          revoked_at?: string | null
          token_digest?: string
          used_count?: number
        }
        Relationships: [
          {
            foreignKeyName: "teacher_classroom_invites_classroom_id_fkey"
            columns: ["classroom_id"]
            isOneToOne: false
            referencedRelation: "teacher_classrooms"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "teacher_classroom_invites_issuer_id_fkey"
            columns: ["issuer_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      teacher_classroom_memberships: {
        Row: {
          accepted_at: string
          classroom_id: string
          ended_at: string | null
          id: string
          member_ref: string
          status: string
          student_id: string
        }
        ComputedFields: never
        Insert: {
          accepted_at?: string
          classroom_id: string
          ended_at?: string | null
          id?: string
          member_ref?: string
          status?: string
          student_id: string
        }
        Update: {
          accepted_at?: string
          classroom_id?: string
          ended_at?: string | null
          id?: string
          member_ref?: string
          status?: string
          student_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "teacher_classroom_memberships_classroom_id_fkey"
            columns: ["classroom_id"]
            isOneToOne: false
            referencedRelation: "teacher_classrooms"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "teacher_classroom_memberships_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      teacher_classroom_privacy_events: {
        Row: {
          created_at: string
          event_type: string
          id: string
          membership_id: string
          student_id: string
          version: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          event_type: string
          id?: string
          membership_id: string
          student_id: string
          version?: string | null
        }
        Update: {
          created_at?: string
          event_type?: string
          id?: string
          membership_id?: string
          student_id?: string
          version?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "teacher_classroom_privacy_events_membership_id_fkey"
            columns: ["membership_id"]
            isOneToOne: false
            referencedRelation: "teacher_classroom_memberships"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "teacher_classroom_privacy_events_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      teacher_classroom_requests: {
        Row: {
          created_at: string
          operation: string
          payload_hash: string
          request_id: string
          result: NonNullable<Json>
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          operation: string
          payload_hash: string
          request_id: string
          result: NonNullable<Json>
          user_id: string
        }
        Update: {
          created_at?: string
          operation?: string
          payload_hash?: string
          request_id?: string
          result?: NonNullable<Json>
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "teacher_classroom_requests_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      teacher_classrooms: {
        Row: {
          archived_at: string | null
          bilge_tahta_enabled: boolean
          created_at: string
          exam_mode_expires_at: string | null
          exam_mode_started_by: string | null
          id: string
          institution_id: string
          name: string
          status: string
          teacher_id: string
        }
        ComputedFields: never
        Insert: {
          archived_at?: string | null
          bilge_tahta_enabled?: boolean
          created_at?: string
          exam_mode_expires_at?: string | null
          exam_mode_started_by?: string | null
          id?: string
          institution_id: string
          name: string
          status?: string
          teacher_id: string
        }
        Update: {
          archived_at?: string | null
          bilge_tahta_enabled?: boolean
          created_at?: string
          exam_mode_expires_at?: string | null
          exam_mode_started_by?: string | null
          id?: string
          institution_id?: string
          name?: string
          status?: string
          teacher_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "teacher_classrooms_exam_mode_started_by_fkey"
            columns: ["exam_mode_started_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "teacher_classrooms_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "pilot_institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "teacher_classrooms_teacher_id_fkey"
            columns: ["teacher_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      tyt_hard_pilot_responses: {
        Row: {
          answers: NonNullable<Json>
          created_at: string
          feedback: NonNullable<Json>
          user_id: string
        }
        ComputedFields: never
        Insert: {
          answers: NonNullable<Json>
          created_at?: string
          feedback?: NonNullable<Json>
          user_id: string
        }
        Update: {
          answers?: NonNullable<Json>
          created_at?: string
          feedback?: NonNullable<Json>
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "tyt_hard_pilot_responses_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      tyt_social_policy_capabilities: {
        Row: {
          activated_at: string
          capability: string
          capability_version: number
          evidence: NonNullable<Json>
          manifest_sha256: string
          policy_version: string
        }
        ComputedFields: never
        Insert: {
          activated_at?: string
          capability: string
          capability_version: number
          evidence: NonNullable<Json>
          manifest_sha256: string
          policy_version: string
        }
        Update: {
          activated_at?: string
          capability?: string
          capability_version?: number
          evidence?: NonNullable<Json>
          manifest_sha256?: string
          policy_version?: string
        }
        Relationships: [
          {
            foreignKeyName: "tyt_social_policy_capabilities_policy_version_fkey"
            columns: ["policy_version"]
            isOneToOne: false
            referencedRelation: "exam_candidate_policy_versions"
            referencedColumns: ["policy_version"]
          },
        ]
      }
      tyt_social_reviewed_preparation_pools: {
        Row: {
          exam_year: number
          id: string
          manifest_sha256: string
          pins: NonNullable<Json>
          policy_rules_sha256: string
          policy_version: string
          prepared_at: string
          prepared_by: string
          rationale: string
          request_id: string
        }
        ComputedFields: never
        Insert: {
          exam_year: number
          id?: string
          manifest_sha256: string
          pins: NonNullable<Json>
          policy_rules_sha256: string
          policy_version: string
          prepared_at?: string
          prepared_by: string
          rationale: string
          request_id: string
        }
        Update: {
          exam_year?: number
          id?: string
          manifest_sha256?: string
          pins?: NonNullable<Json>
          policy_rules_sha256?: string
          policy_version?: string
          prepared_at?: string
          prepared_by?: string
          rationale?: string
          request_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "tyt_social_reviewed_preparation_pools_policy_version_fkey"
            columns: ["policy_version"]
            isOneToOne: true
            referencedRelation: "exam_candidate_policy_versions"
            referencedColumns: ["policy_version"]
          },
          {
            foreignKeyName: "tyt_social_reviewed_preparation_pools_prepared_by_fkey"
            columns: ["prepared_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      user_achievements: {
        Row: {
          achievement_id: string
          earned_at: string
          id: string
          source_session_id: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          achievement_id: string
          earned_at?: string
          id?: string
          source_session_id?: string | null
          user_id: string
        }
        Update: {
          achievement_id?: string
          earned_at?: string
          id?: string
          source_session_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_achievements_source_session_id_fkey"
            columns: ["source_session_id"]
            isOneToOne: false
            referencedRelation: "game_sessions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_achievements_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      user_badges: {
        Row: {
          badge_id: string
          earned_at: string | null
          id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          badge_id: string
          earned_at?: string | null
          id?: string
          user_id: string
        }
        Update: {
          badge_id?: string
          earned_at?: string | null
          id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_badges_badge_id_fkey"
            columns: ["badge_id"]
            isOneToOne: false
            referencedRelation: "badges"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_badges_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      user_daily_quests: {
        Row: {
          completed_at: string | null
          current_value: number | null
          date: string
          id: string
          is_completed: boolean | null
          quest_id: string
          user_id: string
          xp_claimed: boolean | null
        }
        ComputedFields: never
        Insert: {
          completed_at?: string | null
          current_value?: number | null
          date?: string
          id?: string
          is_completed?: boolean | null
          quest_id: string
          user_id: string
          xp_claimed?: boolean | null
        }
        Update: {
          completed_at?: string | null
          current_value?: number | null
          date?: string
          id?: string
          is_completed?: boolean | null
          quest_id?: string
          user_id?: string
          xp_claimed?: boolean | null
        }
        Relationships: [
          {
            foreignKeyName: "user_daily_quests_quest_id_fkey"
            columns: ["quest_id"]
            isOneToOne: false
            referencedRelation: "daily_quests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_daily_quests_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      user_diagnostic_outcome_state: {
        Row: {
          attempts: number
          completed_session_id: string
          correct_attempts: number
          difficulty_weighted_earned: number
          difficulty_weighted_possible: number
          last_diagnosed_at: string
          outcome_id: string
          recommended_difficulty: number
          score: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          attempts: number
          completed_session_id: string
          correct_attempts: number
          difficulty_weighted_earned: number
          difficulty_weighted_possible: number
          last_diagnosed_at: string
          outcome_id: string
          recommended_difficulty: number
          score: number
          updated_at?: string
          user_id: string
        }
        Update: {
          attempts?: number
          completed_session_id?: string
          correct_attempts?: number
          difficulty_weighted_earned?: number
          difficulty_weighted_possible?: number
          last_diagnosed_at?: string
          outcome_id?: string
          recommended_difficulty?: number
          score?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_diagnostic_outcome_state_completed_session_id_fkey"
            columns: ["completed_session_id"]
            isOneToOne: false
            referencedRelation: "adaptive_diagnostic_sessions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_diagnostic_outcome_state_outcome_id_fkey"
            columns: ["outcome_id"]
            isOneToOne: false
            referencedRelation: "curriculum_outcomes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_diagnostic_outcome_state_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      user_outcome_state: {
        Row: {
          attempts: number
          careless_annotations: number
          correct_attempts: number
          delayed_correct: number
          difficulty_weighted_earned: number
          difficulty_weighted_possible: number
          fast_wrong: number
          guess_annotations: number
          hint_stage_sum: number
          hinted_attempts: number
          last_answered_at: string | null
          outcome_id: string
          timed_attempts: number
          total_time_sec: number
          updated_at: string
          user_id: string
          v2_attempts: number
          verified_evidence_days: number
          weighted_earned: number
          weighted_possible: number
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          careless_annotations?: number
          correct_attempts?: number
          delayed_correct?: number
          difficulty_weighted_earned?: number
          difficulty_weighted_possible?: number
          fast_wrong?: number
          guess_annotations?: number
          hint_stage_sum?: number
          hinted_attempts?: number
          last_answered_at?: string | null
          outcome_id: string
          timed_attempts?: number
          total_time_sec?: number
          updated_at?: string
          user_id: string
          v2_attempts?: number
          verified_evidence_days?: number
          weighted_earned?: number
          weighted_possible?: number
        }
        Update: {
          attempts?: number
          careless_annotations?: number
          correct_attempts?: number
          delayed_correct?: number
          difficulty_weighted_earned?: number
          difficulty_weighted_possible?: number
          fast_wrong?: number
          guess_annotations?: number
          hint_stage_sum?: number
          hinted_attempts?: number
          last_answered_at?: string | null
          outcome_id?: string
          timed_attempts?: number
          total_time_sec?: number
          updated_at?: string
          user_id?: string
          v2_attempts?: number
          verified_evidence_days?: number
          weighted_earned?: number
          weighted_possible?: number
        }
        Relationships: [
          {
            foreignKeyName: "user_outcome_state_outcome_id_fkey"
            columns: ["outcome_id"]
            isOneToOne: false
            referencedRelation: "curriculum_outcomes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_outcome_state_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      user_question_history: {
        Row: {
          last_seen_at: string | null
          question_id: string
          times_correct: number | null
          times_seen: number | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          last_seen_at?: string | null
          question_id: string
          times_correct?: number | null
          times_seen?: number | null
          user_id: string
        }
        Update: {
          last_seen_at?: string | null
          question_id?: string
          times_correct?: number | null
          times_seen?: number | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_question_history_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "questions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_question_history_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      user_reports: {
        Row: {
          admin_note: string | null
          created_at: string | null
          id: string
          reason: string | null
          report_type: Database["public"]["Enums"]["user_report_type"]
          reported_user_id: string
          reporter_id: string
          resolved_by: string | null
          status: Database["public"]["Enums"]["report_status"] | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          admin_note?: string | null
          created_at?: string | null
          id?: string
          reason?: string | null
          report_type: Database["public"]["Enums"]["user_report_type"]
          reported_user_id: string
          reporter_id: string
          resolved_by?: string | null
          status?: Database["public"]["Enums"]["report_status"] | null
          updated_at?: string | null
        }
        Update: {
          admin_note?: string | null
          created_at?: string | null
          id?: string
          reason?: string | null
          report_type?: Database["public"]["Enums"]["user_report_type"]
          reported_user_id?: string
          reporter_id?: string
          resolved_by?: string | null
          status?: Database["public"]["Enums"]["report_status"] | null
          updated_at?: string | null
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          assigned_by: string | null
          created_at: string
          id: string
          role_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          assigned_by?: string | null
          created_at?: string
          id?: string
          role_id: string
          user_id: string
        }
        Update: {
          assigned_by?: string | null
          created_at?: string
          id?: string
          role_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_roles_role_id_fkey"
            columns: ["role_id"]
            isOneToOne: false
            referencedRelation: "roles"
            referencedColumns: ["id"]
          },
        ]
      }
      user_topic_progress: {
        Row: {
          accuracy_pct: number | null
          category: string
          correct: number | null
          game: string
          id: string
          last_seen_at: string | null
          mastery_level: number | null
          questions_seen: number | null
          updated_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          accuracy_pct?: never
          category: string
          correct?: number | null
          game: string
          id?: string
          last_seen_at?: string | null
          mastery_level?: number | null
          questions_seen?: number | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          accuracy_pct?: never
          category?: string
          correct?: number | null
          game?: string
          id?: string
          last_seen_at?: string | null
          mastery_level?: number | null
          questions_seen?: number | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_topic_progress_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      verified_attempt_candidate_policy_snapshots: {
        Row: {
          artifact_kind: string
          attempt_id: string
          composition: NonNullable<Json>
          issue_request_id: string
          policy_version: string
          question_set_sha256: string
          resolved_at: string
          rules_sha256: string
          selection_effective_at: string
          selection_event_id: string
          source_plan_id: string | null
          user_id: string
          variant_code: string
        }
        ComputedFields: never
        Insert: {
          artifact_kind: string
          attempt_id: string
          composition: NonNullable<Json>
          issue_request_id: string
          policy_version: string
          question_set_sha256: string
          resolved_at?: string
          rules_sha256: string
          selection_effective_at: string
          selection_event_id: string
          source_plan_id?: string | null
          user_id: string
          variant_code: string
        }
        Update: {
          artifact_kind?: string
          attempt_id?: string
          composition?: NonNullable<Json>
          issue_request_id?: string
          policy_version?: string
          question_set_sha256?: string
          resolved_at?: string
          rules_sha256?: string
          selection_effective_at?: string
          selection_event_id?: string
          source_plan_id?: string | null
          user_id?: string
          variant_code?: string
        }
        Relationships: [
          {
            foreignKeyName: "verified_attempt_candidate_po_selection_event_id_user_id_p_fkey"
            columns: [
              "selection_event_id",
              "user_id",
              "policy_version",
              "variant_code",
              "selection_effective_at",
            ]
            isOneToOne: false
            referencedRelation: "candidate_exam_policy_events"
            referencedColumns: [
              "id",
              "user_id",
              "policy_version",
              "variant_code",
              "effective_at",
            ]
          },
          {
            foreignKeyName: "verified_attempt_candidate_pol_policy_version_rules_sha256_fkey"
            columns: ["policy_version", "rules_sha256"]
            isOneToOne: false
            referencedRelation: "exam_candidate_policy_versions"
            referencedColumns: ["policy_version", "rules_sha256"]
          },
          {
            foreignKeyName: "verified_attempt_candidate_pol_policy_version_variant_code_fkey"
            columns: ["policy_version", "variant_code"]
            isOneToOne: false
            referencedRelation: "exam_candidate_policy_variants"
            referencedColumns: ["policy_version", "variant_code"]
          },
          {
            foreignKeyName: "verified_attempt_candidate_policy_snaps_attempt_id_user_id_fkey"
            columns: ["attempt_id", "user_id"]
            isOneToOne: false
            referencedRelation: "verified_attempts"
            referencedColumns: ["id", "user_id"]
          },
          {
            foreignKeyName: "verified_attempt_policy_source_plan_fkey"
            columns: [
              "source_plan_id",
              "user_id",
              "policy_version",
              "variant_code",
              "selection_event_id",
            ]
            isOneToOne: false
            referencedRelation: "daily_plan_candidate_policy_snapshots"
            referencedColumns: [
              "plan_id",
              "user_id",
              "policy_version",
              "variant_code",
              "selection_event_id",
            ]
          },
        ]
      }
      verified_attempt_hint_events: {
        Row: {
          attempt_id: string
          created_at: string
          question_id: string
          stage: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          attempt_id: string
          created_at?: string
          question_id: string
          stage: number
          user_id: string
        }
        Update: {
          attempt_id?: string
          created_at?: string
          question_id?: string
          stage?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "verified_attempt_hint_events_attempt_id_fkey"
            columns: ["attempt_id"]
            isOneToOne: false
            referencedRelation: "verified_attempts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "verified_attempt_hint_events_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "questions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "verified_attempt_hint_events_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      verified_attempt_question_exam_role_snapshots: {
        Row: {
          attempt_id: string
          exam_role: string
          gradeable: boolean
          policy_version: string
          position: number
          question_id: string
          revision_id: string
        }
        ComputedFields: never
        Insert: {
          attempt_id: string
          exam_role: string
          gradeable?: boolean
          policy_version: string
          position: number
          question_id: string
          revision_id: string
        }
        Update: {
          attempt_id?: string
          exam_role?: string
          gradeable?: boolean
          policy_version?: string
          position?: number
          question_id?: string
          revision_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "verified_attempt_question_exa_policy_version_revision_id_e_fkey"
            columns: ["policy_version", "revision_id", "exam_role"]
            isOneToOne: false
            referencedRelation: "question_revision_exam_roles"
            referencedColumns: ["policy_version", "revision_id", "exam_role"]
          },
          {
            foreignKeyName: "verified_attempt_question_exam_r_attempt_id_policy_version_fkey"
            columns: ["attempt_id", "policy_version"]
            isOneToOne: false
            referencedRelation: "verified_attempt_candidate_policy_snapshots"
            referencedColumns: ["attempt_id", "policy_version"]
          },
          {
            foreignKeyName: "verified_attempt_question_exam_rol_revision_id_question_id_fkey"
            columns: ["revision_id", "question_id"]
            isOneToOne: false
            referencedRelation: "question_content_revisions"
            referencedColumns: ["id", "question_id"]
          },
          {
            foreignKeyName: "verified_attempt_question_exam_role_snapshots_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "questions"
            referencedColumns: ["id"]
          },
        ]
      }
      verified_attempt_question_revisions: {
        Row: {
          attempt_id: string
          base_points: number
          category: string | null
          content: NonNullable<Json>
          content_sha256: string
          correct_option: number
          difficulty: number
          exam_ref: string | null
          game: string
          level_tag: string | null
          position: number
          question_id: string
          revision_id: string
          subcategory: string | null
          topic: string | null
        }
        ComputedFields: never
        Insert: {
          attempt_id: string
          base_points: number
          category?: string | null
          content: NonNullable<Json>
          content_sha256: string
          correct_option: number
          difficulty: number
          exam_ref?: string | null
          game: string
          level_tag?: string | null
          position: number
          question_id: string
          revision_id: string
          subcategory?: string | null
          topic?: string | null
        }
        Update: {
          attempt_id?: string
          base_points?: number
          category?: string | null
          content?: NonNullable<Json>
          content_sha256?: string
          correct_option?: number
          difficulty?: number
          exam_ref?: string | null
          game?: string
          level_tag?: string | null
          position?: number
          question_id?: string
          revision_id?: string
          subcategory?: string | null
          topic?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "verified_attempt_question_revisions_attempt_id_fkey"
            columns: ["attempt_id"]
            isOneToOne: false
            referencedRelation: "verified_attempts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "verified_attempt_question_revisions_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "questions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "verified_attempt_question_revisions_revision_id_fkey"
            columns: ["revision_id"]
            isOneToOne: false
            referencedRelation: "question_content_revisions"
            referencedColumns: ["id"]
          },
        ]
      }
      verified_attempts: {
        Row: {
          completed_at: string | null
          created_at: string
          duration_sec: number
          expires_at: string
          game: string
          id: string
          mode: string
          question_ids: string[]
          session_id: string | null
          started_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          completed_at?: string | null
          created_at?: string
          duration_sec: number
          expires_at: string
          game: string
          id?: string
          mode: string
          question_ids: string[]
          session_id?: string | null
          started_at?: string
          user_id: string
        }
        Update: {
          completed_at?: string | null
          created_at?: string
          duration_sec?: number
          expires_at?: string
          game?: string
          id?: string
          mode?: string
          question_ids?: string[]
          session_id?: string | null
          started_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "verified_attempts_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: true
            referencedRelation: "game_sessions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "verified_attempts_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      verified_coach_sessions: {
        Row: {
          attempt_id: string
          created_at: string
          expires_at: string
          id: string
          initial_selected_option: number
          question_id: string
          stage: number
          transfer_completed_at: string | null
          transfer_is_correct: boolean | null
          transfer_question_id: string | null
          transfer_request_id: string | null
          transfer_selected_option: number | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          attempt_id: string
          created_at?: string
          expires_at: string
          id?: string
          initial_selected_option: number
          question_id: string
          stage?: number
          transfer_completed_at?: string | null
          transfer_is_correct?: boolean | null
          transfer_question_id?: string | null
          transfer_request_id?: string | null
          transfer_selected_option?: number | null
          updated_at?: string
          user_id: string
        }
        Update: {
          attempt_id?: string
          created_at?: string
          expires_at?: string
          id?: string
          initial_selected_option?: number
          question_id?: string
          stage?: number
          transfer_completed_at?: string | null
          transfer_is_correct?: boolean | null
          transfer_question_id?: string | null
          transfer_request_id?: string | null
          transfer_selected_option?: number | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "verified_coach_sessions_attempt_id_fkey"
            columns: ["attempt_id"]
            isOneToOne: false
            referencedRelation: "verified_attempts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "verified_coach_sessions_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "questions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "verified_coach_sessions_transfer_question_id_fkey"
            columns: ["transfer_question_id"]
            isOneToOne: false
            referencedRelation: "questions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "verified_coach_sessions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      verified_coach_stage_events: {
        Row: {
          content_sha256: string
          created_at: string
          evaluation_passed: boolean
          id: string
          policy_version: string
          request_id: string
          response_text: string | null
          session_id: string
          source: string
          stage: number
        }
        ComputedFields: never
        Insert: {
          content_sha256: string
          created_at?: string
          evaluation_passed: boolean
          id?: string
          policy_version: string
          request_id: string
          response_text?: string | null
          session_id: string
          source: string
          stage: number
        }
        Update: {
          content_sha256?: string
          created_at?: string
          evaluation_passed?: boolean
          id?: string
          policy_version?: string
          request_id?: string
          response_text?: string | null
          session_id?: string
          source?: string
          stage?: number
        }
        Relationships: [
          {
            foreignKeyName: "verified_coach_stage_events_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "verified_coach_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      verified_exam_attempt_items: {
        Row: {
          attempt_id: string
          created_at: string
          position: number
          question_id: string
          source_bucket: string
        }
        ComputedFields: never
        Insert: {
          attempt_id: string
          created_at?: string
          position: number
          question_id: string
          source_bucket: string
        }
        Update: {
          attempt_id?: string
          created_at?: string
          position?: number
          question_id?: string
          source_bucket?: string
        }
        Relationships: [
          {
            foreignKeyName: "verified_exam_attempt_items_attempt_id_fkey"
            columns: ["attempt_id"]
            isOneToOne: false
            referencedRelation: "verified_exam_attempts"
            referencedColumns: ["attempt_id"]
          },
          {
            foreignKeyName: "verified_exam_attempt_items_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "questions"
            referencedColumns: ["id"]
          },
        ]
      }
      verified_exam_attempts: {
        Row: {
          attempt_id: string
          blueprint_version: string
          completed_at: string | null
          deadline_at: string | null
          exam_ref: string | null
          experiment_assignment_id: string | null
          finalize_request_id: string | null
          game: string
          issue_request_id: string
          issued_at: string
          planned_duration_sec: number
          question_set_hash: string
          session_id: string | null
          start_request_id: string | null
          started_at: string | null
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          attempt_id: string
          blueprint_version: string
          completed_at?: string | null
          deadline_at?: string | null
          exam_ref?: string | null
          experiment_assignment_id?: string | null
          finalize_request_id?: string | null
          game: string
          issue_request_id: string
          issued_at?: string
          planned_duration_sec: number
          question_set_hash: string
          session_id?: string | null
          start_request_id?: string | null
          started_at?: string | null
          status?: string
          user_id: string
        }
        Update: {
          attempt_id?: string
          blueprint_version?: string
          completed_at?: string | null
          deadline_at?: string | null
          exam_ref?: string | null
          experiment_assignment_id?: string | null
          finalize_request_id?: string | null
          game?: string
          issue_request_id?: string
          issued_at?: string
          planned_duration_sec?: number
          question_set_hash?: string
          session_id?: string | null
          start_request_id?: string | null
          started_at?: string | null
          status?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "verified_exam_attempts_assignment_fk"
            columns: ["experiment_assignment_id"]
            isOneToOne: false
            referencedRelation: "controlled_experiment_assignments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "verified_exam_attempts_attempt_id_fkey"
            columns: ["attempt_id"]
            isOneToOne: true
            referencedRelation: "verified_attempts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "verified_exam_attempts_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "game_sessions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "verified_exam_attempts_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      verified_exam_strategy_events: {
        Row: {
          attempt_id: string
          client_event_id: string
          event_type: string
          id: string
          position: number | null
          sequence: number
          server_received_at: string
        }
        ComputedFields: never
        Insert: {
          attempt_id: string
          client_event_id: string
          event_type: string
          id?: string
          position?: number | null
          sequence: number
          server_received_at?: string
        }
        Update: {
          attempt_id?: string
          client_event_id?: string
          event_type?: string
          id?: string
          position?: number | null
          sequence?: number
          server_received_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "verified_exam_strategy_events_attempt_id_fkey"
            columns: ["attempt_id"]
            isOneToOne: false
            referencedRelation: "verified_exam_attempts"
            referencedColumns: ["attempt_id"]
          },
        ]
      }
      weekly_learning_league_cohorts: {
        Row: {
          cohort_number: number
          created_at: string
          exam_type: string
          finalized_at: string | null
          id: string
          status: string
          tier: string
          week_start: string
        }
        ComputedFields: never
        Insert: {
          cohort_number: number
          created_at?: string
          exam_type: string
          finalized_at?: string | null
          id?: string
          status?: string
          tier: string
          week_start: string
        }
        Update: {
          cohort_number?: number
          created_at?: string
          exam_type?: string
          finalized_at?: string | null
          id?: string
          status?: string
          tier?: string
          week_start?: string
        }
        Relationships: []
      }
      weekly_learning_league_contributions: {
        Row: {
          cohort_id: string
          contributed_at: string
          created_at: string
          membership_id: string
          points: number
          session_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          cohort_id: string
          contributed_at: string
          created_at?: string
          membership_id: string
          points: number
          session_id: string
          user_id: string
        }
        Update: {
          cohort_id?: string
          contributed_at?: string
          created_at?: string
          membership_id?: string
          points?: number
          session_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "weekly_learning_league_contributions_cohort_id_fkey"
            columns: ["cohort_id"]
            isOneToOne: false
            referencedRelation: "weekly_learning_league_cohorts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "weekly_learning_league_contributions_membership_id_fkey"
            columns: ["membership_id"]
            isOneToOne: false
            referencedRelation: "weekly_learning_league_memberships"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "weekly_learning_league_contributions_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: true
            referencedRelation: "game_sessions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "weekly_learning_league_contributions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      weekly_learning_league_formation_requests: {
        Row: {
          created_at: string
          request_id: string
          result: NonNullable<Json>
          week_start: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          request_id: string
          result: NonNullable<Json>
          week_start: string
        }
        Update: {
          created_at?: string
          request_id?: string
          result?: NonNullable<Json>
          week_start?: string
        }
        Relationships: []
      }
      weekly_learning_league_memberships: {
        Row: {
          active_days: number
          cohort_id: string | null
          created_at: string
          final_rank: number | null
          final_zone: string | null
          id: string
          last_contribution_at: string | null
          points: number
          status: string
          user_id: string
          week_start: string
        }
        ComputedFields: never
        Insert: {
          active_days?: number
          cohort_id?: string | null
          created_at?: string
          final_rank?: number | null
          final_zone?: string | null
          id?: string
          last_contribution_at?: string | null
          points?: number
          status: string
          user_id: string
          week_start: string
        }
        Update: {
          active_days?: number
          cohort_id?: string | null
          created_at?: string
          final_rank?: number | null
          final_zone?: string | null
          id?: string
          last_contribution_at?: string | null
          points?: number
          status?: string
          user_id?: string
          week_start?: string
        }
        Relationships: [
          {
            foreignKeyName: "weekly_learning_league_memberships_cohort_id_fkey"
            columns: ["cohort_id"]
            isOneToOne: false
            referencedRelation: "weekly_learning_league_cohorts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "weekly_learning_league_memberships_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      weekly_learning_league_preference_requests: {
        Row: {
          created_at: string
          effective_week_start: string
          opted_in: boolean
          request_id: string
          result: NonNullable<Json>
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          effective_week_start: string
          opted_in: boolean
          request_id: string
          result: NonNullable<Json>
          user_id: string
        }
        Update: {
          created_at?: string
          effective_week_start?: string
          opted_in?: boolean
          request_id?: string
          result?: NonNullable<Json>
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "weekly_learning_league_preference_requests_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      weekly_learning_league_preferences: {
        Row: {
          effective_week_start: string | null
          opted_in: boolean
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          effective_week_start?: string | null
          opted_in?: boolean
          updated_at?: string
          user_id: string
        }
        Update: {
          effective_week_start?: string | null
          opted_in?: boolean
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "weekly_learning_league_preferences_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      weekly_learning_league_tiers: {
        Row: {
          tier: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          tier?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          tier?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "weekly_learning_league_tiers_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      xp_log: {
        Row: {
          amount: number
          created_at: string | null
          id: string
          reason: string
          reference_id: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string | null
          id?: string
          reason: string
          reference_id?: string | null
          user_id: string
        }
        Update: {
          amount?: number
          created_at?: string | null
          id?: string
          reason?: string
          reference_id?: string | null
          user_id?: string
        }
        Relationships: [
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
      leaderboard_weekly_ranked: {
        Row: {
          accuracy_pct: number | null
          avatar_url: string | null
          correct_answers: number | null
          current_rank: number | null
          current_streak: number | null
          display_name: string | null
          id: string | null
          level_name: string | null
          rank: number | null
          sessions_played: number | null
          user_id: string | null
          username: string | null
          week_end: string | null
          week_start: string | null
          xp_earned: number | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "leaderboard_weekly_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      measurement_evidence_v1: {
        Row: {
          content_sha256: string | null
          exclusion_reasons: string[] | null
          form_id: string | null
          is_correct: boolean | null
          position: number | null
          question_id: string | null
          revision_id: string | null
          selected_option: number | null
          server_elapsed_ms: number | null
          session_id: string | null
          user_id: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "measurement_items_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "questions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "measurement_items_revision_id_fkey"
            columns: ["revision_id"]
            isOneToOne: false
            referencedRelation: "question_content_revisions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "measurement_sessions_form_id_fkey"
            columns: ["form_id"]
            isOneToOne: false
            referencedRelation: "measurement_forms"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "measurement_sessions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Functions: {
      accept_question_revision_ai_source_review: {
        Args: {
          p_preparation: Json
          p_rationale: string
          p_report: Json
          p_request_id: string
          p_revision_id: string
          p_user_id: string
        }
        Returns: Json
      }
      accept_question_revision_retirement_review: {
        Args: {
          p_evidence: Json
          p_preparation: Json
          p_rationale: string
          p_request_id: string
          p_revision_id: string
          p_user_id: string
        }
        Returns: Json
      }
      accept_question_revision_source_exception_review: {
        Args: {
          p_exception: Json
          p_preparation: Json
          p_rationale: string
          p_report: Json
          p_request_id: string
          p_revision_id: string
          p_user_id: string
        }
        Returns: Json
      }
      accept_question_revision_source_review: {
        Args: {
          p_rationale: string
          p_report: Json
          p_request_id: string
          p_revision_id: string
          p_user_id: string
        }
        Returns: Json
      }
      accept_teacher_classroom_invite: {
        Args: {
          p_consent_version: string
          p_notice_version: string
          p_request_id: string
          p_token_digest: string
          p_user_id: string
        }
        Returns: Json
      }
      accept_tyt_social_preparation_pool_roles: {
        Args: {
          p_actor_user_id: string
          p_evidence_fingerprint: string
          p_manifest_sha256: string
          p_pool_id: string
          p_preparation: Json
          p_rationale: string
          p_request_id: string
        }
        Returns: Json
      }
      adaptive_diagnostic_scope_integrity: {
        Args: {
          p_blueprint_version: string
          p_display_exam_ref: string
          p_game: string
        }
        Returns: Json
      }
      add_my_institution_teacher_by_email: {
        Args: {
          p_request_id: string
          p_teacher_email: string
          p_user_id: string
        }
        Returns: Json
      }
      add_pilot_institution_teacher: {
        Args: {
          p_institution_id: string
          p_request_id: string
          p_teacher_user_id: string
          p_user_id: string
        }
        Returns: Json
      }
      admin_assign_role: {
        Args: {
          p_actor_id: string
          p_request_id: string
          p_role_id: string
          p_user_id: string
        }
        Returns: Json
      }
      admin_create_role: {
        Args: { p_actor_id: string; p_payload: Json; p_request_id: string }
        Returns: Json
      }
      admin_delete_role: {
        Args: { p_actor_id: string; p_request_id: string; p_role_id: string }
        Returns: Json
      }
      admin_rbac_lock_request: {
        Args: { p_actor_id: string; p_operation: string; p_request_id: string }
        Returns: undefined
      }
      admin_rbac_payload_hash: { Args: { p_payload: Json }; Returns: string }
      admin_rbac_permissions_valid: {
        Args: { p_permissions: Json }
        Returns: boolean
      }
      admin_rbac_require_actor_permission: {
        Args: { p_actor_id: string }
        Returns: undefined
      }
      admin_rbac_require_service_actor: {
        Args: { p_actor_id: string }
        Returns: undefined
      }
      admin_revoke_role: {
        Args: {
          p_actor_id: string
          p_request_id: string
          p_role_id: string
          p_user_id: string
        }
        Returns: Json
      }
      admin_update_role: {
        Args: {
          p_actor_id: string
          p_payload: Json
          p_request_id: string
          p_role_id: string
        }
        Returns: Json
      }
      advance_verified_coach_stage: {
        Args: {
          p_content_sha256: string
          p_evaluation_passed: boolean
          p_policy_version: string
          p_request_id: string
          p_response_text: string
          p_session_id: string
          p_source: string
          p_stage: number
          p_user_id: string
        }
        Returns: Json
      }
      answer_verified_coach_transfer: {
        Args: {
          p_request_id: string
          p_selected_option: number
          p_session_id: string
          p_user_id: string
        }
        Returns: Json
      }
      apply_question_result_corrections: {
        Args: { p_incident_id: string; p_request_id: string; p_user_id: string }
        Returns: Json
      }
      apply_review_answer: { Args: { p_answer_id: string }; Returns: undefined }
      apply_verified_session_rewards: {
        Args: { p_attempt_id: string; p_session_id: string }
        Returns: undefined
      }
      assert_institution_program_startable: {
        Args: { p_program_id: string }
        Returns: undefined
      }
      assert_split_question_outcome_integrity: {
        Args: { p_question_id: string }
        Returns: undefined
      }
      assert_tyt_social_attempt_snapshot_integrity: {
        Args: { p_attempt_id: string }
        Returns: undefined
      }
      assert_tyt_social_exam_role_approval: {
        Args: { p_policy_version: string; p_revision_id: string }
        Returns: undefined
      }
      assert_tyt_social_learning_epoch: {
        Args: {
          p_policy_version: string
          p_selection_event_id: string
          p_user_id: string
        }
        Returns: undefined
      }
      assert_tyt_social_plan_snapshot_integrity: {
        Args: { p_plan_id: string }
        Returns: undefined
      }
      award_badges: {
        Args: { p_badge_codes: string[]; p_user_id: string }
        Returns: {
          awarded_codes: string[]
          total_xp_earned: number
        }[]
      }
      award_error_report_reward: {
        Args: { p_admin_id: string; p_coins: number; p_report_id: string }
        Returns: Json
      }
      backfill_review_cards: {
        Args: {
          p_batch_size?: number
          p_cursor_at?: string
          p_cursor_id?: string
        }
        Returns: Json
      }
      backfill_verified_attempt_mastery: {
        Args: { p_limit: number }
        Returns: Json
      }
      batch_increment_question_stats: {
        Args: { correct_flags: boolean[]; q_ids: string[] }
        Returns: undefined
      }
      block_user: { Args: { p_target: string }; Returns: undefined }
      check_honeypot_integrity: {
        Args: Record<PropertyKey, never>
        Returns: {
          drift_detected: boolean
          honeypot_exists: boolean
          honeypot_last_played_at: string
          honeypot_username: string
          honeypot_xp: number
          message: string
        }[]
      }
      claim_activation_reward: {
        Args: { p_amount: number; p_claim_id: string; p_user_id: string }
        Returns: Json
      }
      claim_daily_login: { Args: { p_user_id: string }; Returns: Json }
      claim_daily_quest_reward: {
        Args: { p_user_id: string; p_user_quest_id: string }
        Returns: Json
      }
      claim_question_quality_consensus_job: {
        Args: { p_actor_id: string }
        Returns: Json
      }
      claim_question_quality_verification: {
        Args: { p_actor_id: string; p_role: string }
        Returns: Json
      }
      complete_daily_plan_items: {
        Args: { p_plan_id: string; p_question_ids: string[]; p_user_id: string }
        Returns: Json
      }
      complete_game_session: {
        Args: {
          p_answers: Json
          p_avg_time_sec: number
          p_base_xp: number
          p_bonus_xp: number
          p_category: string
          p_client_request_id: string
          p_correct_count: number
          p_filter_difficulty: number
          p_game: string
          p_mode: string
          p_time_spent_sec: number
          p_total_xp: number
          p_user_id: string
          p_wrong_count: number
        }
        Returns: Json
      }
      complete_question_quality_verification: {
        Args: {
          p_actor_id: string
          p_direction: string
          p_error: string
          p_evidence: Json
          p_finding_codes: Json
          p_input_sha256: string
          p_model_id: string
          p_predicted_answer_index: number
          p_prompt_version: string
          p_provider_id: string
          p_sources: Json
          p_status: string
          p_strength: number
          p_verification_id: string
        }
        Returns: Json
      }
      complete_verified_game_session: {
        Args: {
          p_answers: Json
          p_attempt_id: string
          p_avg_time_sec: number
          p_base_xp: number
          p_bonus_xp: number
          p_category: string
          p_client_request_id: string
          p_correct_count: number
          p_filter_difficulty: number
          p_game: string
          p_mode: string
          p_time_spent_sec: number
          p_total_xp: number
          p_user_id: string
          p_wrong_count: number
        }
        Returns: Json
      }
      compose_and_issue_tyt_social_preparation: {
        Args: { p_request_id: string; p_user_id: string; p_variant: string }
        Returns: Json
      }
      compose_and_issue_verified_tyt_social_section_attempt: {
        Args: {
          p_duration_sec: number
          p_request_id: string
          p_user_id: string
        }
        Returns: Json
      }
      compute_question_quality_consensus: {
        Args: { p_case_id: string }
        Returns: Json
      }
      content_governance_authorize_question_write: {
        Args: { p_operation: string; p_question_id: string }
        Returns: undefined
      }
      content_governance_clear_question_write: {
        Args: { p_question_id: string }
        Returns: undefined
      }
      content_governance_has_permission: {
        Args: { p_permission: string; p_user_id: string }
        Returns: boolean
      }
      content_governance_hash: { Args: { p_payload: Json }; Returns: string }
      content_governance_lock_request: {
        Args: { p_operation: string; p_request_id: string; p_user_id: string }
        Returns: undefined
      }
      content_governance_validate_outcomes_payload: {
        Args: { p_outcomes: Json }
        Returns: boolean
      }
      content_governance_validate_payload: {
        Args: { p_payload: Json }
        Returns: boolean
      }
      content_governance_validate_revision_payload: {
        Args: { p_payload: Json }
        Returns: boolean
      }
      create_daily_plan_v2: {
        Args: {
          p_exam_ref: string
          p_game: string
          p_items: Json
          p_plan_date: string
          p_user_id: string
        }
        Returns: Json
      }
      create_governed_question: {
        Args: { p_payload: Json; p_request_id: string; p_user_id: string }
        Returns: Json
      }
      create_institution_student_report: {
        Args: {
          p_classroom_id: string
          p_member_ref: string
          p_request_id: string
          p_snapshot: Json
          p_user_id: string
        }
        Returns: Json
      }
      create_institution_student_report_v2: {
        Args: {
          p_classroom_id: string
          p_display_exam_ref: string
          p_game: string
          p_member_ref: string
          p_request_id: string
          p_snapshot: Json
          p_user_id: string
        }
        Returns: Json
      }
      create_institution_study_program_draft: {
        Args: {
          p_classroom_id: string
          p_daily_minute_limit: number
          p_items: Json
          p_member_ref: string
          p_model_version: string
          p_request_id: string
          p_user_id: string
          p_week_start: string
        }
        Returns: Json
      }
      create_institution_study_program_draft_v2: {
        Args: {
          p_classroom_id: string
          p_daily_minute_limit: number
          p_display_exam_ref: string
          p_game: string
          p_items: Json
          p_member_ref: string
          p_model_version: string
          p_request_id: string
          p_user_id: string
          p_week_start: string
        }
        Returns: Json
      }
      create_my_institution_classroom: {
        Args: {
          p_name: string
          p_request_id: string
          p_teacher_member_ref: string
          p_user_id: string
        }
        Returns: Json
      }
      create_my_institution_role: {
        Args: {
          p_description: string
          p_name: string
          p_permissions: string[]
          p_request_id: string
          p_user_id: string
        }
        Returns: Json
      }
      create_question_content_revision: {
        Args: {
          p_base_revision_id: string
          p_payload: Json
          p_question_id: string
          p_request_id: string
          p_user_id: string
        }
        Returns: Json
      }
      create_question_error_incident: {
        Args: {
          p_corrected_revision_id: string
          p_erroneous_revision_id: string
          p_error_type: string
          p_question_id: string
          p_request_id: string
          p_user_id: string
        }
        Returns: Json
      }
      create_teacher_classroom: {
        Args: { p_name: string; p_request_id: string; p_user_id: string }
        Returns: Json
      }
      create_tyt_social_daily_plan_for_epoch: {
        Args: {
          p_expected_policy_version: string
          p_expected_selection_event_id: string
          p_items: Json
          p_plan_date: string
          p_user_id: string
        }
        Returns: Json
      }
      create_tyt_social_daily_plan_v2: {
        Args: { p_items: Json; p_plan_date: string; p_user_id: string }
        Returns: Json
      }
      curriculum_graph_integrity: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      curriculum_outcome_scope_valid: {
        Args: {
          p_category: string
          p_exam_ref: string
          p_game: string
          p_outcome_id: string
        }
        Returns: boolean
      }
      curriculum_scope_integrity: {
        Args: {
          p_display_exam_ref: string
          p_game: string
          p_taxonomy_version: string
        }
        Returns: Json
      }
      delete_my_institution_role: {
        Args: { p_request_id: string; p_role_ref: string; p_user_id: string }
        Returns: Json
      }
      enforce_active_profile_data_api_request: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      enqueue_question_outcome_mapping_candidates: {
        Args: { p_actor_user_id: string; p_request_id: string }
        Returns: Json
      }
      export_account_data: { Args: { p_user_id: string }; Returns: Json }
      export_tyt_social_candidate_policy_data: {
        Args: { p_user_id: string }
        Returns: Json
      }
      filter_tyt_social_question_candidates: {
        Args: { p_question_ids: string[]; p_user_id: string }
        Returns: Json
      }
      finalize_legacy_question_appeal_transition: {
        Args: { p_appeal_id: string; p_coins: number; p_user_id: string }
        Returns: Json
      }
      finalize_verified_exam_attempt: {
        Args: { p_attempt_id: string; p_request_id: string; p_user_id: string }
        Returns: Json
      }
      form_weekly_learning_leagues: {
        Args: { p_request_id: string; p_week_start: string }
        Returns: Json
      }
      free_pilot_legacy_assignment_submit: {
        Args: {
          p_answers: Json
          p_assignment_id: string
          p_request_id: string
          p_user_id: string
        }
        Returns: Json
      }
      free_pilot_legacy_exam_mode: {
        Args: {
          p_classroom_id: string
          p_institution_id: string
          p_user_id: string
        }
        Returns: Json
      }
      free_pilot_legacy_followup_metrics: {
        Args: {
          p_classroom_id: string
          p_user_id: string
          p_window_end: string
          p_window_start: string
        }
        Returns: Json
      }
      free_pilot_legacy_followup_resolve: {
        Args: {
          p_followup_ref: string
          p_request_id: string
          p_user_id: string
        }
        Returns: Json
      }
      free_pilot_legacy_growth_metrics: {
        Args: {
          p_classroom_id: string
          p_user_id: string
          p_window_end: string
        }
        Returns: Json
      }
      free_pilot_legacy_invite_accept: {
        Args: {
          p_consent_version: string
          p_notice_version: string
          p_request_id: string
          p_token_digest: string
          p_user_id: string
        }
        Returns: Json
      }
      free_pilot_legacy_learning_analysis: {
        Args: {
          p_classroom_id: string
          p_exam_ref: string
          p_game: string
          p_member_ref: string
          p_user_id: string
          p_window_end: string
        }
        Returns: Json
      }
      free_pilot_legacy_manager_transfer: {
        Args: {
          p_new_manager_member_ref: string
          p_request_id: string
          p_user_id: string
        }
        Returns: Json
      }
      free_pilot_legacy_program_members: {
        Args: {
          p_classroom_id: string
          p_user_id: string
          p_window_end: string
          p_window_start: string
        }
        Returns: Json
      }
      free_pilot_legacy_program_publish: {
        Args: { p_program_ref: string; p_request_id: string; p_user_id: string }
        Returns: Json
      }
      free_pilot_legacy_program_review: {
        Args: {
          p_note: string
          p_program_ref: string
          p_request_id: string
          p_teacher_result: string
          p_user_id: string
        }
        Returns: Json
      }
      free_pilot_legacy_program_update: {
        Args: {
          p_daily_minute_limit: number
          p_items: Json
          p_program_ref: string
          p_request_id: string
          p_user_id: string
          p_week_start: string
        }
        Returns: Json
      }
      free_pilot_legacy_support_grant: {
        Args: {
          p_duration_minutes: number
          p_reason: string
          p_request_id: string
          p_user_id: string
        }
        Returns: Json
      }
      free_pilot_legacy_support_read: {
        Args: { p_user_id: string }
        Returns: Json
      }
      free_pilot_legacy_tracking_directory: {
        Args: { p_user_id: string }
        Returns: Json
      }
      fsrs_review_transition: {
        Args: {
          p_difficulty: number
          p_lapses: number
          p_last_review: string
          p_learning_steps: number
          p_rating: number
          p_reps: number
          p_reviewed_at: string
          p_stability: number
          p_state: number
        }
        Returns: Json
      }
      get_adaptive_diagnostic_question_v2: {
        Args: { p_session_id: string; p_user_id: string }
        Returns: Json
      }
      get_adaptive_diagnostic_question_v3: {
        Args: { p_session_id: string; p_user_id: string }
        Returns: Json
      }
      get_content_governance_enforcement: {
        Args: { p_user_id: string }
        Returns: Json
      }
      get_institution_classroom_followup_metrics: {
        Args: {
          p_classroom_id: string
          p_user_id: string
          p_window_end: string
          p_window_start: string
        }
        Returns: Json
      }
      get_institution_classroom_followup_metrics_v2: {
        Args: {
          p_classroom_id: string
          p_display_exam_ref: string
          p_game: string
          p_user_id: string
          p_window_end: string
          p_window_start: string
        }
        Returns: Json
      }
      get_institution_classroom_growth_metrics:
        | {
            Args: {
              p_classroom_id: string
              p_user_id: string
              p_window_end: string
            }
            Returns: Json
          }
        | {
            Args: {
              p_classroom_id: string
              p_taxonomy_version: string
              p_user_id: string
              p_window_end: string
            }
            Returns: Json
          }
      get_institution_classroom_growth_metrics_v2: {
        Args: {
          p_classroom_id: string
          p_display_exam_ref: string
          p_game: string
          p_user_id: string
          p_window_end: string
        }
        Returns: Json
      }
      get_institution_classroom_published_program_members: {
        Args: {
          p_classroom_id: string
          p_user_id: string
          p_window_end: string
          p_window_start: string
        }
        Returns: Json
      }
      get_institution_classroom_published_program_members_v2: {
        Args: {
          p_classroom_id: string
          p_display_exam_ref: string
          p_game: string
          p_user_id: string
          p_window_end: string
          p_window_start: string
        }
        Returns: Json
      }
      get_institution_student_diagnostic_sources: {
        Args: {
          p_classroom_id: string
          p_display_exam_ref: string
          p_game: string
          p_member_ref: string
          p_user_id: string
          p_window_end: string
        }
        Returns: Json
      }
      get_institution_student_followups: {
        Args: {
          p_classroom_id: string
          p_member_ref: string
          p_user_id: string
        }
        Returns: Json
      }
      get_institution_student_learning_analysis: {
        Args: {
          p_classroom_id: string
          p_exam_ref: string
          p_game: string
          p_member_ref: string
          p_user_id: string
          p_window_end: string
        }
        Returns: Json
      }
      get_institution_student_learning_analysis_v2: {
        Args: {
          p_classroom_id: string
          p_display_exam_ref: string
          p_game: string
          p_member_ref: string
          p_user_id: string
          p_window_end: string
        }
        Returns: Json
      }
      get_institution_student_program_history: {
        Args: {
          p_classroom_id: string
          p_member_ref: string
          p_user_id: string
        }
        Returns: Json
      }
      get_institution_student_program_history_v2: {
        Args: {
          p_classroom_id: string
          p_display_exam_ref: string
          p_game: string
          p_member_ref: string
          p_user_id: string
        }
        Returns: Json
      }
      get_institution_student_reports: {
        Args: {
          p_classroom_id: string
          p_member_ref: string
          p_user_id: string
        }
        Returns: Json
      }
      get_institution_student_reports_v2: {
        Args: {
          p_classroom_id: string
          p_display_exam_ref: string
          p_game: string
          p_member_ref: string
          p_user_id: string
        }
        Returns: Json
      }
      get_institution_support_directory: {
        Args: { p_admin_user_id: string; p_institution_id: string }
        Returns: Json
      }
      get_institution_tracking_directory: {
        Args: { p_user_id: string }
        Returns: Json
      }
      get_measurement_context: { Args: { p_user_id: string }; Returns: Json }
      get_my_assistance_policy: { Args: { p_user_id: string }; Returns: Json }
      get_my_classroom_bilge_tahta_access: {
        Args: {
          p_classroom_id: string
          p_institution_id: string
          p_user_id: string
        }
        Returns: Json
      }
      get_my_classroom_exam_mode: {
        Args: {
          p_classroom_id: string
          p_institution_id: string
          p_user_id: string
        }
        Returns: Json
      }
      get_my_institution_operation_events: {
        Args: { p_limit?: number; p_user_id: string }
        Returns: Json
      }
      get_my_institution_role_directory: {
        Args: { p_user_id: string }
        Returns: Json
      }
      get_my_institution_study_programs: {
        Args: { p_as_of_date: string; p_user_id: string }
        Returns: Json
      }
      get_my_institution_support_access: {
        Args: { p_user_id: string }
        Returns: Json
      }
      get_my_paper_study_pack: {
        Args: { p_pack_id: string; p_user_id: string }
        Returns: Json
      }
      get_my_pilot_institution: { Args: { p_user_id: string }; Returns: Json }
      get_my_question_appeals: { Args: { p_user_id: string }; Returns: Json }
      get_my_question_result_corrections: {
        Args: { p_user_id: string }
        Returns: Json
      }
      get_my_teacher_assignment: {
        Args: { p_assignment_id: string; p_user_id: string }
        Returns: Json
      }
      get_my_teacher_assignments: { Args: { p_user_id: string }; Returns: Json }
      get_my_teacher_classroom_memberships: {
        Args: { p_user_id: string }
        Returns: Json
      }
      get_my_teacher_classroom_overview: {
        Args: { p_classroom_id: string; p_user_id: string }
        Returns: Json
      }
      get_my_teacher_classrooms: { Args: { p_user_id: string }; Returns: Json }
      get_my_tyt_social_exam_policy: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      get_my_weekly_learning_league: {
        Args: { p_user_id: string }
        Returns: Json
      }
      get_my_weekly_learning_spotlights: {
        Args: { p_user_id: string }
        Returns: Json
      }
      get_my_weekly_team_boss: { Args: { p_user_id: string }; Returns: Json }
      get_next_question_quality_mission: {
        Args: {
          p_independence_key: string
          p_request_id: string
          p_user_id: string
        }
        Returns: Json
      }
      get_public_profile: {
        Args: { p_username: string; p_viewer_id?: string }
        Returns: {
          avatar_url: string
          correct_answers: number
          created_at: string
          current_streak: number
          id: string
          level: number
          level_name: string
          longest_streak: number
          relationship_status: string
          selected_avatar_decorations: string[]
          selected_nameplate: string
          total_questions: number
          total_xp: number
          username: string
        }[]
      }
      get_published_question_content_revision: {
        Args: { p_question_id: string; p_user_id: string }
        Returns: Json
      }
      get_question_appeal_queue: {
        Args: {
          p_cursor: string
          p_limit: number
          p_status: string
          p_user_id: string
        }
        Returns: Json
      }
      get_question_appeal_queue_v2: {
        Args: {
          p_cursor: string
          p_limit: number
          p_status: string
          p_user_id: string
        }
        Returns: Json
      }
      get_question_content_governance_queue: {
        Args: {
          p_cursor: string
          p_limit: number
          p_status: string
          p_user_id: string
        }
        Returns: Json
      }
      get_question_content_revision: {
        Args: { p_revision_id: string; p_user_id: string }
        Returns: Json
      }
      get_question_outcome_coverage: {
        Args: { p_user_id: string }
        Returns: Json
      }
      get_question_outcome_mapping_candidate_summary: {
        Args: { p_actor_user_id: string }
        Returns: Json
      }
      get_question_quality_appeal_counts: {
        Args: { p_limit: number; p_user_id: string }
        Returns: Json
      }
      get_question_quality_case_evidence: {
        Args: { p_actor_id: string; p_case_id: string }
        Returns: Json
      }
      get_question_revision_retirement_review: {
        Args: { p_revision_id: string; p_user_id: string }
        Returns: Json
      }
      get_question_revision_source_review: {
        Args: { p_revision_id: string; p_user_id: string }
        Returns: Json
      }
      get_social_discovery_pilot_context: {
        Args: { p_session_id?: string; p_user_id: string }
        Returns: Json
      }
      get_tyt_social_preparation_context: {
        Args: { p_user_id: string }
        Returns: Json
      }
      get_tyt_social_preparation_pool: {
        Args: { p_actor_user_id: string; p_pool_id: string }
        Returns: Json
      }
      get_tyt_social_release_operations: {
        Args: {
          p_actor_user_id: string
          p_cursor?: string
          p_limit?: number
          p_state?: string
        }
        Returns: Json
      }
      get_tyt_social_reviewed_pool_preflight: {
        Args: {
          p_actor_user_id: string
          p_items: Json
          p_policy_version: string
        }
        Returns: Json
      }
      get_verified_attempt_question_snapshots: {
        Args: {
          p_attempt_id: string
          p_require_active: boolean
          p_user_id: string
        }
        Returns: Json
      }
      get_verified_exam_strategy_evidence: {
        Args: { p_attempt_id: string; p_user_id: string }
        Returns: Json
      }
      grant_multiplayer_stats: {
        Args: { p_first_place: boolean; p_room_id: string; p_user_id: string }
        Returns: Json
      }
      grant_my_institution_support_access: {
        Args: {
          p_duration_minutes: number
          p_reason: string
          p_request_id: string
          p_user_id: string
        }
        Returns: Json
      }
      hard_delete_expired_users: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      has_any_role: { Args: { p_user_id: string }; Returns: boolean }
      has_permission: {
        Args: { p_permission: string; p_user_id: string }
        Returns: boolean
      }
      immutable_unaccent: { Args: { "": string }; Returns: string }
      increment_coins: {
        Args: { p_amount: number; p_user_id: string }
        Returns: undefined
      }
      increment_question_stats: {
        Args: { answered_inc?: number; correct_inc?: number; q_id: string }
        Returns: undefined
      }
      increment_xp: {
        Args: {
          p_amount: number
          p_reason?: string
          p_reference_id?: string
          p_user_id: string
        }
        Returns: undefined
      }
      institution_member_has_permission: {
        Args: {
          p_institution_id: string
          p_permission: string
          p_user_id: string
        }
        Returns: boolean
      }
      institution_pilot_active_institution: {
        Args: { p_user_id: string }
        Returns: string
      }
      institution_pilot_assert_operational_actor: {
        Args: { p_user_id: string }
        Returns: string
      }
      institution_pilot_has_role: {
        Args: { p_institution_id: string; p_roles: string[]; p_user_id: string }
        Returns: boolean
      }
      institution_pilot_is_operational: {
        Args: { p_institution_id: string }
        Returns: boolean
      }
      institution_pilot_is_platform_admin: {
        Args: { p_user_id: string }
        Returns: boolean
      }
      institution_pilot_payload_hash: {
        Args: { p_payload: Json }
        Returns: string
      }
      institution_program_start_target: {
        Args: {
          p_exam_ref: string
          p_game: string
          p_outcome_code: string
          p_task_type: string
          p_taxonomy_version: string
        }
        Returns: Json
      }
      institution_rpc_actor_has_aal2: {
        Args: { p_actor_user_id: string }
        Returns: boolean
      }
      institution_scope_capability_snapshot: {
        Args: {
          p_display_exam_ref: string
          p_game: string
          p_required_capability: string
        }
        Returns: Json
      }
      institution_scope_integrity_is_clean: {
        Args: { p_integrity: Json }
        Returns: boolean
      }
      institution_study_program_completion_ready: {
        Args: { p_program_id: string }
        Returns: boolean
      }
      institution_study_program_review_evidence: {
        Args: { p_program_id: string }
        Returns: Json
      }
      institution_study_program_review_ready: {
        Args: { p_program_id: string; p_review_day: string }
        Returns: boolean
      }
      institution_support_has_access: {
        Args: { p_admin_user_id: string; p_institution_id: string }
        Returns: boolean
      }
      is_disposable_email: { Args: { p_email: string }; Returns: boolean }
      issue_paper_study_pack: {
        Args: { p_plan_id: string; p_request_id: string; p_user_id: string }
        Returns: Json
      }
      issue_teacher_classroom_invite: {
        Args: {
          p_classroom_id: string
          p_expires_at: string
          p_max_uses: number
          p_request_id: string
          p_token_digest: string
          p_user_id: string
        }
        Returns: Json
      }
      issue_verified_attempt: {
        Args: {
          p_duration_sec: number
          p_game: string
          p_mode: string
          p_question_ids: string[]
          p_user_id: string
        }
        Returns: Json
      }
      issue_verified_exam_attempt: {
        Args: {
          p_blueprint_version: string
          p_duration_sec: number
          p_exam_ref: string
          p_game: string
          p_items: Json
          p_planned_duration_sec: number
          p_request_id: string
          p_user_id: string
        }
        Returns: Json
      }
      issue_verified_tyt_social_attempt: {
        Args: {
          p_duration_sec: number
          p_mode: string
          p_question_ids: string[]
          p_request_id: string
          p_user_id: string
        }
        Returns: Json
      }
      issue_verified_tyt_social_attempt_for_epoch: {
        Args: {
          p_duration_sec: number
          p_expected_policy_version: string
          p_expected_selection_event_id: string
          p_mode: string
          p_question_ids: string[]
          p_request_id: string
          p_user_id: string
        }
        Returns: Json
      }
      issue_verified_tyt_social_attempt_with_event: {
        Args: {
          p_artifact_kind: string
          p_duration_sec: number
          p_mode: string
          p_policy_version: string
          p_question_ids: string[]
          p_request_id: string
          p_selection_event_id: string
          p_source_plan_id: string
          p_user_id: string
        }
        Returns: Json
      }
      issue_verified_tyt_social_exam_attempt: {
        Args: {
          p_blueprint_version: string
          p_duration_sec: number
          p_items: Json
          p_planned_duration_sec: number
          p_request_id: string
          p_user_id: string
        }
        Returns: Json
      }
      issue_verified_tyt_social_exam_attempt_for_epoch: {
        Args: {
          p_blueprint_version: string
          p_duration_sec: number
          p_expected_policy_version: string
          p_expected_selection_event_id: string
          p_items: Json
          p_planned_duration_sec: number
          p_request_id: string
          p_user_id: string
        }
        Returns: Json
      }
      issue_verified_tyt_social_plan_attempt: {
        Args: {
          p_duration_sec: number
          p_mode: string
          p_plan_id: string
          p_request_id: string
          p_user_id: string
        }
        Returns: Json
      }
      issue_verified_tyt_social_section_attempt: {
        Args: {
          p_duration_sec: number
          p_question_ids: string[]
          p_request_id: string
          p_user_id: string
        }
        Returns: Json
      }
      legacy_error_report_intake_enabled: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      list_pilot_institutions: { Args: { p_user_id: string }; Returns: Json }
      list_question_outcome_mapping_candidates: {
        Args: {
          p_actor_user_id: string
          p_candidate_kind: string
          p_limit: number
          p_offset: number
          p_status: string
        }
        Returns: Json
      }
      list_released_institution_scopes: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      lock_question_quality_mission_answer: {
        Args: {
          p_mission_id: string
          p_request_id: string
          p_selected_answer_index: number
          p_user_id: string
        }
        Returns: Json
      }
      lock_question_revision_outcome_scope: {
        Args: { p_revision_id: string }
        Returns: undefined
      }
      lock_question_revision_validation_run: {
        Args: { p_revision_id: string }
        Returns: undefined
      }
      materialize_question_revision_psychometrics: {
        Args: {
          p_request_id: string
          p_revision_id: string
          p_user_id: string
          p_window_end: string
          p_window_start: string
        }
        Returns: Json
      }
      materialize_verified_attempt_mastery: {
        Args: { p_attempt_id: string }
        Returns: undefined
      }
      measurement_feedback_blocked: {
        Args: { p_question_id: string; p_user_id: string }
        Returns: boolean
      }
      measurement_form_ready: { Args: { p_form_id: string }; Returns: boolean }
      measurement_public_session: {
        Args: { p_session_id: string; p_user_id: string }
        Returns: Json
      }
      mutate_admin_homepage: {
        Args: {
          p_operation: string
          p_payload: Json
          p_request_id: string
          p_user_id: string
        }
        Returns: Json
      }
      open_institution_student_followup: {
        Args: {
          p_classroom_id: string
          p_member_ref: string
          p_note: string
          p_reason_code: string
          p_request_id: string
          p_user_id: string
        }
        Returns: Json
      }
      prepare_tyt_social_exam_role: {
        Args: {
          p_actor_user_id: string
          p_exam_role: string
          p_rationale: string
          p_request_id: string
          p_revision_id: string
        }
        Returns: Json
      }
      prepare_tyt_social_reviewed_pool: {
        Args: {
          p_actor_user_id: string
          p_exam_year: number
          p_pins: Json
          p_policy_version: string
          p_rationale: string
          p_request_id: string
        }
        Returns: Json
      }
      preview_expired_account_retention: {
        Args: { p_batch_size?: number }
        Returns: Json
      }
      preview_institution_study_program_review: {
        Args: { p_program_ref: string; p_user_id: string }
        Returns: Json
      }
      preview_question_difficulty_reclassification: {
        Args: { p_items: Json; p_user_id: string }
        Returns: Json
      }
      preview_teacher_classroom_invite: {
        Args: { p_token_digest: string; p_user_id: string }
        Returns: Json
      }
      preview_tyt_social_candidate_policy_retention: {
        Args: { p_user_id: string }
        Returns: Json
      }
      provision_free_pilot_institution: {
        Args: {
          p_approval_ref: string
          p_manager_user_id: string
          p_name: string
          p_request_id: string
          p_staff_limit: number
          p_student_limit: number
          p_trial_days: number
          p_user_id: string
        }
        Returns: Json
      }
      provision_pilot_institution: {
        Args: {
          p_manager_user_id: string
          p_name: string
          p_request_id: string
          p_user_id: string
        }
        Returns: Json
      }
      prune_institution_request_ledgers: {
        Args: { p_cutoff: string }
        Returns: Json
      }
      publish_institution_study_program: {
        Args: { p_program_ref: string; p_request_id: string; p_user_id: string }
        Returns: Json
      }
      publish_question_content_revision: {
        Args: { p_request_id: string; p_revision_id: string; p_user_id: string }
        Returns: Json
      }
      publish_question_content_revision_by_authority: {
        Args: {
          p_rationale: string
          p_request_id: string
          p_revision_id: string
          p_user_id: string
        }
        Returns: Json
      }
      publish_question_difficulty_reclassification: {
        Args: {
          p_base_revision_id: string
          p_difficulty: number
          p_grading_sha256: string
          p_question_id: string
          p_rationale: string
          p_request_id: string
          p_rubric_version: string
          p_user_id: string
        }
        Returns: Json
      }
      publish_question_minor_text_correction: {
        Args: {
          p_base_revision_id: string
          p_content: Json
          p_question_id: string
          p_request_id: string
          p_user_id: string
        }
        Returns: Json
      }
      publish_question_turkish_restoration: {
        Args: {
          p_base_revision_id: string
          p_content: Json
          p_question_id: string
          p_request_id: string
          p_user_id: string
        }
        Returns: Json
      }
      publish_teacher_assignment: {
        Args: {
          p_available_at: string
          p_classroom_id: string
          p_due_at: string
          p_items: Json
          p_request_id: string
          p_title: string
          p_user_id: string
        }
        Returns: Json
      }
      purchase_avatar_decoration: {
        Args: { p_cost: number; p_decoration_id: string; p_user_id: string }
        Returns: {
          new_balance: number
          new_owned: string[]
        }[]
      }
      purchase_background: {
        Args: { p_background_id: string; p_cost: number; p_user_id: string }
        Returns: {
          new_balance: number
          new_owned: string[]
        }[]
      }
      purchase_cosmetic_badge: {
        Args: { p_badge_id: string; p_cost: number; p_user_id: string }
        Returns: {
          new_balance: number
          new_owned: string[]
        }[]
      }
      purchase_frame: {
        Args: { p_cost: number; p_frame_id: string; p_user_id: string }
        Returns: {
          new_balance: number
          new_owned: string[]
        }[]
      }
      purchase_nameplate: {
        Args: { p_cost: number; p_nameplate_id: string; p_user_id: string }
        Returns: {
          new_balance: number
          new_owned: string[]
        }[]
      }
      quarantine_question_content: {
        Args: {
          p_question_id: string
          p_reason: string
          p_request_id: string
          p_user_id: string
        }
        Returns: Json
      }
      question_active_outcome_mapping_valid: {
        Args: { p_question_id: string }
        Returns: boolean
      }
      question_ai_preparation_declaration_valid: {
        Args: { p: Json }
        Returns: boolean
      }
      question_content_basic_guard: {
        Args: { p_content: Json; p_game: string }
        Returns: boolean
      }
      question_content_basic_guard_for_exam: {
        Args: { p_content: Json; p_exam_ref: string; p_game: string }
        Returns: boolean
      }
      question_difficulty_reclassification_blocker: {
        Args: {
          p_base_revision_id: string
          p_difficulty: number
          p_question_id: string
        }
        Returns: string
      }
      question_minor_text_correction_case_fold: {
        Args: { p_text: string }
        Returns: string
      }
      question_minor_text_correction_case_mask: {
        Args: { p_text: string }
        Returns: string
      }
      question_minor_text_correction_clean_digits: {
        Args: { p_text: string }
        Returns: string
      }
      question_minor_text_correction_letters_compatible: {
        Args: { p_new: string; p_old: string }
        Returns: boolean
      }
      question_minor_text_correction_negation_count: {
        Args: { p_text: string }
        Returns: number
      }
      question_minor_text_correction_restoration_ok: {
        Args: { p_new: string; p_old: string }
        Returns: boolean
      }
      question_minor_text_correction_roman_tokens: {
        Args: { p_text: string }
        Returns: string[]
      }
      question_minor_text_correction_skeleton: {
        Args: { p_text: string }
        Returns: string
      }
      question_minor_text_correction_verify: {
        Args: { p_new: Json; p_old: Json }
        Returns: Json
      }
      question_minor_text_correction_verify_string: {
        Args: {
          p_field: string
          p_max_char_delta: number
          p_max_word_diff: number
          p_new: string
          p_old: string
        }
        Returns: Json
      }
      question_outcome_mapping_actor_has_aal2: {
        Args: { p_actor_user_id: string }
        Returns: boolean
      }
      question_outcome_mapping_candidate_snapshot: {
        Args: Record<PropertyKey, never>
        Returns: {
          base_revision_id: string
          candidate_count: number
          candidate_kind: string
          candidate_set_sha256: string
          content_sha256: string
          evidence_sha256: string
          proposed_outcome_id: string
          question_id: string
          scope_category: string
          scope_exam_ref: string
          scope_game: string
        }[]
      }
      question_outcome_scope_valid: {
        Args: { p_outcome_id: string; p_question_id: string }
        Returns: boolean
      }
      question_quality_correction_fingerprint: {
        Args: {
          p_correction_text: string
          p_proposed_answer_index: number
          p_reason_code: string
        }
        Returns: string
      }
      question_retirement_evidence_valid: {
        Args: { p_evidence: Json; p_revision_id: string }
        Returns: boolean
      }
      question_retirement_fingerprint: {
        Args: { p_revision_id: string }
        Returns: string
      }
      question_revision_outcomes_valid: {
        Args: { p_revision_id: string }
        Returns: boolean
      }
      question_revision_retirement_review_ready: {
        Args: { p_revision_id: string }
        Returns: boolean
      }
      question_revision_single_review_ready: {
        Args: { p_revision_id: string }
        Returns: boolean
      }
      question_revision_validation_metadata_hash: {
        Args: { p_revision_id: string }
        Returns: string
      }
      question_revision_validation_pair_valid: {
        Args: {
          p_audit: string
          p_decision: string
          p_exam: string
          p_game: string
        }
        Returns: boolean
      }
      question_revision_validation_policy: {
        Args: { p_revision_id: string }
        Returns: string
      }
      question_revision_validation_run_complete: {
        Args: {
          b: Omit<
            Database["public"]["Tables"]["question_validation_revision_policies"]["Row"],
            Database["public"]["Tables"]["question_validation_revision_policies"]["ComputedFields"]
          >
        }
        Returns: boolean
      }
      question_source_curriculum_binding_valid: {
        Args: { p_report: Json; p_revision_id: string }
        Returns: boolean
      }
      question_source_exception_allowances: {
        Args: { p: Json; p_report: Json; p_revision_id: string }
        Returns: Json
      }
      question_source_exception_keys: {
        Args: { keys: string[]; p: Json }
        Returns: boolean
      }
      question_source_exception_supported: {
        Args: { c: Json; s: Json }
        Returns: boolean
      }
      question_source_report_evidence_valid: {
        Args: { p_exception: Json; p_report: Json; p_revision_id: string }
        Returns: boolean
      }
      question_source_report_valid: {
        Args: { p_report: Json; p_revision_id: string }
        Returns: boolean
      }
      question_source_review_actor_valid: {
        Args: { p_review_id: string; p_revision_id: string }
        Returns: boolean
      }
      question_source_review_fingerprint: {
        Args: { p_revision_id: string }
        Returns: string
      }
      question_turkish_restoration_fold: {
        Args: { p_text: string }
        Returns: string
      }
      question_turkish_restoration_string: {
        Args: { p_new: string; p_old: string }
        Returns: string[]
      }
      question_turkish_restoration_words: {
        Args: { p_new: Json; p_old: Json }
        Returns: string[]
      }
      read_canonical_curriculum_catalog: {
        Args: { p_exam_ref: string; p_game: string; p_taxonomy_version: string }
        Returns: Json
      }
      read_canonical_mastery_context: {
        Args: {
          p_exam_ref: string
          p_game: string
          p_taxonomy_version: string
          p_user_id: string
        }
        Returns: Json
      }
      read_tyt_social_learning_snapshot: {
        Args: { p_question_ids?: string[]; p_user_id: string }
        Returns: Json
      }
      read_tyt_social_mastery_outcome_state: {
        Args: { p_user_id: string }
        Returns: {
          attempts: number
          careless_annotations: number
          correct_attempts: number
          delayed_correct: number
          difficulty_weighted_earned: number
          difficulty_weighted_possible: number
          fast_wrong: number
          guess_annotations: number
          hint_stage_sum: number
          hinted_attempts: number
          last_answered_at: string
          outcome_id: string
          timed_attempts: number
          total_time_sec: number
          v2_attempts: number
          verified_evidence_days: number
          weighted_earned: number
          weighted_possible: number
        }[]
      }
      rebuild_review_card: {
        Args: { p_question_id: string; p_user_id: string }
        Returns: undefined
      }
      record_adaptive_diagnostic_answer: {
        Args: {
          p_is_correct: boolean
          p_next_question_id: string
          p_question_id: string
          p_request_id: string
          p_response_time_ms: number
          p_session_id: string
          p_user_id: string
        }
        Returns: Json
      }
      record_adaptive_diagnostic_answer_v2: {
        Args: {
          p_next_question_id: string
          p_question_id: string
          p_request_id: string
          p_response_time_ms: number
          p_selected_option: number
          p_session_id: string
          p_user_id: string
        }
        Returns: Json
      }
      record_adaptive_diagnostic_answer_v3: {
        Args: {
          p_next_question_id: string
          p_question_id: string
          p_request_id: string
          p_response_time_ms: number
          p_selected_option: number
          p_session_id: string
          p_user_id: string
        }
        Returns: Json
      }
      record_measurement_event: {
        Args: {
          p_action: string
          p_assistance_used: boolean
          p_interrupted: boolean
          p_position: number
          p_render_ok: boolean
          p_render_version: string
          p_request_id: string
          p_selected_option: number
          p_session_id: string
          p_user_id: string
        }
        Returns: Json
      }
      record_question_quality_consensus: {
        Args: {
          p_actor_id: string
          p_case_id: string
          p_policy_version: string
          p_request_id: string
        }
        Returns: Json
      }
      record_question_quality_external_proof: {
        Args: {
          p_actor_id: string
          p_case_id: string
          p_direction: string
          p_evidence: Json
          p_proof_kind: string
          p_request_id: string
        }
        Returns: Json
      }
      record_question_reveal: {
        Args: { p_attempt_id: string; p_question_id: string; p_user_id: string }
        Returns: boolean
      }
      record_social_discovery_pilot_answer: {
        Args: {
          p_expected_answered_count: number
          p_next_question_id: string
          p_question_id: string
          p_request_id: string
          p_response_time_ms: number
          p_selected_option: number
          p_session_id: string
          p_user_id: string
        }
        Returns: Json
      }
      record_verified_exam_exposure: {
        Args: {
          p_attempt_id: string
          p_experiment_key: string
          p_request_id: string
          p_revision: number
          p_user_id: string
        }
        Returns: Json
      }
      record_verified_exam_strategy_event: {
        Args: {
          p_attempt_id: string
          p_client_event_id: string
          p_event_type: string
          p_position: number
          p_sequence: number
          p_user_id: string
        }
        Returns: Json
      }
      record_verified_hint_event: {
        Args: {
          p_attempt_id: string
          p_question_id: string
          p_stage: number
          p_user_id: string
        }
        Returns: Json
      }
      reject_question_outcome_mapping_candidate: {
        Args: {
          p_actor_user_id: string
          p_candidate_id: string
          p_rationale: string
          p_request_id: string
        }
        Returns: Json
      }
      release_tyt_social_mastery_scope: {
        Args: {
          p_actor_user_id: string
          p_expected_active_question_count: number
          p_expected_source_evidence_sha256: string
          p_request_id: string
        }
        Returns: Json
      }
      release_tyt_social_preparation_pool: {
        Args: {
          p_actor_user_id: string
          p_manifest_sha256: string
          p_pool_id: string
          p_rationale: string
          p_request_id: string
        }
        Returns: Json
      }
      remove_pilot_institution_teacher: {
        Args: {
          p_institution_id: string
          p_member_ref: string
          p_request_id: string
          p_user_id: string
        }
        Returns: Json
      }
      remove_teacher_classroom_member: {
        Args: {
          p_classroom_id: string
          p_member_ref: string
          p_request_id: string
          p_user_id: string
        }
        Returns: Json
      }
      request_friendship: {
        Args: { p_requester: string; p_target: string }
        Returns: string
      }
      require_released_adaptive_diagnostic_blueprint: {
        Args: {
          p_blueprint_version?: string
          p_display_exam_ref: string
          p_game: string
          p_verify_integrity?: boolean
        }
        Returns: {
          blueprint_version: string
          candidate_gate_version: string
          capability_status: string
          created_at: string
          display_exam_ref: string
          game: string
          max_per_outcome: number
          outcome_count: number
          policy_version: string
          question_count: number
          question_exam_ref: string | null
          released_at: string | null
          requires_revision_snapshot: boolean
          taxonomy_version: string
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "adaptive_diagnostic_blueprints"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      resolve_adaptive_diagnostic_question: {
        Args: { p_question_id: string }
        Returns: {
          difficulty: number
          outcome_id: string
        }[]
      }
      resolve_adaptive_diagnostic_question_v3: {
        Args: {
          p_display_exam_ref: string
          p_game: string
          p_question_exam_ref: string
          p_question_id: string
          p_taxonomy_version: string
        }
        Returns: {
          difficulty: number
          outcome_id: string
        }[]
      }
      resolve_current_tyt_social_candidate_policy: {
        Args: Record<PropertyKey, never>
        Returns: {
          created_at: string
          display_exam_ref: string
          game: string
          official_source_url: string
          policy_version: string
          question_exam_ref: string
          released_at: string | null
          rules: NonNullable<Json>
          rules_sha256: string
          status: string
          taxonomy_version: string
          valid_from: string
          valid_until: string | null
        }[]
        SetofOptions: {
          from: "*"
          to: "exam_candidate_policy_versions"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      resolve_institution_student_followup: {
        Args: {
          p_followup_ref: string
          p_request_id: string
          p_user_id: string
        }
        Returns: Json
      }
      resolve_question_appeal: {
        Args: {
          p_appeal_id: string
          p_internal_note: string
          p_public_message: string
          p_request_id: string
          p_status: string
          p_user_id: string
        }
        Returns: Json
      }
      resolve_question_curriculum_validation_scope: {
        Args: { p_game: string; p_question_exam_ref: string }
        Returns: {
          display_exam_ref: string
          release_status: string
          taxonomy_version: string
        }[]
      }
      resolve_released_curriculum_scope: {
        Args: { p_display_exam_ref: string; p_game: string }
        Returns: Json
      }
      resolve_released_diagnostic_scope: {
        Args: { p_display_exam_ref: string; p_game: string }
        Returns: Json
      }
      resolve_released_institution_scope: {
        Args: { p_display_exam_ref: string; p_game: string }
        Returns: Json
      }
      resolve_tyt_social_exam_policy_for_user: {
        Args: { p_user_id: string }
        Returns: Json
      }
      resolve_tyt_social_mastery_read_context: {
        Args: { p_user_id: string }
        Returns: Json
      }
      review_institution_study_program: {
        Args: {
          p_note: string
          p_program_ref: string
          p_request_id: string
          p_teacher_result: string
          p_user_id: string
        }
        Returns: Json
      }
      review_question_content_revision: {
        Args: {
          p_decision: string
          p_rationale: string
          p_request_id: string
          p_revision_id: string
          p_stage: number
          p_user_id: string
        }
        Returns: Json
      }
      review_tyt_social_exam_role: {
        Args: {
          p_actor_user_id: string
          p_candidate_id: string
          p_decision: string
          p_rationale: string
          p_request_id: string
          p_stage: number
        }
        Returns: Json
      }
      revoke_my_institution_support_access: {
        Args: { p_request_id: string; p_user_id: string }
        Returns: Json
      }
      revoke_teacher_classroom_invite: {
        Args: { p_invite_ref: string; p_request_id: string; p_user_id: string }
        Returns: Json
      }
      search_profiles: {
        Args: { exclude_id?: string; q: string; result_limit?: number }
        Returns: {
          avatar_url: string
          display_name: string
          id: string
          profile_viewable: boolean
          total_xp: number
          username: string
        }[]
      }
      search_profiles_admin: {
        Args: { q?: string; result_limit?: number; result_offset?: number }
        Returns: {
          avatar_url: string
          correct_answers: number
          created_at: string
          current_streak: number
          deleted_at: string
          display_name: string
          id: string
          level: number
          role: string
          total_count: number
          total_questions: number
          total_xp: number
          username: string
        }[]
      }
      search_questions: {
        Args: {
          active_filter?: boolean
          admin_view?: boolean
          category_filter?: string
          difficulty_filter?: number
          game_filter?: string
          result_limit?: number
          result_offset?: number
          search_q?: string
        }
        Returns: {
          category: string
          content: Json
          created_at: string
          difficulty: number
          exam_ref: string
          external_id: string
          game: string
          id: string
          is_active: boolean
          is_boss: boolean
          level_tag: string
          source: string
          subcategory: string
          times_answered: number
          times_correct: number
          topic: string
          total_count: number
        }[]
      }
      select_random_questions: {
        Args: {
          p_category?: string
          p_difficulty?: number
          p_exam_ref?: string
          p_exclude_ids?: string[]
          p_game: string
          p_limit?: number
        }
        Returns: {
          base_points: number | null
          category: string
          content: NonNullable<Json>
          created_at: string | null
          difficulty: number | null
          exam_ref: string | null
          external_id: string | null
          game: string
          id: string
          is_active: boolean | null
          is_boss: boolean | null
          level_tag: string | null
          published_revision_id: string | null
          source: string | null
          subcategory: string | null
          times_answered: number | null
          times_correct: number | null
          topic: string | null
          updated_at: string | null
        }[]
        SetofOptions: {
          from: "*"
          to: "questions"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      set_content_governance_enforcement: {
        Args: { p_enforced: boolean; p_request_id: string; p_user_id: string }
        Returns: Json
      }
      set_my_institution_manager_teacher_role: {
        Args: { p_enabled: boolean; p_request_id: string; p_user_id: string }
        Returns: Json
      }
      set_my_institution_role_assignment: {
        Args: {
          p_assigned: boolean
          p_member_ref: string
          p_request_id: string
          p_role_ref: string
          p_user_id: string
        }
        Returns: Json
      }
      set_my_tyt_social_exam_policy: {
        Args: {
          p_notice_version: string
          p_request_id: string
          p_variant: string
        }
        Returns: Json
      }
      set_pilot_institution_status: {
        Args: {
          p_institution_id: string
          p_reason: string
          p_request_id: string
          p_status: string
          p_user_id: string
        }
        Returns: Json
      }
      set_question_revision_outcomes: {
        Args: {
          p_outcomes: Json
          p_request_id: string
          p_revision_id: string
          p_user_id: string
        }
        Returns: Json
      }
      set_review_error_reason: {
        Args: {
          p_reason_code: string
          p_review_log_id: string
          p_user_id: string
        }
        Returns: undefined
      }
      set_teacher_classroom_bilge_tahta: {
        Args: {
          p_classroom_id: string
          p_enabled: boolean
          p_institution_id: string
          p_request_id: string
          p_user_id: string
        }
        Returns: Json
      }
      set_teacher_classroom_exam_mode: {
        Args: {
          p_classroom_id: string
          p_enabled: boolean
          p_institution_id: string
          p_request_id: string
          p_user_id: string
        }
        Returns: Json
      }
      set_weekly_learning_league_preference: {
        Args: { p_opted_in: boolean; p_request_id: string; p_user_id: string }
        Returns: Json
      }
      social_discovery_pilot_rows: {
        Args: { p_pack_id: string }
        Returns: Json
      }
      social_discovery_pilot_session_context: {
        Args: { p_session_id: string; p_user_id: string }
        Returns: Json
      }
      social_discovery_valid_content: {
        Args: { p_content: Json }
        Returns: boolean
      }
      soft_delete_user: { Args: { p_user_id: string }; Returns: undefined }
      spend_coins: {
        Args: { p_amount: number; p_user_id: string }
        Returns: undefined
      }
      start_adaptive_diagnostic: {
        Args: {
          p_first_question_id: string
          p_session_id: string
          p_user_id: string
        }
        Returns: Json
      }
      start_adaptive_diagnostic_v3: {
        Args: {
          p_display_exam_ref: string
          p_first_question_id: string
          p_game: string
          p_session_id: string
          p_user_id: string
        }
        Returns: Json
      }
      start_challenge_attempt: {
        Args: { p_challenge_id: string; p_user_id: string }
        Returns: Json
      }
      start_measurement: {
        Args: { p_form_id: string; p_request_id: string; p_user_id: string }
        Returns: Json
      }
      start_my_institution_study_program_item: {
        Args: {
          p_position: number
          p_program_ref: string
          p_request_id: string
          p_user_id: string
        }
        Returns: Json
      }
      start_social_discovery_pilot: {
        Args: {
          p_first_question_id: string
          p_pack_id: string
          p_session_id: string
          p_user_id: string
        }
        Returns: Json
      }
      start_verified_coach_session: {
        Args: {
          p_attempt_id: string
          p_question_id: string
          p_selected_option: number
          p_user_id: string
        }
        Returns: Json
      }
      start_verified_exam_attempt: {
        Args: { p_attempt_id: string; p_request_id: string; p_user_id: string }
        Returns: Json
      }
      submit_assigned_question_quality_mission: {
        Args: {
          p_confidence: number
          p_correction_text: string
          p_explanation: string
          p_mission_id: string
          p_proposed_answer_index: number
          p_reason_code: string
          p_request_id: string
          p_selected_answer_index: number
          p_user_id: string
          p_verdict: string
        }
        Returns: Json
      }
      submit_challenge_answer: {
        Args: { p_challenge_id: string; p_score: Json; p_user_id: string }
        Returns: Json
      }
      submit_paper_study_pack: {
        Args: {
          p_answers: Json
          p_pack_id: string
          p_request_id: string
          p_user_id: string
        }
        Returns: Json
      }
      submit_question_appeal: {
        Args: {
          p_description: string
          p_question_id: string
          p_reason: string
          p_request_id: string
          p_session_answer_id: string
          p_user_id: string
        }
        Returns: Json
      }
      submit_question_appeal_v2: {
        Args: {
          p_attempt_id: string
          p_description: string
          p_question_id: string
          p_reason: string
          p_request_id: string
          p_session_answer_id: string
          p_user_id: string
        }
        Returns: Json
      }
      submit_question_quality_claim: {
        Args: {
          p_appeal_id: string
          p_confidence: number
          p_correction_text: string
          p_explanation: string
          p_independence_key: string
          p_proposed_answer_index: number
          p_reason_code: string
          p_request_id: string
          p_solved_answer_index: number
          p_user_id: string
          p_verdict: string
        }
        Returns: Json
      }
      submit_teacher_assignment: {
        Args: {
          p_answers: Json
          p_assignment_id: string
          p_request_id: string
          p_user_id: string
        }
        Returns: Json
      }
      sweep_question_appeal_sla: { Args: { p_now: string }; Returns: Json }
      sync_institution_study_program_completion: {
        Args: { p_program_id: string }
        Returns: undefined
      }
      sync_taxonomy_auto_question_outcomes: {
        Args: {
          p_category: string
          p_exam_ref: string
          p_game: string
          p_is_active: boolean
          p_question_id: string
        }
        Returns: undefined
      }
      teacher_classroom_is_blocked: {
        Args: { p_first: string; p_second: string }
        Returns: boolean
      }
      teacher_classroom_is_teacher: {
        Args: { p_user_id: string }
        Returns: boolean
      }
      teacher_classroom_payload_hash: {
        Args: { p_payload: Json }
        Returns: string
      }
      teacher_classroom_safe_alias: {
        Args: { p_user_id: string }
        Returns: string
      }
      transfer_my_pilot_institution_manager: {
        Args: {
          p_new_manager_member_ref: string
          p_request_id: string
          p_user_id: string
        }
        Returns: Json
      }
      transfer_question_outcome_mapping_candidate: {
        Args: {
          p_actor_user_id: string
          p_candidate_id: string
          p_rationale: string
          p_request_id: string
          p_revision_id: string
        }
        Returns: Json
      }
      tyt_social_candidate_policy_integrity: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      tyt_social_combined_release_integrity: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      tyt_social_exam_role_compatible: {
        Args: { p_category: string; p_exam_role: string }
        Returns: boolean
      }
      tyt_social_learning_context_at: {
        Args: { p_at: string; p_user_id: string }
        Returns: Json
      }
      tyt_social_mastery_reader_integrity: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      tyt_social_mastery_reader_manifest_sha256: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      tyt_social_official_section_composer_integrity: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      tyt_social_official_section_composer_manifest_sha256: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      tyt_social_preparation_boundary_sha256: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      tyt_social_preparation_pins_valid: { Args: { p: Json }; Returns: boolean }
      tyt_social_preparation_policy_valid: {
        Args: { p_policy: string; p_year: number }
        Returns: boolean
      }
      tyt_social_preparation_pool_integrity: {
        Args: { p_pool_id: string }
        Returns: Json
      }
      tyt_social_preparation_variants_valid: {
        Args: { p_policy: string }
        Returns: boolean
      }
      tyt_social_revision_source_policy_ready: {
        Args: { p_revision_id: string }
        Returns: boolean
      }
      tyt_social_snapshot_boundary_integrity: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      tyt_social_snapshot_boundary_manifest_sha256: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      tyt_social_source_policy_integrity: {
        Args: {
          p_display_exam_ref: string
          p_game: string
          p_taxonomy_version: string
        }
        Returns: Json
      }
      update_institution_study_program_draft: {
        Args: {
          p_daily_minute_limit: number
          p_items: Json
          p_program_ref: string
          p_request_id: string
          p_user_id: string
          p_week_start: string
        }
        Returns: Json
      }
      update_my_institution_role: {
        Args: {
          p_description: string
          p_name: string
          p_permissions: string[]
          p_request_id: string
          p_role_ref: string
          p_user_id: string
        }
        Returns: Json
      }
      update_streak: { Args: { p_user_id: string }; Returns: undefined }
      validate_social_discovery_pack: {
        Args: { p_pack_id: string }
        Returns: undefined
      }
      verified_attempt_private_snapshot: {
        Args: { p_attempt_id: string }
        Returns: Json
      }
      verified_attempts_question_ids_valid: {
        Args: { p_question_ids: string[] }
        Returns: boolean
      }
      verified_coach_correct_option: {
        Args: { p_content: Json }
        Returns: number
      }
      verified_coach_option_count: {
        Args: { p_content: Json }
        Returns: number
      }
      verified_exam_private_snapshot: {
        Args: { p_attempt_id: string }
        Returns: Json
      }
      weekly_learning_league_week_start: {
        Args: { p_at: string }
        Returns: string
      }
      withdraw_question_content_revision: {
        Args: {
          p_rationale: string
          p_request_id: string
          p_revision_id: string
          p_user_id: string
        }
        Returns: Json
      }
      withdraw_teacher_classroom_membership: {
        Args: {
          p_classroom_id: string
          p_request_id: string
          p_user_id: string
        }
        Returns: Json
      }
    }
    Enums: {
      report_status: "pending" | "reviewed" | "resolved" | "rejected"
      report_type:
        | "wrong_answer"
        | "typo"
        | "unclear"
        | "duplicate"
        | "offensive"
        | "other"
      user_report_type:
        | "harassment"
        | "inappropriate"
        | "impersonation"
        | "spam"
        | "other"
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
      report_status: ["pending", "reviewed", "resolved", "rejected"],
      report_type: [
        "wrong_answer",
        "typo",
        "unclear",
        "duplicate",
        "offensive",
        "other",
      ],
      user_report_type: [
        "harassment",
        "inappropriate",
        "impersonation",
        "spam",
        "other",
      ],
    },
  },
} as const
