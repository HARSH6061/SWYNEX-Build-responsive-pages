# Data Changes Log

- **`input/practice-data.csv`:** Kept **100% untouched** (24 records, 5 fields, 0 missing cells).
- **`input/data-dictionary.csv` & `input/mock-input.json`:** Kept **100% untouched**.
- **`working/services-working.json`:** Separate working copy mirrored directly from `input/mock-input.json` with a top-level metadata wrapper (`dataset_label: "Synthetic Practice Data"`, `source: "input/practice-data.csv"`, `record_count: 24`) so the application and tests clearly label all records as synthetic without altering any field values.
- **`working/test-cases/*`:** Separate **synthetic test fixtures** created specifically to validate `T02` (empty/missing input) and `T03` (constraint violations), because `practice-data.csv` contains no missing cells or invalid values.
