import { runManufacturerTest, TestCase } from "./utils/harness.js";
import { DriverSchema } from "../../src/types/schema.js";

/**
 * Dragino LHT65/LHT65N Common Payload Format (FPort 2)
 * Byte 0-1: Battery Voltage (mV)
 * Byte 2-3: Built-in Temperature (0.01 degC)
 * Byte 4-5: Built-in Humidity (0.1 %)
 * Byte 6: Ext Sensor Type
 * Byte 7-10: Ext Sensor Value
 */
const lht65Schema: DriverSchema = {
  payloadVariant: "Dragino LHT65",
  fields: [
    {
      name: "batteryVoltage",
      format: "uint16BE",
      positionToStartReading: 0,
      transformations: { bitwise: 0x3fff, divider: 1000, precision: 3 },
    },
    {
      name: "temperature",
      format: "int16BE",
      positionToStartReading: 2,
      transformations: { divider: 100, precision: 2 },
    },
    {
      name: "humidity",
      format: "uint16BE",
      positionToStartReading: 4,
      transformations: { divider: 10, precision: 1 },
    },
  ],
};

const lht65Tests: TestCase[] = [
  {
    name: "LHT65 Real Payload",
    buffer: "CBF60B0502020100010002", // Bat: 3062mV, Temp: 28.21C, Hum: 51.4%
    fport: 2,
    expected: {
      batteryVoltage: 3.062,
      temperature: 28.21,
      humidity: 51.4,
    },
  },
];

/**
 * Dragino LSN50 v2 (FPort 2)
 * Byte 0-1: Battery (mV)
 * Byte 2-3: Temp (0.1C)
 */
const lsn50Schema: DriverSchema = {
  payloadVariant: "Dragino LSN50",
  fields: [
    {
      name: "battery",
      format: "uint16BE",
      positionToStartReading: 0,
      transformations: { divider: 1000 },
    },
    {
      name: "temp",
      format: "int16BE",
      positionToStartReading: 2,
      transformations: { divider: 10 },
    },
  ],
};

const lsn50Tests: TestCase[] = [
  {
    name: "LSN50 v2 Real Payload",
    buffer: "0D310115", // Bat: 3.377V, Temp: 27.7C
    fport: 2,
    expected: {
      battery: 3.377,
      temp: 27.7,
    },
  },
];

runManufacturerTest(lht65Schema, lht65Tests);
runManufacturerTest(lsn50Schema, lsn50Tests);
