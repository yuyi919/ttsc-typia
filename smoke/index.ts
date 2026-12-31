import typia, { tags } from "typia";

export interface SmokePayload {
  id: string & tags.Format<"uuid">;
  email: string & tags.Format<"email">;
  count: number & tags.Type<"uint32"> & tags.Maximum<1000>;
  tags: Array<string & tags.MinLength<1>>;
}

const isSmoke = typia.createIs<SmokePayload>();
const stringifySmoke = typia.json.createAssertStringify<SmokePayload>();
const randomSmoke = typia.createRandom<SmokePayload>();

const sample = randomSmoke();
if (!isSmoke(sample)) {
  throw new Error("typia.createIs verification failed");
}
const json = stringifySmoke(sample);
if (!json.includes(sample.id)) {
  throw new Error("typia.json.createAssertStringify verification failed");
}
console.log(`smoke ok: id=${sample.id} bytes=${json.length}`);
