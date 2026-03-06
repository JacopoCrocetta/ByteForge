# Contributing to ByteForge 🛠️🔋

First off, thank you for considering contributing to ByteForge! It's people like you that make ByteForge a great tool for the IoT community.

## How to Contribute

### 1. New Sensor Support (Drivers)

The most common way to contribute is by adding a new JSON driver for an IoT sensor.

1.  **Extract the logic**: Study the manufacturer's technical manual (payload map).
2.  **Create the JSON**: Add a new file in `drivers/` (e.g., `drivers/my-sensor.json`).
3.  **Add a test case**:
    - Create or update a test file in `tests/manufacturers/`.
    - Use the shared harness to add a real HEX payload and expected output.
4.  **Verify**: Run `npm test` to ensure your driver works correctly.

### 2. Bug Reports & Feature Requests

Please use the [GitHub Issue Templates](.github/ISSUE_TEMPLATE/) to report bugs or request new features. For bug reports, always include a raw HEX payload and the expected result.

## Development Setup

### Installation

```bash
git clone https://github.com/JacopoCrocetta/ByteForge.git
cd OpenDecoder
npm install
```

### Running Tests

We use Jest for testing. Ensure all tests pass before submitting a PR:

```bash
npm test
```

### Code Style

We enforce a strict code style using ESLint and Prettier.

```bash
npm run lint    # Check for linting errors
npm run format  # Automatically fix formatting
```

### Pull Request Process

1.  Fork the repository and create your branch from `main`.
2.  If you've added code that should be tested, add tests.
3.  If you've changed APIs, update the documentation (README.md).
4.  Ensure the test suite passes.
5.  Submit a Pull Request with a clear description of the changes.

## License

By contributing, you agree that your contributions will be licensed under the **Apache License 2.0**.
