import { PROBLEM_CONTENT_TYPE, problemType } from "@qp/shared";
import type { FastifyInstance } from "fastify";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { buildApp } from "../src/app.js";
import { useTestDatabase } from "./db/fixtures.js";

const testDatabase = useTestDatabase();

let app: FastifyInstance;

beforeAll(async () => {
  app = await buildApp({
    definition: { database: testDatabase.database("definition") },
    execution: { database: testDatabase.database("execution") },
  });
  await app.ready();
});

afterAll(async () => {
  await app.close();
});

describe("buildApp", () => {
  it("serves the health check", async () => {
    const response = await app.inject({ method: "GET", url: "/health" });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({ status: "ok" });
  });

  it("mounts the definition module at /api/definition", async () => {
    const response = await app.inject({ method: "GET", url: "/api/definition/questionnaires" });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual([]);
  });

  it("mounts the execution module at /api/run", async () => {
    const response = await app.inject({ method: "POST", url: "/api/run/sessions", payload: {} });

    expect(response.statusCode).toBe(400);
    expect(response.json()).toMatchObject({
      type: problemType("request/invalid"),
      errors: [{ pointer: "/body/questionnaireId", code: "schema/required" }],
    });
  });

  it("answers an unknown path inside the execution module with a problem body", async () => {
    const response = await app.inject({ method: "GET", url: "/api/run/questionnaires/current" });

    expect(response.statusCode).toBe(404);
    expect(response.headers["content-type"]).toContain(PROBLEM_CONTENT_TYPE);
    expect(response.json()).toMatchObject({ type: problemType("resource/not-found") });
  });

  it("answers an unknown path outside any module with a problem body", async () => {
    const response = await app.inject({ method: "GET", url: "/api/nowhere" });

    expect(response.statusCode).toBe(404);
    expect(response.headers["content-type"]).toContain(PROBLEM_CONTENT_TYPE);
    expect(response.json()).toMatchObject({ type: problemType("resource/not-found") });
  });
});
