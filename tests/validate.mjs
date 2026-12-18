/**
 * Reproducible Automated Validation Suite (Zero External Dependencies)
 * Run with: node tests/validate.mjs
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const rootDir = path.resolve(import.meta.dirname, '..');
const validator = require(path.join(rootDir, 'pages', 'validator.js'));

function readJson(relPath) {
  return JSON.parse(fs.readFileSync(path.join(rootDir, relPath), 'utf8'));
}

function readText(relPath) {
  return fs.readFileSync(path.join(rootDir, relPath), 'utf8');
}

const results = [];

function runTest(id, name, fn) {
  try {
    const detail = fn();
    results.push({ id, name, status: 'PASS', detail });
    console.log(`[PASS] ${id} - ${name}: ${detail}`);
  } catch (err) {
    results.push({ id, name, status: 'FAIL', detail: err.message });
    console.error(`[FAIL] ${id} - ${name}: ${err.message}`);
    process.exitCode = 1;
  }
}

// T01: Normal Input (CSV + JSON parity & validation)
runTest('T01', 'Normal input (practice-data.csv & mock-input.json)', () => {
  const csvText = readText('input/practice-data.csv');
  const csvRecords = validator.parseCsv(csvText);
  const jsonRecords = readJson('input/mock-input.json');
  const workingData = readJson('working/services-working.json');

  assert.equal(csvRecords.length, 24, 'CSV must have 24 records');
  assert.deepEqual(csvRecords, jsonRecords, 'CSV records must match mock-input.json exactly');
  assert.deepEqual(workingData.records, jsonRecords, 'Working copy must match mock-input.json');

  const res = validator.validateRecords(csvRecords);
  assert.equal(res.status, 'ok');
  assert.equal(res.acceptedRecords.length, 24);
  assert.equal(res.rejectedCount, 0);
  assert.equal(res.errors.length, 0);
  assert.equal(res.warnings.length, 0);
  assert.equal(validator.formatDuration(84).text, '84 min');
  assert.equal(validator.formatPrice(306).text, '306 (currency unspecified)');
  assert.equal(validator.formatSlot('11:00').text, '11:00 (24h)');

  return '24/24 records validated cleanly; CSV, mock-input.json, and working copy match 100%.';
});

// T02a: Empty Input
runTest('T02a', 'Empty input (T02-empty-input.json)', () => {
  const emptyInput = readJson('working/test-cases/T02-empty-input.json');
  const res = validator.validateRecords(emptyInput);

  assert.equal(res.status, 'empty');
  assert.equal(res.acceptedRecords.length, 0);
  assert.equal(res.warnings.length, 1);
  assert.match(res.warnings[0], /No services available/i);

  return '0 records returned with explicit empty-input notice; no crash or invented data.';
});

// T02b: Missing Field Input (no silent defaults)
runTest('T02b', 'Missing field input (T02-missing-field.json)', () => {
  const missingInput = readJson('working/test-cases/T02-missing-field.json');
  const res = validator.validateRecords(missingInput);

  assert.equal(res.status, 'has-warnings');
  assert.equal(res.acceptedRecords.length, 3);
  assert.equal(res.missingFieldRecordCount, 3);
  assert.equal(res.warnings.length, 3);

  const [r1, r2, r3] = res.acceptedRecords;
  assert.equal(r1.price, null, 'Missing price must remain null, never 0');
  assert.equal(validator.formatPrice(r1.price).text, 'Not provided (missing)');
  assert.equal(r2.duration_min, null, 'Missing duration_min must remain null, never 0');
  assert.equal(validator.formatDuration(r2.duration_min).text, 'Not provided (missing)');
  assert.equal(r3.available_slot, null, 'Missing available_slot must remain null');
  assert.equal(validator.formatSlot(r3.available_slot).text, 'Not provided (missing)');

  return 'All 3 missing fields flagged as "Not provided (missing)" with zero silent defaults.';
});

// T03: Constraint Violation Input
runTest('T03', 'Constraint violation input (T03-constraint-violation.json)', () => {
  const badInput = readJson('working/test-cases/T03-constraint-violation.json');
  const res = validator.validateRecords(badInput);

  assert.equal(res.status, 'has-errors');
  assert.equal(res.acceptedRecords.length, 1, 'Only first valid SERVICE-0001 should be accepted');
  assert.equal(res.rejectedCount, 4, '4 invalid records must be rejected');
  assert.equal(res.errors.length, 4);
  assert.ok(res.errors.some((e) => /Duplicate service_id/i.test(e)));
  assert.ok(res.errors.some((e) => /Invalid duration_min/i.test(e)));
  assert.ok(res.errors.some((e) => /Invalid available_slot/i.test(e)));
  assert.ok(res.errors.some((e) => /Invalid price/i.test(e)));

  return 'Rejected all 4 violating rows (duplicate ID, negative duration, 25:99 slot, negative price).';
});

console.log(`\nSummary: ${results.filter((r) => r.status === 'PASS').length}/${results.length} automated validation suites passed.`);
