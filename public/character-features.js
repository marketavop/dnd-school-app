// Explicit ECMAScript trim whitespace, shared verbatim with the SQL contract.
const REMINDER_WHITESPACE = /^[\u0009-\u000d\u0020\u00a0\u1680\u2000-\u200a\u2028\u2029\u202f\u205f\u3000\ufeff]*$/u;
const object = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const length = text => [...text].length;

function validCounter(counter) {
  return object(counter) && Object.keys(counter).length === 2 && Object.hasOwn(counter, 'max') && Object.hasOwn(counter, 'current')
    && Number.isInteger(counter.max) && counter.max >= 1 && counter.max <= 100
    && Number.isInteger(counter.current) && counter.current >= 0 && counter.current <= counter.max;
}

function requireCounter(counter) {
  if (!validCounter(counter)) throw new Error('Neplatné počítadlo.');
}

export function createCounter(max) {
  const counter = { max, current: max };
  requireCounter(counter);
  return counter;
}

export function changeCounterCurrent(counter, delta) {
  requireCounter(counter);
  if (delta !== -1 && delta !== 1) throw new Error('Počet bodů lze měnit pouze po jednom.');
  return { max: counter.max, current: Math.max(0, Math.min(counter.max, counter.current + delta)) };
}

export function restoreCounter(counter) {
  requireCounter(counter);
  return createCounter(counter.max);
}

export function resizeCounter(counter, max) {
  requireCounter(counter);
  createCounter(max); // Validate before applying the spent-points calculation.
  return { max, current: Math.max(0, max - (counter.max - counter.current)) };
}

export function isEmptyReminder(text) {
  return typeof text === 'string' && REMINDER_WHITESPACE.test(text);
}

export function validFeature(feature) {
  if (!object(feature) || Object.keys(feature).some(key => !['name', 'note', 'reminder', 'counter'].includes(key))) return false;
  if (typeof feature.name !== 'string' || !/\S/u.test(feature.name) || length(feature.name) > 100
      || typeof feature.note !== 'string' || length(feature.note) > 2000) return false;
  if (Object.hasOwn(feature, 'reminder') && (typeof feature.reminder !== 'string' || length(feature.reminder) > 300)) return false;
  if (Object.hasOwn(feature, 'counter') && !validCounter(feature.counter)) return false;
  return true;
}

export function validFeatures(features) {
  return Array.isArray(features) && features.length <= 100 && Array.from(features).every(validFeature);
}

export function copyFeature(feature) {
  if (!validFeature(feature)) throw new Error('Neplatná data schopnosti.');
  const copy = { ...feature };
  if (copy.counter) copy.counter = { ...copy.counter };
  if (Object.hasOwn(copy, 'reminder') && isEmptyReminder(copy.reminder)) delete copy.reminder;
  return copy;
}

export function copyFeatures(features) {
  if (!validFeatures(features)) throw new Error('Neplatná data schopností. Obnov stránku nebo se obrať na vedoucího kroužku.');
  return features.map(copyFeature);
}

export function patchFeature(feature, changes) {
  return copyFeature({ ...copyFeature(feature), ...changes });
}
