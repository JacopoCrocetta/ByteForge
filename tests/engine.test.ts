import { Buffer } from "node:buffer";
import { executeGenericDecoder } from "../src/core/engine.js";
import { DriverSchema, PayloadDiscriminators } from "../src/types/schema.js";

describe("ByteForge Engine - Validation Tests", () => {
  const schema: DriverSchema = {
    fport: 11,
    fields: [
      {
        name: "payloadType",
        format: "uint8",
        positionToStartReading: 0,
      },
      {
        name: "battery",
        format: "uint8",
        positionToStartReading: 1,
      },
      {
        name: "temperature",
        format: "int16BE",
        positionToStartReading: 2,
        transformations: {
          divider: 100,
          precision: 2,
        },
      },
      {
        name: "isAlarm",
        format: "uint8",
        dependsOn: "temperature",
        convert: "checkAlarm",
        flag: true,
      },
    ],
  };

  const discriminators: PayloadDiscriminators = {
    fport: 11,
  };

  const options = {
    customConverters: {
      checkAlarm: (value: unknown, context: Record<string, unknown>) => {
        return (context.temperature as number) > 30;
      },
    },
  };

  test("should correctly decode a real payload with dependencies", () => {
    // Buffer: 0x0B0564006E (FPort 11)
    // 0x0B -> payloadType (11)
    // 0x05 -> battery (5)
    // 0x6400 -> temperature (25600) -> /100 = 256.00 (Wait, 6400 is 25600 in dec?)
    // Let's use the buffer from the request: 0x0B0564006E
    // 0B (11) | 05 (5) | 6400 (25600) | 6E (110)

    // Actually the request says: 0x0B0564006E
    // Type: 0x0B (11)
    // Bat: 0x05 (5)
    // Temp: 0x6400 (25600) -> 256.00
    // isAlarm (depends on Temp)

    const buffer = Buffer.from("0B0564006E", "hex");
    const result = executeGenericDecoder(buffer, schema, discriminators, options);

    expect(result.payloadType).toBe(11);
    expect(result.battery).toBe(5);
    expect(result.temperature).toBe(256.0);
    expect(result.isAlarm).toBe(true); // 256 > 30
  });

  test("should handle negative temperatures (Int16BE)", () => {
    // FF38 is -200 -> /100 = -2.00
    const buffer = Buffer.from("0B05FF386E", "hex");
    const result = executeGenericDecoder(buffer, schema, discriminators, options);

    expect(result.temperature).toBe(-2.0);
    expect(result.isAlarm).toBe(false); // -2 <= 30
  });

  test("should continue decoding if a non-critical field fails with errorPolicy 'continue'", () => {
    const errorSchema: DriverSchema = {
      fields: [
        { name: "validField", format: "uint8", positionToStartReading: 0 },
        {
          name: "faultyField",
          format: "uint16BE",
          positionToStartReading: 10, // Out of bounds
          errorPolicy: "continue",
        },
        { name: "nextField", format: "uint8", positionToStartReading: 1 },
      ],
    };

    const buffer = Buffer.from("AA55", "hex");
    const result = executeGenericDecoder(buffer, errorSchema, { fport: 1 });

    expect(result.validField).toBe(0xaa);
    expect(result.nextField).toBe(0x55);
    expect(Object.prototype.hasOwnProperty.call(result, "faultyField")).toBe(false);
  });
});
