import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateGrade } from '../src/services/gradeService.js';

test('90% and above gets A+', () => {
  assert.equal(calculateGrade(90), 'A+');
  assert.equal(calculateGrade(100), 'A+');
});

test('boundary values map to the correct grade', () => {
  assert.equal(calculateGrade(80), 'A');
  assert.equal(calculateGrade(70), 'B+');
  assert.equal(calculateGrade(60), 'B');
  assert.equal(calculateGrade(50), 'C');
  assert.equal(calculateGrade(40), 'D');
});

test('below 40% is F', () => {
  assert.equal(calculateGrade(39.9), 'F');
  assert.equal(calculateGrade(0), 'F');
});

test('invalid input falls back to F', () => {
  assert.equal(calculateGrade('abc'), 'F');
  assert.equal(calculateGrade(undefined), 'F');
});
