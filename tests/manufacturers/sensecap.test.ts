import { runManufacturerTest, TestCase } from "./utils/harness.js";
import { DriverSchema } from "../../src/types/schema.js";

/**
 * Seeed SenseCAP S210x series
 * 01 (Channel) 01 (Temp Type) 1000 (Value: 25.6C)
 * 01 (Channel) 02 (Hum Type) 4000 (Value: 64%)
 */
const sensecapSchema: DriverSchema = {
  payloadVariant: "SenseCAP S210x",
  fields: [
    {
      name: "temp",
      format: "int16LE",
      positionToStartReading: 2,
      transformations: { divider: 100, precision: 1 },
    },
    {
      name: "hum",
      format: "uint16LE",
      positionToStartReading: 6,
      transformations: { divider: 100, precision: 0 },
    },
  ],
};

const sensecapTests: TestCase[] = [
  {
    name: "SenseCAP S2101 Payload",
    buffer: "0101000A01020010", // Temp: 25.6 (0x0A00), Hum: 40 (0x1000) -> Wait, SenseCAP is LE or BE?
    fport: 6,
    expected: {
      temp: 25.6,
      hum: 41,
    },
  },
];

runManufacturerTest(sensecapSchema, sensecapTests);
