(function (root, factory) {
  const dataApi =
    typeof module === 'object' && module.exports
      ? require('./data.js')
      : root.CampusBoard;
  const api = factory(dataApi);
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  root.CampusBoard = Object.assign(root.CampusBoard || {}, api);
})(typeof globalThis !== 'undefined' ? globalThis : this, function (dataApi) {
  'use strict';

  const STORAGE_KEY = 'campus_lost_found_items_v1';

  function getDefaultStorage() {
    try {
      return typeof window !== 'undefined' ? window.localStorage : null;
    } catch (_err) {
      return null;
    }
  }

  function isValidStoredItem(item) {
    return (
      Boolean(item) &&
      typeof item === 'object' &&
      typeof item.id === 'string' &&
      typeof item.name === 'string' &&
      typeof item.category === 'string' &&
      typeof item.description === 'string' &&
      typeof item.location === 'string' &&
      typeof item.date === 'string' &&
      typeof item.contactEmail === 'string' &&
      (item.status === 'lost' || item.status === 'found') &&
      typeof item.returned === 'boolean'
    );
  }

  function saveItems(items, storage) {
    const store = storage || getDefaultStorage();
    if (!store) {
      return {
        ok: false,
        error: 'Browser localStorage is unavailable. Changes may not persist after reload.',
      };
    }
    try {
      store.setItem(STORAGE_KEY, JSON.stringify(items));
      return { ok: true, error: null };
    } catch (_err) {
      return {
        ok: false,
        error: 'Unable to save to localStorage (storage may be full or restricted).',
      };
    }
  }

  function loadItems(storage, now) {
    const store = storage || getDefaultStorage();
    if (!store) {
      return {
        items: dataApi.createSampleItems(now),
        seeded: false,
        error: 'Browser localStorage is unavailable. Showing sample items in memory.',
      };
    }

    try {
      const raw = store.getItem(STORAGE_KEY);
      if (raw === null) {
        const samples = dataApi.createSampleItems(now);
        const saveRes = saveItems(samples, store);
        return {
          items: samples,
          seeded: true,
          error: saveRes.error,
        };
      }

      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) {
        const fallback = dataApi.createSampleItems(now);
        saveItems(fallback, store);
        return {
          items: fallback,
          seeded: true,
          error: 'Stored board data was invalid and has been reset to sample items.',
        };
      }

      const validItems = parsed.filter(isValidStoredItem);
      return {
        items: validItems,
        seeded: false,
        error: null,
      };
    } catch (_err) {
      const fallback = dataApi.createSampleItems(now);
      saveItems(fallback, store);
      return {
        items: fallback,
        seeded: true,
        error: 'Saved board data could not be read and has been restored to sample items.',
      };
    }
  }

  function resetToSampleItems(storage, now) {
    const samples = dataApi.createSampleItems(now);
    const saveRes = saveItems(samples, storage);
    return {
      items: samples,
      error: saveRes.error,
    };
  }

  function createItemRecord(sanitizedInput, now) {
    const ref = now instanceof Date ? now : new Date();
    const randomSuffix = Math.random().toString(36).slice(2, 8);
    return {
      id: 'item-' + ref.getTime() + '-' + randomSuffix,
      name: sanitizedInput.name,
      category: sanitizedInput.category,
      description: sanitizedInput.description,
      location: sanitizedInput.location,
      date: sanitizedInput.date,
      contactEmail: sanitizedInput.contactEmail,
      status: sanitizedInput.status,
      returned: false,
      returnedAt: null,
      createdAt: ref.toISOString(),
    };
  }

  function computeStats(items) {
    const list = Array.isArray(items) ? items : [];
    let lost = 0;
    let found = 0;
    let returned = 0;

    for (let i = 0; i < list.length; i += 1) {
      const item = list[i];
      if (item.returned) {
        returned += 1;
      } else if (item.status === 'lost') {
        lost += 1;
      } else if (item.status === 'found') {
        found += 1;
      }
    }

    return {
      total: list.length,
      lost: lost,
      found: found,
      returned: returned,
    };
  }

  function filterAndSortItems(items, filters) {
    const list = Array.isArray(items) ? items : [];
    const opts = filters || {};
    const query = typeof opts.query === 'string' ? opts.query.trim().toLowerCase() : '';
    const status = opts.status || 'all';
    const category = opts.category || 'all';
    const sort = opts.sort || 'newest';

    const filtered = list.filter(function (item) {
      if (status === 'lost' && (item.returned || item.status !== 'lost')) {
        return false;
      }
      if (status === 'found' && (item.returned || item.status !== 'found')) {
        return false;
      }
      if (status === 'returned' && !item.returned) {
        return false;
      }
      if (category !== 'all' && item.category !== category) {
        return false;
      }
      if (query) {
        const nameMatch = item.name.toLowerCase().includes(query);
        const descMatch = item.description.toLowerCase().includes(query);
        if (!nameMatch && !descMatch) {
          return false;
        }
      }
      return true;
    });

    const sorted = filtered.slice();
    sorted.sort(function (a, b) {
      if (sort === 'name') {
        return a.name.localeCompare(b.name, undefined, { sensitivity: 'base' });
      }
      if (sort === 'oldest') {
        if (a.date !== b.date) {
          return a.date < b.date ? -1 : 1;
        }
        return (a.createdAt || '').localeCompare(b.createdAt || '');
      }
      // Default: newest first
      if (a.date !== b.date) {
        return a.date > b.date ? -1 : 1;
      }
      return (b.createdAt || '').localeCompare(a.createdAt || '');
    });

    return sorted;
  }

  return {
    STORAGE_KEY,
    isValidStoredItem,
    loadItems,
    saveItems,
    resetToSampleItems,
    createItemRecord,
    computeStats,
    filterAndSortItems,
  };
});
