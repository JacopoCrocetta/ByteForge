# ByteForge 🛠️🔋

**The production-ready, JSON-driven binary decoder engine for the IoT era.**

[![npm version](https://img.shields.io/npm/v/byteforge-decoder.svg)](https://www.npmjs.com/package/byteforge-decoder)
[![License](https://img.shields.io/badge/License-Apache_2.0-blue.svg)](https://opensource.org/licenses/Apache-2.0)
[![Build Status](https://img.shields.io/github/actions/workflow/status/JacopoCrocetta/ByteForge/publish.yml?branch=main)](https://github.com/JacopoCrocetta/ByteForge/actions)

---

ByteForge is a high-performance, procedural decoding engine designed to handle complex binary IoT payloads (LoRaWAN, NB-IoT, Sigfox) through a disruptive **No-Code** approach. By abstracting protocol logic into declarative JSON schemas, ByteForge eliminates the friction of writing, testing, and maintaining artisanal scripts for every new sensor.

## 🧠 Core Concept: No-Code Decoding

Traditional IoT systems require custom JavaScript or Python "payload formatters" for every device model. This creates maintenance debt and limits scalability.

**ByteForge flips the script:**

- **The Engine (Core)**: A single, strictly-typed execution core that implements robust binary processing.
- **The Driver (JSON)**: A declarative schema that defines _what_ to extract and _how_ to transform it.

**Why it matters:** Adding support for a new hardware manufacturer takes minutes, not hours. You swap the JSON driver, and the system scales instantly without recompiling code.

## ✨ Key Features

- 🔄 **Recursive Decoding**: Handle nested multi-level payloads and dynamic structures.
- 🔗 **Dependency Resolution**: Fields can depend on previously decoded values (e.g., Use `BattVolt` to calculate `%`).
- 🎭 **Bit-level Masking**: Extract flags and status bits using precise bitwise operations.
- 🌍 **Protocol Agnostic**: Designed for LoRaWAN (FPorts), but compatible with any binary stream.
- 📦 **Dual Build**: Native support for **ESM** and **CommonJS** (Dual Build) for universal compatibility.
- 🛡️ **Error Recovery**: Built-in `errorPolicy` to survive corrupted or truncated payloads gracefully.

## 🚀 Quick Start

### Installation

```bash
npm install byteforge-decoder
```

### Basic Usage

Define your logic in JSON, execute with the engine.

```typescript
import { executeGenericDecoder } from "byteforge-decoder";
import { Buffer } from "node:buffer";

// 1. Define a declarative No-Code schema
const sensorSchema = {
  payloadVariant: "Environment Sensor",
  fields: [
    {
      name: "temp",
      format: "int16BE",
      positionToStartReading: 0,
      transformations: { divider: 100, precision: 2 },
    },
    {
      name: "humidity",
      format: "uint8",
      positionToStartReading: 2,
    },
  ],
};

// 2. Decode real binary data (0x09C4 -> 2500 -> 25.00°C)
const rawPayload = Buffer.from("09C42D", "hex");
const result = executeGenericDecoder(rawPayload, sensorSchema, { fport: 10 });

console.log(result);
// { temp: 25.00, humidity: 45 }
```

## 📚 Supported Binary Formats

| Format                  | Description                          | Size (Bytes) |
| :---------------------- | :----------------------------------- | :----------: |
| `uint8` / `int8`        | 8-bit Integer (Unsigned/Signed)      |      1       |
| `uint16BE` / `uint16LE` | 16-bit Integer (Big/Little Endian)   |      2       |
| `uint32BE` / `uint32LE` | 32-bit Integer (Big/Little Endian)   |      4       |
| `floatBE` / `floatLE`   | 32-bit Floating Point (IEEE 754)     |      4       |
| `doubleBE` / `doubleLE` | 64-bit Floating Point (IEEE 754)     |      8       |
| `bitwise`               | Advanced masking and flag extraction |      -       |

## 📁 Driver Catalog

The `/drivers` directory contains ready-to-use JSON schemas for industry-leading hardware:

- 📶 **Dragino**: LHT65, LSN50
- 📶 **Milesight**: EM300-TH, EM500
- 📶 **Elsys**: ERS Series
- 📶 **SenseCAP**: S210x Series
- 📶 **Adeunis / Netvox / Tektelic**: Pulse, Environment, Smart Room

## 🤝 Contributing & Community

ByteForge thrives on community-driven drivers. Contributing is easy:

1. Create a new `.json` driver in `/drivers`.
2. Add a test case in `tests/manufacturers/` with a real HEX payload.
3. Submit a Pull Request.

---

Built for industrial reliability by the IoT community. **Stop writing code, start defining data.**

Distributed under the **Apache License 2.0**.
