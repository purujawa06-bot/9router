import { OPENCODE_CONSOLE_OAUTH } from "../shared.js";
import { OPENCODE_CLI_UA } from "../../config/opencodeFreeModels.js";

export default {
  id: "opencode",
  priority: 40,
  hasFree: true,
  // The free lane now requires a real OpenCode Console credential (see
  // executors/opencode.js buildHeaders). Registering the device-flow OAuth
  // block lets any self-hosted user sign in with their own account from the
  // dashboard and have the session token refreshed automatically, instead
  // of depending on a token pasted from a local CLI install.
  hasOAuth: true,
  oauth: OPENCODE_CONSOLE_OAUTH,
  authModes: ["oauth"],
  alias: "oc",
  uiAlias: "oc",
  display: {
    name: "OpenCode Free",
    icon: "terminal",
    color: "#E87040",
    textIcon: "OC",
  },
  category: "free",
  noAuth: true,
  transport: {
    baseUrl: "https://opencode.ai",
    // Upstream free-tier gate rejects stream:false with 403 FreeTierError
    // (verified live). Force SSE upstream; chatCore converts back to JSON
    // for non-streaming clients via the existing forced-SSE path.
    forceStream: true,
    headers: {
      "x-opencode-client": "desktop",
    },
    noAuth: true,
    // Zen reasoning models reject multi-turn history whose assistant messages
    // carry no reasoning_content (400 missing_required_parameter), and the
    // response pipeline strips the field before it reaches the client, so the
    // echo can never come from the client. Inject a placeholder instead.
    reasoningInject: {
      scope: "all",
    },
    quirks: {
      // The Muse Spark lane only accepts tool_choice "auto"; 1.3 is retired
      // from the catalog but passthrough clients can still ask for the id.
      forceAutoToolChoiceModels: ["muse-spark-1.3-contributor-free"],
      // The free lane's MiMo route (OpenRouter-backed) streams thinking as
      // `reasoning` + `reasoning_details[]`, not reasoning_content. stream.js lifts
      // the alias into reasoning_content for OpenAI-shaped clients; every other
      // model on the lane already emits reasoning_content, so the lift is a no-op.
      reasoningAliasFields: true,
    },
  },
  models: [
    // Anonymous free lane. Keep this list aligned with the live upstream
    // /inference/v1/models response (ids ending with "-free" + "big-pickle").
    // Auto-refresh in UI comes from modelsFetcher below; this static list is
    // the built-in default/fallback. Re-verified 2026-12-24.
    // Unavailable/retired (removed): beam-free, cat-jam-free, glm-5.3-flash-free,
    // longcat-2.5-preview-free, space-bunny-free, muse-spark-1.2-contributor-free,
    // muse-spark-1.3-contributor-free, step-5-preview-free.
    { id: "big-pickle", name: "Big Pickle" },
    { id: "mimo-v2.6-flash-free", name: "MiMo-V2.6-Flash Free" },
    { id: "deepseek-v4.1-flash-free", name: "DeepSeek V4.1 Flash 1214 Free" },
    { id: "iceman-free", name: "Iceman Free" },
    { id: "nemotron-3.5-super-vl-free", name: "Nemotron 3.5 Super VL Free" },
    { id: "jev-1.13-free", name: "Jev 1.13 Free", kind: "systemone" },
    { id: "nemotron-3.5-lightning-free", name: "Nemotron 3.5 Lightning Free" },
    { id: "hy4-flash-free", name: "Hy4.1 flash Free" },
    { id: "muse-ember-1.1-free", name: "Muse Ember 1.1 Free" },
    { id: "flint-v1.1-free", name: "Flint 1.1 Free" },
  ],
  serviceKinds: ["llm", "systemone"],
  systemoneConfig: {
    baseUrl: "https://opencode.ai/inference/v1/systemone",
    headers: {
      "x-opencode-client": "desktop",
      "User-Agent": OPENCODE_CLI_UA,
    },
  },
  modelsFetcher: { url: "https://opencode.ai/inference/v1/models", type: "opencode-free" },
  passthroughModels: true,
};
