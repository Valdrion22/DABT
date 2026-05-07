/**
 * Temporary compatibility export.
 * New code should import generated database types from "@/types/database.types"
 * and application types from "@/types".
 */

export type { Json, Database, Tables, TablesInsert, TablesUpdate, Enums } from "@/types/database.types";
export type { TypedSupabaseClient } from "./server";
