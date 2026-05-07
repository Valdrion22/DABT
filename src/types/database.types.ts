// Temporary fallback until Supabase CLI generation is run for the new project.
// Do not manually maintain this file long term. Replace it with:
// npx supabase gen types typescript --project-id lbudxgidollrmxjkvehu --schema public > src/types/database.types.ts

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

type GenericTable = {
  Row: Record<string, any>;
  Insert: Record<string, any>;
  Update: Record<string, any>;
  Relationships: any[];
};

type PublicTables = Record<string, GenericTable>;

export type Database = {
  __InternalSupabase: {
    PostgrestVersion: string;
  };
  public: {
    Tables: PublicTables;
    Views: Record<string, never>;
    Functions: Record<string, any>;
    Enums: Record<string, string>;
    CompositeTypes: Record<string, never>;
  };
};

export type Tables<
  PublicTableNameOrOptions extends string | { schema: string },
  TableName extends string = string,
> = Record<string, any>;

export type TablesInsert<
  PublicTableNameOrOptions extends string | { schema: string },
  TableName extends string = string,
> = Record<string, any>;

export type TablesUpdate<
  PublicTableNameOrOptions extends string | { schema: string },
  TableName extends string = string,
> = Record<string, any>;

export type Enums<
  PublicEnumNameOrOptions extends string | { schema: string },
  EnumName extends string = string,
> = string;
