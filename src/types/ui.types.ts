export type LoadingState = "idle" | "loading" | "success" | "error";

export interface SelectOption<TValue extends string = string> {
  label: string;
  value: TValue;
  disabled?: boolean;
}

export interface PageMeta {
  title: string;
  description?: string;
}
