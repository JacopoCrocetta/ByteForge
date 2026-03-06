import { runManufacturerTest, TestCase } from "./utils/harness.js";
import { DriverSchema } from "../../src/types/schema.js";

/**
 * Milesight (Ursalink) common format (TLV-like Payload)
 * 01 (Channel) 67 (Type: Temp) 00D2 (Value: 21.0C)
 * 03 (Channel) 68 (Type: Hum) 4D (Value: 38.5%)
 */
const milesightCommonSchema: DriverSchema = {
  payloadVariant: "Milesight Common TLV",
  fields: [
    {
      name: "temp",
      format: "int16LE",
      positionToStartReading: 2, // Skip Channel (01) and Type (67)
      transformations: { divider: 10, precision: 1 },
    },
    {
      name: "hum",
      format: "uint8",
      positionToStartReading: 6, // Skip (Channel 03, Type 68)
      transformations: { divider: 2, precision: 1 },
    },
  ],
};

const milesightTests: TestCase[] = [
  {
    name: "Milesight EM300-TH Payload",
    buffer: "0167D20003684D", // Channel 1 (Temp) = 0x00D2 (210 -> 21.0), Channel 3 (Hum) = 0x4D (77 -> 38.5)
    fport: 85,
    expected: {
      temp: 21.0,
      hum: 38.5,
    },
  },
];

runManufacturerTest(milesightCommonSchema, milesightTests);
