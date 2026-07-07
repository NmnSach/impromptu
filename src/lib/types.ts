export type ToolKey =
  | "chatgpt"
  | "midjourney"
  | "claude"
  | "suno"
  | "runway"
  | "other";

export type ContentType =
  | "image"
  | "video"
  | "music"
  | "website"
  | "text"
  | "other";

export type PromptEventType = "view" | "save" | "use_click" | "purchase";

export type ActionState = {
  error?: string;
};

export interface Database {
  public: {
    Tables: {
      users: {
        Row: {
          id: string;
          username: string;
          display_name: string;
          is_creator: boolean;
          stripe_account_id: string | null;
          created_at: string;
        };
        Insert: {
          id: string;
          username: string;
          display_name: string;
          is_creator?: boolean;
          stripe_account_id?: string | null;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["users"]["Insert"]>;
      };
      prompts: {
        Row: {
          id: string;
          creator_id: string;
          title: string;
          body_text: string;
          description: string | null;
          tool: ToolKey;
          tool_other_label: string | null;
          content_type: ContentType;
          tags: string[];
          is_paid: boolean;
          price_cents: number | null;
          slug: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          creator_id: string;
          title: string;
          body_text: string;
          description?: string | null;
          tool: ToolKey;
          tool_other_label?: string | null;
          content_type: ContentType;
          tags?: string[];
          is_paid?: boolean;
          price_cents?: number | null;
          slug: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["prompts"]["Insert"]>;
      };
      collections: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          name: string;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["collections"]["Insert"]>;
      };
      saved_prompts: {
        Row: {
          id: string;
          user_id: string;
          prompt_id: string;
          collection_id: string | null;
          saved_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          prompt_id: string;
          collection_id?: string | null;
          saved_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["saved_prompts"]["Insert"]>;
      };
      purchases: {
        Row: {
          id: string;
          user_id: string;
          prompt_id: string;
          stripe_payment_intent_id: string;
          amount_cents: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          prompt_id: string;
          stripe_payment_intent_id: string;
          amount_cents: number;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["purchases"]["Insert"]>;
      };
      prompt_events: {
        Row: {
          id: string;
          prompt_id: string;
          event_type: PromptEventType;
          created_at: string;
        };
        Insert: {
          id?: string;
          prompt_id: string;
          event_type: PromptEventType;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["prompt_events"]["Insert"]>;
      };
    };
    Functions: {
      get_prompt_for_viewer: {
        Args: {
          prompt_slug: string;
          viewer_id?: string | null;
        };
        Returns: {
          id: string;
          creator_id: string;
          creator_name: string;
          title: string;
          body_text: string | null;
          preview_text: string | null;
          description: string | null;
          tool: ToolKey;
          tool_other_label: string | null;
          content_type: ContentType;
          tags: string[];
          is_paid: boolean;
          price_cents: number | null;
          slug: string;
          created_at: string;
          updated_at: string;
          is_unlocked: boolean;
        }[];
      };
    };
  };
}

export interface PromptViewModel {
  id: string;
  creator_id: string;
  creator_name: string;
  title: string;
  body_text: string | null;
  preview_text: string | null;
  description: string | null;
  tool: ToolKey;
  tool_other_label: string | null;
  content_type: ContentType;
  tags: string[];
  is_paid: boolean;
  price_cents: number | null;
  slug: string;
  created_at: string;
  updated_at: string;
  is_unlocked: boolean;
}
