import { describe, it, expect } from "vitest";
import opencode from "../../open-sse/providers/registry/opencode.js";
import { OpenCodeExecutor } from "../../open-sse/executors/opencode.js";
import {
  OPENCODE_CLI_VERSION,
  OPENCODE_CLI_UA,
  isFreeOpencodeModelId,
  DEAD_FREE_OPENCODE_MODELS,
} from "../../open-sse/config/opencodeFreeModels.js";

describe("OpenCode Free catalog sync", () => {
  it("registry lists only live free ids (no dead/retired)", () => {
    const ids = opencode.models.map((m) => m.id);
    for (const id of ids) {
      expect(isFreeOpencodeModelId(id), id).toBe(true);
      expect(DEAD_FREE_OPENCODE_MODELS.has(id)).toBe(false);
    }
    expect(ids).not.toContain("beam-free");
    expect(ids).not.toContain("muse-spark-1.2-contributor-free");
    expect(ids).toContain("muse-ember-1.1-free");
    expect(ids).toContain("big-pickle");
  });

  it("jev-1.13-free stays systemone-only (hidden from the LLM list like the CLI)", () => {
    expect(opencode.models.find((m) => m.id === "jev-1.13-free")?.kind).toBe("systemone");
  });

  it("single CLI-version source drives executor and systemone UA", () => {
    expect(OPENCODE_CLI_VERSION).toMatch(/^\d+\.\d+\.\d+$/);
    expect(OPENCODE_CLI_UA).toBe(`opencode/latest/${OPENCODE_CLI_VERSION}/cli`);
    expect(opencode.systemoneConfig.headers["User-Agent"]).toBe(OPENCODE_CLI_UA);
    const exec = new OpenCodeExecutor();
    const headers = exec.buildHeaders(
      { _opencodeSession: "ses_0123456789abcdeptuvwxyz12" },
      true,
      "https://opencode.ai/inference/v1/chat/completions"
    );
    expect(headers["User-Agent"]).toBe(OPENCODE_CLI_UA);
  });

  it("free predicate: -free suffix + big-pickle, minus dead ids", () => {
    expect(isFreeOpencodeModelId("big-pickle")).toBe(true);
    expect(isFreeOpencodeModelId("hy4-flash-free")).toBe(true);
    expect(isFreeOpencodeModelId("deepseek-v4-flash-free")).toBe(false);
    expect(isFreeOpencodeModelId("step-5-preview-free")).toBe(false);
    expect(isFreeOpencodeModelId("gpt-5.6-sol")).toBe(false);
    expect(isFreeOpencodeModelId(undefined)).toBe(false);
  });
});
