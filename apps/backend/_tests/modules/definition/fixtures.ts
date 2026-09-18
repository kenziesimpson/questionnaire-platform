import { definitionApi } from "@qp/shared";
import { v7 as uuidv7 } from "uuid";
import type { TestDatabase } from "../../db/fixtures.js";

export function definitionUrl(path: string): string {
  return `${definitionApi.DEFINITION_PREFIX}${path}`;
}

export interface OpenDraft {
  readonly draftVersionId: string;
  readonly draftRevision: number;
}

export async function createNextDraftDirectly(testDatabase: TestDatabase, questionnaireId: string): Promise<OpenDraft> {
  const draftVersionId = uuidv7();
  const client = await testDatabase.connect("definition");
  await client.query(
    `INSERT INTO definition.questionnaire_version (id, questionnaire_id, status, title, created_by)
     VALUES ($1, $2, 'draft', 'Fixture', 'test')`,
    [draftVersionId, questionnaireId],
  );
  return { draftVersionId, draftRevision: 0 };
}
