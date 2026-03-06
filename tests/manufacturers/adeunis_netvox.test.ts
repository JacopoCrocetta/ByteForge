import { runManufacturerTest, TestCase } from "./utils/harness.js";
import { DriverSchema } from "../../src/types/schema.js";

/**
 * Adeunis Pulse (FPort 1)
 */
const adeunisPulseSchema: DriverSchema = {
  payloadVariant: "Adeunis Pulse",
  fields: [
    { name: "status", format: "uint8", positionToStartReading: 0 },
    { name: "counter1", format: "uint32BE", positionToStartReading: 1 },
  ],
};

const adeunisTests: TestCase[] = [
  {
    name: "Adeunis Pulse Real Payload",
    buffer: "10000000FF", // Status 0x10, Counter 255
    fport: 1,
    expected: { status: 0x10, counter1: 255 },
  },
];

/**
 * Netvox R711 (FPort 6)
 */
const netvoxR711Schema: DriverSchema = {
  payloadVariant: "Netvox R711",
  fields: [
    { name: "version", format: "uint8", positionToStartReading: 0 },
    { name: "deviceType", format: "uint8", positionToStartReading: 1 },
    { name: "reportType", format: "uint8", positionToStartReading: 2 },
    {
      name: "battery",
      format: "uint8",
      positionToStartReading: 3,
      transformations: { divider: 10 },
    },
    {
      name: "temp",
      format: "int16BE",
      positionToStartReading: 4,
      transformations: { divider: 100 },
    },
    {
      name: "hum",
      format: "uint16BE",
      positionToStartReading: 6,
      transformations: { divider: 100 },
    },
  ],
};

const netvoxTests: TestCase[] = [
  {
    name: "Netvox R711 Payload",
    buffer: "0101012409C41F40", // Bat: 3.6V, Temp: 25.00, Hum: 80.00
    fport: 6,
    expected: { battery: 3.6, temp: 25.0, hum: 80.0 },
  },
];

runManufacturerTest(adeunisPulseSchema, adeunisTests);
runManufacturerTest(netvoxR711Schema, netvoxTests);
