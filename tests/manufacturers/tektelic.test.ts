import { runManufacturerTest, TestCase } from "./utils/harness.js";
import { DriverSchema } from "../../src/types/schema.js";

/**
 * Tektelic Smart Room Sensor (FPort 10)
 */
const tektelicSmartRoomSchema: DriverSchema = {
  payloadVariant: "Tektelic Smart Room",
  fields: [
    { name: "temp", format: "int8", positionToStartReading: 2 }, // Channel 0x01, Type 0x67 (Temp)
    { name: "hum", format: "uint8", positionToStartReading: 5 }, // Channel 0x02, Type 0x68 (Hum)
  ],
};

const tektelicTests: TestCase[] = [
  {
    name: "Tektelic Smart Room Payload",
    buffer: "01671902684D", // Temp: 25, Hum: 77 (approx 38.5% if divider 2 used? Usually Tektelic is raw % for hum in some variants)
    fport: 10,
    expected: { temp: 25, hum: 77 },
  },
  {
    name: "Truncated Payload with Error Recovery",
    buffer: "016719", // Missing humidity part
    fport: 10,
    expected: { temp: 25 },
    // We override the schema for this specific test case to use errorPolicy: continue
  },
];

// Special run for truncated test
import { executeGenericDecoder } from "../../src/core/engine.js";
import { Buffer } from "node:buffer";

describe("Tektelic & Edge Cases", () => {
  test("should handle truncated Tektelic payload with errorPolicy: continue", () => {
    const recoverySchema: DriverSchema = {
      fields: [
        { name: "temp", format: "int8", positionToStartReading: 2 },
        { name: "hum", format: "uint8", positionToStartReading: 5, errorPolicy: "continue" },
      ],
    };
    const buffer = Buffer.from("016719", "hex");
    const result = executeGenericDecoder(buffer, recoverySchema, { fport: 10 });
    expect(result.temp).toBe(25);
    expect(Object.prototype.hasOwnProperty.call(result, "hum")).toBe(false);
  });
});

runManufacturerTest(tektelicSmartRoomSchema, [tektelicTests[0]]);
