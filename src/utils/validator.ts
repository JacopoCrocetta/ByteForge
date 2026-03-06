import { z } from "zod";

const FieldTransformationsSchema = z.object({
  divider: z.number().optional(),
  multiplier: z.number().optional(),
  add: z.number().optional(),
  subtract: z.number().optional(),
  bitwise: z.number().optional(),
  precision: z.number().optional(),
});

const FieldSchemaValidator = z.object({
  name: z.string(),
  format: z.enum([
    "uint8",
    "uint16BE",
    "uint16LE",
    "uint24BE",
    "uint24LE",
    "uint32BE",
    "uint32LE",
    "int8",
    "int16BE",
    "int16LE",
    "int24BE",
    "int24LE",
    "int32BE",
    "int32LE",
    "floatBE",
    "floatLE",
    "doubleBE",
    "doubleLE",
    "string",
  ]),
  positionToStartReading: z.union([z.number(), z.array(z.number())]).optional(),
  length: z.number().optional(),
  dependsOn: z.string().optional(),
  convert: z.string().optional(),
  flag: z.boolean().optional(),
  transformations: FieldTransformationsSchema.optional(),
});

const DriverSchemaValidator = z.object({
  fport: z.union([z.number(), z.array(z.number())]).optional(),
  payloadType: z.number().optional(),
  payloadVariant: z.union([z.string(), z.number()]).optional(),
  fields: z.array(FieldSchemaValidator),
});

export function validateDriverSchema(schema: unknown) {
  return DriverSchemaValidator.parse(schema);
}
