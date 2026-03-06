import { Buffer } from "node:buffer";
import {
  DriverSchema,
  DecodingOptions,
  PayloadDiscriminators,
  FieldSchema,
  FieldTransformations,
} from "../types/schema.js";
import { readValueAndSize, roundToPrecision } from "../utils/reader.js";
import { UnresolvedDependencyError, ByteForgeError } from "../utils/errors.js";

/**
 * Executes the procedural decoding of a binary buffer based on a JSON schema.
 * Operates in two passes: direct fields first, then dependency-based resolution.
 *
 * @param buffer The raw binary payload to decode
 * @param schema The validated driver schema defining the decoding logic
 * @param discriminators External context (FPort, etc.)
 * @param options Engine configuration (custom converters)
 * @returns A clean JSON object containing the decoded and transformed data
 * @throws {UnresolvedDependencyError} If a dependency chain cannot be completed
 * @throws {ByteForgeError} If a critical field fails to decode and errorPolicy is 'stop'
 *
 * @example
 * const result = executeGenericDecoder(buffer, mySchema, { fport: 10 });
 */
export function executeGenericDecoder(
  buffer: Buffer,
  schema: DriverSchema,
  discriminators: PayloadDiscriminators,
  options: DecodingOptions = {}
): Record<string, unknown> {
  const decodedState: Record<string, unknown> = {
    $discriminators: discriminators,
  };
  const deferredFields: FieldSchema[] = [];
  let currentByteOffset = 0;

  // Pass 1: Decode independent fields
  for (const field of schema.fields) {
    if (field.dependsOn) {
      deferredFields.push(field);
      continue;
    }

    const { value, size } = processField(buffer, field, currentByteOffset, decodedState, options);

    if (value !== undefined) {
      decodedState[field.name] = value;
    }

    // Advance offset only if position was not explicitly set (sequential reading)
    if (field.positionToStartReading === undefined) {
      currentByteOffset += size;
    }
  }

  // Pass 2: Dependency Resolution
  resolveDependencies(buffer, deferredFields, currentByteOffset, decodedState, options);

  // Pass 3: Filtering & Visibility
  return filterVisibleFields(schema.fields, decodedState);
}

/**
 * Resolves fields that depend on other fields using an iterative approach.
 * Handles dependency chains (A -> B -> C) regardless of schema order.
 */
function resolveDependencies(
  buffer: Buffer,
  deferredFields: FieldSchema[],
  baseOffset: number,
  state: Record<string, unknown>,
  options: DecodingOptions
): void {
  let hasResolvedAnyInLastPass = true;

  while (deferredFields.length > 0 && hasResolvedAnyInLastPass) {
    hasResolvedAnyInLastPass = false;

    for (let i = 0; i < deferredFields.length; i++) {
      const field = deferredFields[i];

      if (Object.prototype.hasOwnProperty.call(field, "dependsOn") && field.dependsOn) {
        const { value } = processField(buffer, field, baseOffset, state, options);

        if (value !== undefined) {
          state[field.name] = value;
        }

        deferredFields.splice(i, 1);
        i--;
        hasResolvedAnyInLastPass = true;
      }
    }
  }

  if (deferredFields.length > 0) {
    throw new UnresolvedDependencyError(
      `Circular or missing dependencies for: ${deferredFields.map((f) => f.name).join(", ")}`
    );
  }
}

/**
 * Orchestrates the full lifecycle of a field decoding: reading -> transforming -> error handling.
 */
function processField(
  buffer: Buffer,
  field: FieldSchema,
  defaultOffset: number,
  context: Readonly<Record<string, unknown>>,
  options: DecodingOptions
): { value: unknown; size: number } {
  try {
    const offset = determineOffset(field, defaultOffset);
    const rawResult = readValueAndSize(buffer, offset, field.format, field.length);

    let processedValue: unknown = applyNumericTransformations(
      rawResult.value,
      field.transformations
    );
    processedValue = applyCustomConverter(processedValue, field.convert, context, options);

    return { value: processedValue, size: rawResult.size };
  } catch (error) {
    if (field.errorPolicy === "continue") {
      console.warn(
        `[ByteForge] Skipping field '${field.name}' due to error: ${(error as Error).message}`
      );
      return { value: undefined, size: 0 };
    }

    if (error instanceof ByteForgeError) throw error;
    throw new ByteForgeError(
      "DECODING_FAILED",
      `Failed to decode field '${field.name}': ${(error as Error).message}`
    );
  }
}

/**
 * Determines the buffer offset based on the schema configuration.
 */
function determineOffset(field: FieldSchema, defaultOffset: number): number {
  if (field.positionToStartReading === undefined) {
    return defaultOffset;
  }

  if (Array.isArray(field.positionToStartReading)) {
    // Currently returns the first position as per simplified requirements
    return field.positionToStartReading[0];
  }

  return field.positionToStartReading as number;
}

/**
 * Applies a pipeline of numeric transformations to a raw value.
 */
function applyNumericTransformations(
  value: number | string,
  transformations?: FieldTransformations
): number | string {
  if (typeof value !== "number" || !transformations) {
    return value;
  }

  let transformed = value;
  const { bitwise, divider, multiplier, add, subtract, precision } = transformations;

  if (bitwise !== undefined) transformed = (transformed & bitwise) >>> 0;
  if (divider !== undefined) transformed = transformed / divider;
  if (multiplier !== undefined) transformed = transformed * multiplier;
  if (add !== undefined) transformed = transformed + add;
  if (subtract !== undefined) transformed = transformed - subtract;
  if (precision !== undefined) transformed = roundToPrecision(transformed, precision);

  return transformed;
}

/**
 * Executes a custom converter function if defined in the options.
 */
function applyCustomConverter(
  value: unknown,
  converterName: string | undefined,
  context: Readonly<Record<string, unknown>>,
  options: DecodingOptions
): unknown {
  if (!converterName || !options.customConverters?.[converterName]) {
    return value;
  }

  return options.customConverters[converterName](value, context);
}

/**
 * Filters the decoded state based on field visibility flags.
 */
function filterVisibleFields(
  fields: readonly FieldSchema[],
  state: Record<string, unknown>
): Record<string, unknown> {
  const finalResult: Record<string, unknown> = {};

  for (const field of fields) {
    if (field.flag !== false && Object.prototype.hasOwnProperty.call(state, field.name)) {
      finalResult[field.name] = state[field.name];
    }
  }

  return finalResult;
}
