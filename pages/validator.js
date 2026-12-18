/**
 * Swynex Task 01 - Shared Data Parser, Schema Validator & Embedded Synthetic Fixtures
 * Preserves service_id as text, never silently invents missing values, and flags constraint violations.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.SwynexServices = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const PRACTICE_RECORDS = [
    { service_id: 'SERVICE-0001', name: 'Sample A', duration_min: 84, price: 306, available_slot: '11:00' },
    { service_id: 'SERVICE-0002', name: 'Sample B', duration_min: 16, price: 374, available_slot: '11:00' },
    { service_id: 'SERVICE-0003', name: 'Sample C', duration_min: 19, price: 375, available_slot: '09:00' },
    { service_id: 'SERVICE-0004', name: 'Sample B', duration_min: 73, price: 117, available_slot: '15:30' },
    { service_id: 'SERVICE-0005', name: 'Sample C', duration_min: 29, price: 290, available_slot: '11:00' },
    { service_id: 'SERVICE-0006', name: 'Sample C', duration_min: 51, price: 125, available_slot: '11:00' },
    { service_id: 'SERVICE-0007', name: 'Sample C', duration_min: 78, price: 321, available_slot: '11:00' },
    { service_id: 'SERVICE-0008', name: 'Sample C', duration_min: 61, price: 246, available_slot: '11:00' },
    { service_id: 'SERVICE-0009', name: 'Sample A', duration_min: 81, price: 101, available_slot: '11:00' },
    { service_id: 'SERVICE-0010', name: 'Sample B', duration_min: 54, price: 185, available_slot: '15:30' },
    { service_id: 'SERVICE-0011', name: 'Sample C', duration_min: 22, price: 166, available_slot: '15:30' },
    { service_id: 'SERVICE-0012', name: 'Sample C', duration_min: 24, price: 400, available_slot: '11:00' },
    { service_id: 'SERVICE-0013', name: 'Sample C', duration_min: 85, price: 433, available_slot: '09:00' },
    { service_id: 'SERVICE-0014', name: 'Sample B', duration_min: 73, price: 132, available_slot: '11:00' },
    { service_id: 'SERVICE-0015', name: 'Sample C', duration_min: 65, price: 233, available_slot: '09:00' },
    { service_id: 'SERVICE-0016', name: 'Sample C', duration_min: 41, price: 122, available_slot: '15:30' },
    { service_id: 'SERVICE-0017', name: 'Sample C', duration_min: 74, price: 138, available_slot: '11:00' },
    { service_id: 'SERVICE-0018', name: 'Sample A', duration_min: 18, price: 401, available_slot: '15:30' },
    { service_id: 'SERVICE-0019', name: 'Sample B', duration_min: 66, price: 81, available_slot: '15:30' },
    { service_id: 'SERVICE-0020', name: 'Sample A', duration_min: 58, price: 174, available_slot: '15:30' },
    { service_id: 'SERVICE-0021', name: 'Sample C', duration_min: 70, price: 342, available_slot: '15:30' },
    { service_id: 'SERVICE-0022', name: 'Sample A', duration_min: 33, price: 380, available_slot: '11:00' },
    { service_id: 'SERVICE-0023', name: 'Sample B', duration_min: 25, price: 281, available_slot: '09:00' },
    { service_id: 'SERVICE-0024', name: 'Sample A', duration_min: 45, price: 207, available_slot: '15:30' }
  ];

  const EMBEDDED_FIXTURES = {
    t01: {
      label: 'T01: Normal Input (24 Synthetic Practice Records)',
      source: 'input/mock-input.json',
      records: PRACTICE_RECORDS
    },
    t02_empty: {
      label: 'T02a: Empty Input (Synthetic Empty Dataset)',
      source: 'working/test-cases/T02-empty-input.json',
      records: []
    },
    t02_missing: {
      label: 'T02b: Missing Field Input (Synthetic Test Fixture)',
      source: 'working/test-cases/T02-missing-field.json',
      records: [
        { service_id: 'SYN-MISSING-001', name: 'Sample A', duration_min: 45, price: '', available_slot: '09:00' },
        { service_id: 'SYN-MISSING-002', name: 'Sample B', duration_min: null, price: 210, available_slot: '11:00' },
        { service_id: 'SYN-MISSING-003', name: 'Sample C', duration_min: 30, price: 150, available_slot: '' }
      ]
    },
    t03_violation: {
      label: 'T03: Constraint Violation Input (Synthetic Test Fixture)',
      source: 'working/test-cases/T03-constraint-violation.json',
      records: [
        { service_id: 'SERVICE-0001', name: 'Sample A', duration_min: 84, price: 306, available_slot: '11:00' },
        { service_id: 'SERVICE-0001', name: 'Sample A (Duplicate ID)', duration_min: 30, price: 199, available_slot: '09:00' },
        { service_id: 'SYN-BAD-002', name: 'Sample B', duration_min: -15, price: 200, available_slot: '11:00' },
        { service_id: 'SYN-BAD-003', name: 'Sample C', duration_min: 40, price: 250, available_slot: '25:99' },
        { service_id: 'SYN-BAD-004', name: 'Sample C', duration_min: 50, price: -75, available_slot: '15:30' }
      ]
    }
  };

  const SLOT_REGEX = /^([01]\d|2[0-3]):([0-5]\d)$/;

  function isMissingValue(value) {
    return value === null || value === undefined || (typeof value === 'string' && value.trim() === '');
  }

  /**
   * Parses a CSV string matching data-dictionary.csv headers without coercing empty cells to 0.
   */
  function parseCsv(csvText) {
    if (typeof csvText !== 'string' || csvText.trim() === '') {
      return [];
    }

    const lines = csvText
      .replace(/\r\n/g, '\n')
      .replace(/\r/g, '\n')
      .split('\n')
      .filter((line) => line.trim() !== '');

    if (lines.length < 2) {
      return [];
    }

    const headers = lines[0].split(',').map((h) => h.trim());
    const records = [];

    for (let i = 1; i < lines.length; i += 1) {
      const cells = lines[i].split(',');
      const row = {};
      headers.forEach((header, idx) => {
        const raw = cells[idx] !== undefined ? cells[idx].trim() : '';
        if ((header === 'duration_min' || header === 'price') && raw !== '') {
          const parsed = Number(raw);
          row[header] = Number.isNaN(parsed) ? raw : parsed;
        } else {
          row[header] = raw;
        }
      });
      records.push(row);
    }

    return records;
  }

  /**
   * Validates raw records against documented schema assumptions:
   * - service_id: non-empty unique text
   * - duration_min: missing -> warning; present -> positive number (> 0)
   * - price: missing -> warning; present -> non-negative number (>= 0)
   * - available_slot: missing -> warning; present -> strict 24h HH:MM
   */
  function validateRecords(rawInput) {
    const rawList = Array.isArray(rawInput)
      ? rawInput
      : rawInput && Array.isArray(rawInput.records)
        ? rawInput.records
        : null;

    if (rawList === null) {
      return {
        status: 'invalid-structure',
        acceptedRecords: [],
        rejectedCount: 0,
        missingFieldRecordCount: 0,
        errors: ['Input must be a JSON array or an object containing a "records" array.'],
        warnings: []
      };
    }

    if (rawList.length === 0) {
      return {
        status: 'empty',
        acceptedRecords: [],
        rejectedCount: 0,
        missingFieldRecordCount: 0,
        errors: [],
        warnings: ['No services available in the supplied input (0 records found).']
      };
    }

    const seenIds = new Set();
    const acceptedRecords = [];
    const errors = [];
    const warnings = [];
    let rejectedCount = 0;
    let missingFieldRecordCount = 0;

    rawList.forEach((item, index) => {
      const rowNum = index + 1;
      const rowErrors = [];
      const missingFields = [];

      const rawId = item && item.service_id !== undefined && item.service_id !== null
        ? String(item.service_id).trim()
        : '';

      if (rawId === '') {
        rowErrors.push(`Row ${rowNum}: Missing required service_id.`);
      } else if (seenIds.has(rawId)) {
        rowErrors.push(`Row ${rowNum} (${rawId}): Duplicate service_id violates uniqueness constraint.`);
      }

      const idLabel = rawId || `Row ${rowNum}`;

      // Name check
      let normalizedName = null;
      if (!item || isMissingValue(item.name)) {
        missingFields.push('name');
        warnings.push(`${idLabel}: Field "name" is missing; rendered as "Not provided (missing)".`);
      } else {
        normalizedName = String(item.name).trim();
      }

      // Duration check (minutes, > 0)
      let normalizedDuration = null;
      if (!item || isMissingValue(item.duration_min)) {
        missingFields.push('duration_min');
        warnings.push(`${idLabel}: Field "duration_min" is missing; rendered as "Not provided (missing)".`);
      } else {
        const dur = typeof item.duration_min === 'number' ? item.duration_min : Number(item.duration_min);
        if (!Number.isFinite(dur) || dur <= 0) {
          rowErrors.push(`${idLabel}: Invalid duration_min "${item.duration_min}" (must be > 0 minutes).`);
        } else {
          normalizedDuration = dur;
        }
      }

      // Price check (numeric >= 0, currency unspecified)
      let normalizedPrice = null;
      if (!item || isMissingValue(item.price)) {
        missingFields.push('price');
        warnings.push(`${idLabel}: Field "price" is missing; rendered as "Not provided (missing)".`);
      } else {
        const pr = typeof item.price === 'number' ? item.price : Number(item.price);
        if (!Number.isFinite(pr) || pr < 0) {
          rowErrors.push(`${idLabel}: Invalid price "${item.price}" (must be >= 0).`);
        } else {
          normalizedPrice = pr;
        }
      }

      // Available slot check (strict 24h HH:MM)
      let normalizedSlot = null;
      if (!item || isMissingValue(item.available_slot)) {
        missingFields.push('available_slot');
        warnings.push(`${idLabel}: Field "available_slot" is missing; rendered as "Not provided (missing)".`);
      } else {
        const slotStr = String(item.available_slot).trim();
        if (!SLOT_REGEX.test(slotStr)) {
          rowErrors.push(`${idLabel}: Invalid available_slot "${slotStr}" (expected 24-hour HH:MM between 00:00 and 23:59).`);
        } else {
          normalizedSlot = slotStr;
        }
      }

      if (rowErrors.length > 0) {
        rejectedCount += 1;
        errors.push(...rowErrors);
        return;
      }

      seenIds.add(rawId);
      if (missingFields.length > 0) {
        missingFieldRecordCount += 1;
      }

      acceptedRecords.push({
        service_id: rawId,
        name: normalizedName,
        duration_min: normalizedDuration,
        price: normalizedPrice,
        available_slot: normalizedSlot,
        missingFields
      });
    });

    return {
      status: errors.length > 0 ? 'has-errors' : warnings.length > 0 ? 'has-warnings' : 'ok',
      acceptedRecords,
      rejectedCount,
      missingFieldRecordCount,
      errors,
      warnings
    };
  }

  function formatDuration(value) {
    if (value === null || value === undefined) {
      return { text: 'Not provided (missing)', isMissing: true };
    }
    return { text: `${value} min`, isMissing: false };
  }

  function formatPrice(value) {
    if (value === null || value === undefined) {
      return { text: 'Not provided (missing)', isMissing: true };
    }
    return { text: `${value} (currency unspecified)`, isMissing: false };
  }

  function formatSlot(value) {
    if (value === null || value === undefined) {
      return { text: 'Not provided (missing)', isMissing: true };
    }
    return { text: `${value} (24h)`, isMissing: false };
  }

  function formatName(value) {
    if (value === null || value === undefined) {
      return { text: 'Not provided (missing)', isMissing: true };
    }
    return { text: value, isMissing: false };
  }

  return {
    PRACTICE_RECORDS,
    EMBEDDED_FIXTURES,
    isMissingValue,
    parseCsv,
    validateRecords,
    formatDuration,
    formatPrice,
    formatSlot,
    formatName
  };
});
