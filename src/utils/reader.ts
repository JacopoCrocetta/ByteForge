import { Buffer } from "node:buffer";
import { ByteFormat } from "../types/schema.js";
import { BufferUnderflowError } from "./errors.js";

/**
 * Result structure for the byte reading operation.
 */
export interface ReadResult {
  /** The value extracted from the buffer (number or string) */
  value: number | string;
  /** The number of bytes consumed by the operation */
  size: number;
}

/**
 * Reads a value from a buffer at a specific offset based on the provided format.
 *
 * @param buffer The source binary buffer (Node.js Buffer or polyfill)
 * @param offset The starting byte offset
 * @param format The format to use (e.g., 'uint16BE')
 * @param length Optional length for string reading
 * @returns An object containing the decoded value and its byte size
 * @throws {BufferUnderflowError} If the buffer is smaller than the required size
 *
 * @example
 * const { value, size } = readValueAndSize(Buffer.from('001A', 'hex'), 0, 'uint16BE');
 * // returns { value: 26, size: 2 }
 */
export function readValueAndSize(
  buffer: Buffer,
  offset: number,
  format: ByteFormat,
  length?: number
): ReadResult {
  const remainingSize = buffer.length - offset;

  // Basic availability check
  if (offset < 0 || (offset >= buffer.length && format !== "string")) {
    throw new BufferUnderflowError(
      `Cannot read at offset ${offset} from buffer of size ${buffer.length}`
    );
  }

  switch (format) {
    case "uint8":
      return { value: buffer.readUInt8(offset), size: 1 };

    case "uint16BE":
      checkSize(remainingSize, 2);
      return { value: buffer.readUInt16BE(offset), size: 2 };

    case "uint16LE":
      checkSize(remainingSize, 2);
      return { value: buffer.readUInt16LE(offset), size: 2 };

    case "uint24BE":
      checkSize(remainingSize, 3);
      return {
        value: (buffer.readUInt8(offset) << 16) | buffer.readUInt16BE(offset + 1),
        size: 3,
      };

    case "uint24LE":
      checkSize(remainingSize, 3);
      return {
        value: buffer.readUInt16LE(offset) | (buffer.readUInt8(offset + 2) << 16),
        size: 3,
      };

    case "uint32BE":
      checkSize(remainingSize, 4);
      return { value: buffer.readUInt32BE(offset), size: 4 };

    case "uint32LE":
      checkSize(remainingSize, 4);
      return { value: buffer.readUInt32LE(offset), size: 4 };

    case "int8":
      return { value: buffer.readInt8(offset), size: 1 };

    case "int16BE":
      checkSize(remainingSize, 2);
      return { value: buffer.readInt16BE(offset), size: 2 };

    case "int16LE":
      checkSize(remainingSize, 2);
      return { value: buffer.readInt16LE(offset), size: 2 };

    case "int24BE":
      checkSize(remainingSize, 3);
      return { value: buffer.readIntBE(offset, 3), size: 3 };

    case "int24LE":
      checkSize(remainingSize, 3);
      return { value: buffer.readIntLE(offset, 3), size: 3 };

    case "int32BE": {
      const size = 4;
      checkSize(remainingSize, size);
      return { value: buffer.readInt32BE(offset), size };
    }

    case "int32LE": {
      const size = 4;
      checkSize(remainingSize, size);
      return { value: buffer.readInt32LE(offset), size };
    }

    case "floatBE": {
      const size = 4;
      checkSize(remainingSize, size);
      return { value: buffer.readFloatBE(offset), size };
    }
    case "floatLE": {
      const size = 4;
      checkSize(remainingSize, size);
      return { value: buffer.readFloatLE(offset), size };
    }

    case "doubleBE": {
      const size = 8;
      checkSize(remainingSize, size);
      return { value: buffer.readDoubleBE(offset), size };
    }

    case "doubleLE": {
      const size = 8;
      checkSize(remainingSize, size);
      return { value: buffer.readDoubleLE(offset), size };
    }

    case "string": {
      const byteLength = length ?? remainingSize;
      return {
        value: buffer.toString("utf8", offset, offset + byteLength).replace(/\0/g, ""),
        size: byteLength,
      };
    }

    default: {
      const _exhaustiveCheck: never = format;
      throw new Error(`Unsupported format: ${_exhaustiveCheck}`);
    }
  }
}

/**
 * Validates that there are enough bytes remaining in the buffer for a specific format.
 */
function checkSize(remaining: number, required: number): void {
  if (remaining < required) {
    throw new BufferUnderflowError(`Required ${required} bytes but only ${remaining} available`);
  }
}

/**
 * Formats a numeric value into a hexadecimal string Representation.
 *
 * @param value The numeric value to convert
 * @param byteCount The number of bytes to represent (padding)
 * @returns A string starting with '0x' in uppercase
 */
export function valueToHex(value: number, byteCount: number): string {
  return (
    "0x" +
    value
      .toString(16)
      .padStart(byteCount * 2, "0")
      .toUpperCase()
  );
}

/**
 * Rounds a floating point number to a specific decimal precision.
 *
 * @param value The number to round
 * @param precision The number of decimal places
 * @returns The rounded number
 */
export function roundToPrecision(value: number, precision: number): number {
  const roundingFactor = Math.pow(10, precision);
  return Math.round(value * roundingFactor) / roundingFactor;
}
