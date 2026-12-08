'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');

const dataApi = require('../js/data.js');
const validationApi = require('../js/validation.js');
const storageApi = require('../js/storage.js');

function createMockStorage(initialMap) {
  const store = new Map(Object.entries(initialMap || {}));
  return {
    getItem(key) {
      return store.has(key) ? store.get(key) : null;
    },
    setItem(key, value) {
      store.set(key, String(value));
    },
  };
}

test('createSampleItems returns 10 valid campus items with email-only contacts', () => {
  const refDate = new Date(2026, 11, 8, 12, 0, 0);
  const today = dataApi.getTodayLocalDateString(refDate);
  const items = dataApi.createSampleItems(refDate);

  assert.equal(items.length, 10);
  const ids = new Set();

  for (const item of items) {
    assert.ok(item.id && !ids.has(item.id));
    ids.add(item.id);
    assert.ok(dataApi.CATEGORIES.includes(item.category));
    assert.ok(item.status === 'lost' || item.status === 'found');
    assert.equal(typeof item.returned, 'boolean');
    assert.ok(item.date <= today, `Expected ${item.date} <= ${today}`);
    assert.equal(validationApi.isValidEmailAddress(item.contactEmail), true);
    assert.equal(validationApi.containsPhoneNumber(item.description), false);
    assert.equal(validationApi.containsPhoneNumber(item.contactEmail), false);
  }

  const stats = storageApi.computeStats(items);
  assert.deepEqual(stats, { total: 10, lost: 5, found: 4, returned: 1 });
});

test('formatDisplayDate formats YYYY-MM-DD in local time without off-by-one shift', () => {
  assert.equal(dataApi.formatDisplayDate('2026-12-08'), 'Dec 8, 2026');
  assert.equal(dataApi.formatDisplayDate('2026-01-05'), 'Jan 5, 2026');
});

test('validateReportInput rejects empty input for all required fields', () => {
  const result = validationApi.validateReportInput({}, { today: '2026-12-08' });
  assert.equal(result.isValid, false);
  assert.deepEqual(Object.keys(result.errors).sort(), [
    'category',
    'contactEmail',
    'date',
    'description',
    'location',
    'name',
    'status',
  ]);
});

test('validateReportInput rejects whitespace-only inputs', () => {
  const result = validationApi.validateReportInput(
    {
      status: 'lost',
      name: '   ',
      category: 'Electronics',
      description: '     ',
      location: '   ',
      date: '2026-12-08',
      contactEmail: '   ',
    },
    { today: '2026-12-08' }
  );
  assert.equal(result.isValid, false);
  assert.ok(result.errors.name);
  assert.ok(result.errors.description);
  assert.ok(result.errors.location);
  assert.ok(result.errors.contactEmail);
});

test('validateReportInput enforces email-only contact and rejects phone numbers', () => {
  const phoneAttempts = [
    '555-123-4567',
    '(555) 123-4567',
    '+1 555 234 5678',
    '1234567890',
    'tel:5551234567',
    'not-an-email',
    'student@',
    'student@domain',
    'bad..email@campus.edu',
  ];

  for (const contact of phoneAttempts) {
    const res = validationApi.validateReportInput(
      {
        status: 'found',
        name: 'Blue Umbrella',
        category: 'Personal Items',
        description: 'Compact folding umbrella left by the door.',
        location: 'Main Library',
        date: '2026-12-08',
        contactEmail: contact,
      },
      { today: '2026-12-08' }
    );
    assert.equal(res.isValid, false, `Expected "${contact}" to be rejected`);
    assert.ok(res.errors.contactEmail);
  }
});

test('validateReportInput rejects phone numbers in description while allowing room/edition numbers', () => {
  const phoneInDesc = validationApi.validateReportInput(
    {
      status: 'lost',
      name: 'Spiral Notebook',
      category: 'Books & Notes',
      description: 'Call me at 555-234-5678 if found.',
      location: 'Science Hall',
      date: '2026-12-08',
      contactEmail: 'student@campus.edu',
    },
    { today: '2026-12-08' }
  );
  assert.equal(phoneInDesc.isValid, false);
  assert.ok(phoneInDesc.errors.description);

  const unhyphenatedPhoneInDesc = validationApi.validateReportInput(
    {
      status: 'lost',
      name: 'Spiral Notebook',
      category: 'Books & Notes',
      description: 'Reach out at 5552345678 asap.',
      location: 'Science Hall',
      date: '2026-12-08',
      contactEmail: 'student@campus.edu',
    },
    { today: '2026-12-08' }
  );
  assert.equal(unhyphenatedPhoneInDesc.isValid, false);
  assert.ok(unhyphenatedPhoneInDesc.errors.description);

  const legitimateNumbers = validationApi.validateReportInput(
    {
      status: 'lost',
      name: 'TI-84 Plus Calculator',
      category: 'Electronics',
      description: 'Left in Room 204 during 10:30 AM Chemistry 101 exam; ISBN 9780134685991.',
      location: 'Science Hall, Room 204',
      date: '2026-12-08',
      contactEmail: 'Alex.Rivera@Campus.EDU',
    },
    { today: '2026-12-08' }
  );
  assert.equal(legitimateNumbers.isValid, true);
  assert.equal(legitimateNumbers.sanitized.contactEmail, 'alex.rivera@campus.edu');
});

test('validateReportInput rejects future and invalid calendar dates', () => {
  const futureRes = validationApi.validateReportInput(
    {
      status: 'lost',
      name: 'Water Bottle',
      category: 'Personal Items',
      description: 'Silver stainless bottle near bench.',
      location: 'Campus Quad',
      date: '2026-12-09',
      contactEmail: 'alex@campus.edu',
    },
    { today: '2026-12-08' }
  );
  assert.equal(futureRes.isValid, false);
  assert.equal(futureRes.errors.date, 'Date cannot be in the future.');

  const invalidCalendar = validationApi.validateReportInput(
    {
      status: 'lost',
      name: 'Water Bottle',
      category: 'Personal Items',
      description: 'Silver stainless bottle near bench.',
      location: 'Campus Quad',
      date: '2026-02-30',
      contactEmail: 'alex@campus.edu',
    },
    { today: '2026-12-08' }
  );
  assert.equal(invalidCalendar.isValid, false);
  assert.equal(invalidCalendar.errors.date, 'Please enter a valid date.');
});

test('storage loadItems seeds sample items once, preserves empty arrays, and recovers from corruption', () => {
  const refDate = new Date(2026, 11, 8, 12, 0, 0);
  const freshStorage = createMockStorage();

  const seededRes = storageApi.loadItems(freshStorage, refDate);
  assert.equal(seededRes.seeded, true);
  assert.equal(seededRes.error, null);
  assert.equal(seededRes.items.length, 10);

  // Subsequent load reads persisted data
  const updated = seededRes.items.map((it, idx) =>
    idx === 0 ? { ...it, returned: true } : it
  );
  storageApi.saveItems(updated, freshStorage);

  const reloaded = storageApi.loadItems(freshStorage, refDate);
  assert.equal(reloaded.seeded, false);
  assert.equal(reloaded.items[0].returned, true);
  assert.deepEqual(storageApi.computeStats(reloaded.items), {
    total: 10,
    lost: 4,
    found: 4,
    returned: 2,
  });

  // Explicit empty array stays empty
  const emptyStorage = createMockStorage({
    [storageApi.STORAGE_KEY]: '[]',
  });
  const emptyLoad = storageApi.loadItems(emptyStorage, refDate);
  assert.equal(emptyLoad.seeded, false);
  assert.equal(emptyLoad.items.length, 0);

  // Corrupted JSON recovers gracefully
  const badStorage = createMockStorage({
    [storageApi.STORAGE_KEY]: '{not valid json',
  });
  const recovered = storageApi.loadItems(badStorage, refDate);
  assert.equal(recovered.seeded, true);
  assert.ok(recovered.error);
  assert.equal(recovered.items.length, 10);
});

test('storage handles throwing localStorage gracefully', () => {
  const throwingStorage = {
    getItem() {
      throw new Error('SecurityError');
    },
    setItem() {
      throw new Error('QuotaExceededError');
    },
  };

  const loadRes = storageApi.loadItems(throwingStorage, new Date(2026, 11, 8));
  assert.equal(loadRes.items.length, 10);
  assert.ok(loadRes.error);

  const saveRes = storageApi.saveItems(loadRes.items, throwingStorage);
  assert.equal(saveRes.ok, false);
  assert.ok(saveRes.error);
});

test('filterAndSortItems searches name and description and applies status, category, and sorting', () => {
  const items = dataApi.createSampleItems(new Date(2026, 11, 8, 12, 0, 0));

  // Search by name
  const airpods = storageApi.filterAndSortItems(items, { query: 'airpods' });
  assert.equal(airpods.length, 1);
  assert.equal(airpods[0].id, 'sample-1');

  // Search by description keyword
  const paracord = storageApi.filterAndSortItems(items, { query: 'PARACORD' });
  assert.equal(paracord.length, 1);
  assert.equal(paracord[0].id, 'sample-5');

  // Filter active lost only
  const lostOnly = storageApi.filterAndSortItems(items, { status: 'lost' });
  assert.equal(lostOnly.length, 5);
  assert.ok(lostOnly.every((it) => it.status === 'lost' && !it.returned));

  // Filter active found only
  const foundOnly = storageApi.filterAndSortItems(items, { status: 'found' });
  assert.equal(foundOnly.length, 4);
  assert.ok(foundOnly.every((it) => it.status === 'found' && !it.returned));

  // Filter returned only
  const returnedOnly = storageApi.filterAndSortItems(items, { status: 'returned' });
  assert.equal(returnedOnly.length, 1);
  assert.equal(returnedOnly[0].id, 'sample-10');

  // Combined status + category
  const foundElectronics = storageApi.filterAndSortItems(items, {
    status: 'found',
    category: 'Electronics',
  });
  assert.equal(foundElectronics.length, 1);
  assert.equal(foundElectronics[0].id, 'sample-8');

  // Sort by name A-Z
  const alpha = storageApi.filterAndSortItems(items, { sort: 'name' });
  assert.equal(alpha[0].name, 'Apple AirPods Pro (2nd Gen)');
});
