/**
 * Hook categories. Editorial — no GitHub endpoint knows a repo belongs in
 * "Security & Guardrails", so this is curated in data/hooks.json.
 */
export const HOOK_CATEGORIES = [
  "Security & Guardrails",
  "Code Quality",
  "Observability",
  "Notifications & Sound",
  "Git & Version Control",
  "Context & Memory",
  "Cost & Model Routing",
  "Session & Workflow",
] as const;

export type HookCategory = (typeof HOOK_CATEGORIES)[number];

/**
 * The 31 Claude Code hook events, transcribed from
 * https://code.claude.com/docs/en/hooks — not from memory. Recent versions
 * added events (PostToolBatch, TeammateIdle, Elicitation) that are easy to miss.
 */
export type HookEvent =
  | "SessionStart"
  | "Setup"
  | "UserPromptSubmit"
  | "UserPromptExpansion"
  | "PreToolUse"
  | "PermissionRequest"
  | "PermissionDenied"
  | "PostToolUse"
  | "PostToolUseFailure"
  | "PostToolBatch"
  | "Notification"
  | "MessageDisplay"
  | "SubagentStart"
  | "SubagentStop"
  | "TaskCreated"
  | "TaskCompleted"
  | "Stop"
  | "StopFailure"
  | "TeammateIdle"
  | "InstructionsLoaded"
  | "ConfigChange"
  | "CwdChanged"
  | "DirectoryAdded"
  | "FileChanged"
  | "WorktreeCreate"
  | "WorktreeRemove"
  | "PreCompact"
  | "PostCompact"
  | "Elicitation"
  | "ElicitationResult"
  | "SessionEnd";

/** A single curated entry. Source of truth: data/hooks.json */
export interface RegistryHook {
  /** Stable unique id, kebab-case. Used as the React key. */
  slug: string;
  name: string;
  category: HookCategory;
  /** One editorial sentence, <= 140 chars. */
  description: string;
  /** "owner/name" */
  repo: string;
  /** A single hook, or a repo bundling many. */
  kind: "hook" | "collection";
  /** Only populated when confirmed from the repo's own README. Never guessed. */
  events?: HookEvent[];
  /** Optional subpath when the hook lives inside a larger repo. */
  path?: string;
}

/** A registry entry after GitHub enrichment. */
export interface EnrichedHook extends RegistryHook {
  url: string;
  /** null means enrichment was unavailable — "unknown", not zero. */
  stars: number | null;
  /** ISO date of the last push, or null when unavailable. */
  updatedAt: string | null;
  license: string | null;
  archived: boolean;
  /** true when GitHub enrichment failed for this entry. */
  stale: boolean;
}
