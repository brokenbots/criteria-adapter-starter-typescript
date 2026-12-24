import { afterAll, beforeAll, describe, expect, test } from "bun:test";

import { buildManifest } from "@criteria/adapter-sdk";
import { TestHost } from "@criteria/adapter-sdk/testing";

import { adapterConfig } from "./adapter";

let host: TestHost;

beforeAll(async () => {
  host = new TestHost({ config: adapterConfig });
  await host.start();
  await host.openSession({ config: {}, secrets: {} });
});

afterAll(async () => {
  await host.stop();
});

describe("adapter manifest", () => {
  test("describes the starter adapter", () => {
    const manifest = buildManifest(adapterConfig);

    expect(manifest.name).toBe("my-adapter");
    expect(manifest.version).toBe("0.1.0");
    expect(manifest.capabilities).toEqual(["execute"]);
    const platforms = manifest.platforms as Array<{ os: string; arch: string }>;
    expect(platforms).toContainEqual({ os: "linux", arch: "amd64" });
    expect(platforms).toContainEqual({ os: "linux", arch: "arm64" });
    expect(platforms).toContainEqual({ os: "darwin", arch: "arm64" });
  });

  test("declares a single optional string input", () => {
    const manifest = buildManifest(adapterConfig);
    const inputSchema = manifest.input_schema as {
      fields: Record<string, { type: string; required?: boolean }>;
    };
    expect(inputSchema.fields.name.type).toBe("string");
    expect(inputSchema.fields.name.required).toBe(false);
  });
});

describe("adapter execute", () => {
  test("greets the default 'world' and finalizes 'greet'", async () => {
    const result = await host.execute({
      stepName: "greet",
      allowedOutcomes: ["greet"],
    });

    expect(result.outcome).toBe("greet");
    expect(result.reason).toBe("Hello, world!");
  });

  test("greets the provided name", async () => {
    const result = await host.execute({
      stepName: "greet",
      input: { name: "Criteria" },
      allowedOutcomes: ["greet"],
    });

    expect(result.outcome).toBe("greet");
    expect(result.reason).toBe("Hello, Criteria!");
  });
});
