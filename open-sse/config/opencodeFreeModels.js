// OpenCode Free lane — single source for the CLI version fingerprint and the
// free-model catalogue gates. The live catalogue is
// GET https://opencode.ai/inference/v1/models (same payload as /zen/v1/models);
// a model is free when its id ends in "-free" or it is a known exception below.

// CLI version the free lane impersonates. Keep in sync with the installed
// OpenCode CLI release; the fingerprint tool definitions in
// utils/opencodeFingerprint.js were re-verified against this version.
export const OPENCODE_CLI_VERSION = "2.6.7";
export const OPENCODE_CLI_UA = `opencode/latest/${OPENCODE_CLI_VERSION}/cli`;

// Free models that don't use the "-free" id suffix.
export const KNOWN_FREE_OPENCODE_MODELS = ["big-pickle"];

// Upstream returns "Model is unavailable" for these ids — re-enable when fixed.
export const DEAD_FREE_OPENCODE_MODELS = new Set(["deepseek-v4-flash-free", "step-5-preview-free"]);

export function isFreeOpencodeModelId(id) {
  return (
    typeof id === "string" &&
    (id.endsWith("-free") || KNOWN_FREE_OPENCODE_MODELS.includes(id)) &&
    !DEAD_FREE_OPENCODE_MODELS.has(id)
  );
}
