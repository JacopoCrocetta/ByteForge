import { Buffer } from "node:buffer";
import { executeGenericDecoder } from "../../../src/core/engine.js";
import { DriverSchema, DecodingOptions } from "../../../src/types/schema.js";

export interface TestCase {
  name: string;
  buffer: string;
  fport: number;
  expected: Record<string, unknown>;
  options?: DecodingOptions;
}

export function runManufacturerTest(schema: DriverSchema, testCases: TestCase[]) {
  describe(`${schema.payloadVariant || "Manufacturer"} Device Tests`, () => {
    test.each(testCases)("$name", ({ buffer, fport, expected, options }) => {
      const payload = Buffer.from(buffer, "hex");
      const result = executeGenericDecoder(payload, schema, { fport }, options);
      expect(result).toMatchObject(expected);
    });
  });
}
