(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  root.CampusBoard = Object.assign(root.CampusBoard || {}, api);
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const CATEGORIES = [
    'Electronics',
    'IDs & Keys',
    'Books & Notes',
    'Bags & Wallets',
    'Clothing',
    'Personal Items',
    'Other',
  ];

  function pad2(num) {
    return String(num).padStart(2, '0');
  }

  function formatLocalYMD(dateObj) {
    return (
      dateObj.getFullYear() +
      '-' +
      pad2(dateObj.getMonth() + 1) +
      '-' +
      pad2(dateObj.getDate())
    );
  }

  function getTodayLocalDateString(now) {
    const ref = now instanceof Date ? now : new Date();
    return formatLocalYMD(ref);
  }

  function daysAgoDateString(days, now) {
    const ref = now instanceof Date ? now : new Date();
    const d = new Date(ref.getFullYear(), ref.getMonth(), ref.getDate() - days);
    return formatLocalYMD(d);
  }

  function formatDisplayDate(ymd) {
    if (typeof ymd !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(ymd)) {
      return ymd || '';
    }
    const parts = ymd.split('-').map(Number);
    const localDate = new Date(parts[0], parts[1] - 1, parts[2]);
    if (Number.isNaN(localDate.getTime())) {
      return ymd;
    }
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }).format(localDate);
  }

  function createSampleItems(now) {
    const ref = now instanceof Date ? now : new Date();
    const baseMs = ref.getTime();
    const hourMs = 3600 * 1000;

    return [
      {
        id: 'sample-1',
        name: 'Apple AirPods Pro (2nd Gen)',
        category: 'Electronics',
        description:
          'White MagSafe charging case with a small blue star sticker on the back. Left earbud drains slightly faster.',
        location: 'Main Library, 3rd Floor Quiet Zone',
        date: daysAgoDateString(0, ref),
        contactEmail: 'maya.chen@campus.edu',
        status: 'lost',
        returned: false,
        returnedAt: null,
        createdAt: new Date(baseMs - 1 * hourMs).toISOString(),
      },
      {
        id: 'sample-2',
        name: 'Student OneCard ID on Green Lanyard',
        category: 'IDs & Keys',
        description:
          'Campus student ID card inside a clear plastic sleeve attached to a woven forest-green lanyard near the coffee counter.',
        location: 'Student Union Lobby, Coffee Bar',
        date: daysAgoDateString(1, ref),
        contactEmail: 'union.desk@campus.edu',
        status: 'found',
        returned: false,
        returnedAt: null,
        createdAt: new Date(baseMs - 18 * hourMs).toISOString(),
      },
      {
        id: 'sample-3',
        name: 'Calculus: Early Transcendentals (9th Ed.)',
        category: 'Books & Notes',
        description:
          'Hardcover textbook with yellow sticky tabs marking Chapters 4 and 5 and initials L.O. written inside the front cover.',
        location: 'Science Hall, Room 204',
        date: daysAgoDateString(1, ref),
        contactEmail: 'liam.oconnor@campus.edu',
        status: 'lost',
        returned: false,
        returnedAt: null,
        createdAt: new Date(baseMs - 26 * hourMs).toISOString(),
      },
      {
        id: 'sample-4',
        name: 'Hydro Flask 32oz Bottle (Slate Blue)',
        category: 'Personal Items',
        description:
          'Matte slate blue insulated water bottle with a National Parks sticker and a minor dent along the bottom rim.',
        location: 'Campus Recreation Center, Court 2',
        date: daysAgoDateString(2, ref),
        contactEmail: 'rec.lostfound@campus.edu',
        status: 'found',
        returned: false,
        returnedAt: null,
        createdAt: new Date(baseMs - 44 * hourMs).toISOString(),
      },
      {
        id: 'sample-5',
        name: 'Navy North Face Borealis Backpack',
        category: 'Bags & Wallets',
        description:
          'Navy blue backpack containing a spiral lab notebook, compact umbrella, and pencil pouch. Orange paracord zipper pulls.',
        location: 'Engineering Building, Main Atrium',
        date: daysAgoDateString(2, ref),
        contactEmail: 'priya.nair@campus.edu',
        status: 'lost',
        returned: false,
        returnedAt: null,
        createdAt: new Date(baseMs - 52 * hourMs).toISOString(),
      },
      {
        id: 'sample-6',
        name: 'Dorm Keychain with Brass Key & Tile',
        category: 'IDs & Keys',
        description:
          'Two silver dorm keys and a small brass mailbox key clipped onto a black carabiner with a matte black Tile tracker.',
        location: 'North Quad Walkway, outside Oak Hall',
        date: daysAgoDateString(3, ref),
        contactEmail: 'oak.frontdesk@campus.edu',
        status: 'found',
        returned: false,
        returnedAt: null,
        createdAt: new Date(baseMs - 72 * hourMs).toISOString(),
      },
      {
        id: 'sample-7',
        name: 'Grey Champion Campus Crest Hoodie (M)',
        category: 'Clothing',
        description:
          'Heather grey pullover sweatshirt with an embroidered navy campus crest on the chest, left on the bleachers after soccer.',
        location: 'West Athletic Field Bleachers',
        date: daysAgoDateString(4, ref),
        contactEmail: 'jordan.ellis@campus.edu',
        status: 'lost',
        returned: false,
        returnedAt: null,
        createdAt: new Date(baseMs - 96 * hourMs).toISOString(),
      },
      {
        id: 'sample-8',
        name: 'TI-84 Plus CE Graphing Calculator',
        category: 'Electronics',
        description:
          'Black graphing calculator in a matching slide-on protective cover, left on the instructor podium after afternoon lab.',
        location: 'Mathematics Annex, Lab 112',
        date: daysAgoDateString(5, ref),
        contactEmail: 'stats.ta@campus.edu',
        status: 'found',
        returned: false,
        returnedAt: null,
        createdAt: new Date(baseMs - 120 * hourMs).toISOString(),
      },
      {
        id: 'sample-9',
        name: 'Brown Leather Bi-Fold Wallet',
        category: 'Bags & Wallets',
        description:
          'Worn chestnut leather wallet holding a transit pass and public library card (no cash). Likely slipped out of a coat pocket.',
        location: 'Campus Dining Commons, South Booths',
        date: daysAgoDateString(6, ref),
        contactEmail: 'sofia.martinez@campus.edu',
        status: 'lost',
        returned: false,
        returnedAt: null,
        createdAt: new Date(baseMs - 144 * hourMs).toISOString(),
      },
      {
        id: 'sample-10',
        name: 'Tortoiseshell Prescription Eyeglasses',
        category: 'Personal Items',
        description:
          'Round tortoiseshell frames inside a light grey hard-shell case. Turned in to the usher desk after the evening lecture.',
        location: 'Founders Auditorium, Row F',
        date: daysAgoDateString(7, ref),
        contactEmail: 'auditorium.staff@campus.edu',
        status: 'found',
        returned: true,
        returnedAt: new Date(baseMs - 110 * hourMs).toISOString(),
        createdAt: new Date(baseMs - 168 * hourMs).toISOString(),
      },
    ];
  }

  return {
    CATEGORIES,
    getTodayLocalDateString,
    daysAgoDateString,
    formatDisplayDate,
    createSampleItems,
  };
});
