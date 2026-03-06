import { runManufacturerTest, TestCase } from "./utils/harness.js";
import { DriverSchema } from "../../src/types/schema.js";

/**
 * Elsys ERS series (Byte-code driven)
 * 01 (Type: Temp) 00D2 (21.0C)
 * 02 (Type: Hum) 2D (45%)
 * 07 (Type: Lux) 0064 (100 Lux)
 */
const elsysErsSchema: DriverSchema = {
  payloadVariant: "Elsys ERS",
  fields: [
    {
      name: "temp",
      format: "int16BE",
      positionToStartReading: 1,
      transformations: { divider: 10, precision: 1 },
    },
    { name: "hum", format: "uint8", positionToStartReading: 4 },
    { name: "lux", format: "uint16BE", positionToStartReading: 6 },
  ],
};

const elsysTests: TestCase[] = [
  {
    name: "Elsys ERS Payload",
    buffer: "0100D2022D070064", // Temp: 21.0, Hum: 45, Lux: 100
    fport: 5,
    expected: {
      temp: 21.0,
      hum: 45,
      lux: 100,
    },
  },
];

runManufacturerTest(elsysErsSchema, elsysTests);
