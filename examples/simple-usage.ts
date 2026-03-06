import { Buffer } from "node:buffer";
import { executeGenericDecoder, DriverSchema } from "../src/index.js";

// 1. Define your No-Code Schema
const sensorSchema: DriverSchema = {
  payloadVariant: "Simple Temp Sensor",
  fields: [
    {
      name: "temperature",
      format: "int16BE",
      positionToStartReading: 0,
      transformations: { divider: 10, precision: 1 },
    },
    {
      name: "humidity",
      format: "uint8",
      positionToStartReading: 2,
    },
  ],
};

// 2. Real HEX Payload (0x00D2 -> 210 -> 21.0C, 0x2D -> 45%)
const hexPayload = "00D22D";
const buffer = Buffer.from(hexPayload, "hex");

// 3. Decode
try {
  const result = executeGenericDecoder(buffer, sensorSchema, { fport: 1 });
  // eslint-disable-next-line no-console
  console.log("Decoded Result:", JSON.stringify(result, null, 2));
} catch (error) {
  const message = error instanceof Error ? error.message : String(error);
  console.error("Decoding failed:", message);
}
