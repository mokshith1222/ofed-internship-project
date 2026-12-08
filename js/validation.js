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

  const CATEGORIES = dataApi.CATEGORIES;
  const getTodayLocalDateString = dataApi.getTodayLocalDateString;

  const EMAIL_REGEX =
    /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)+$/;
  const PHONE_PATTERN =
    /(?:^|[^\d])(?:\+\d{1,3}[\s.-]?|\d{1,3}[\s.-])?(?:\(\d{3}\)|\d{3})[\s.-]?\d{3}[\s.-]?\d{4}(?=$|[^\d])/;
  const PHONE_LIKE_CONTACT = /^\s*(?:tel:|(?:\+?[\d\s().-]{7,}))\s*$/i;
  const MIN_VALID_DATE = '2000-01-01';

  function isRealCalendarDate(ymd) {
    if (typeof ymd !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(ymd)) {
      return false;
    }
    const parts = ymd.split('-').map(Number);
    const year = parts[0];
    const month = parts[1];
    const day = parts[2];
    const parsed = new Date(year, month - 1, day);
    return (
      parsed.getFullYear() === year &&
      parsed.getMonth() === month - 1 &&
      parsed.getDate() === day
    );
  }

  function containsPhoneNumber(text) {
    if (typeof text !== 'string') {
      return false;
    }
    return PHONE_PATTERN.test(text);
  }

  function isValidEmailAddress(email) {
    if (typeof email !== 'string') {
      return false;
    }
    const trimmed = email.trim();
    if (!trimmed || trimmed.length > 120) {
      return false;
    }
    if (trimmed.includes('..')) {
      return false;
    }
    if (!EMAIL_REGEX.test(trimmed)) {
      return false;
    }
    const atIndex = trimmed.indexOf('@');
    const localPart = trimmed.slice(0, atIndex);
    const domain = trimmed.slice(atIndex + 1);
    const tld = domain.split('.').pop() || '';
    return (
      !localPart.startsWith('.') &&
      !localPart.endsWith('.') &&
      !domain.startsWith('.') &&
      !domain.endsWith('.') &&
      !domain.startsWith('-') &&
      tld.length >= 2
    );
  }

  function validateReportInput(rawInput, options) {
    const input = rawInput || {};
    const opts = options || {};
    const today = opts.today || getTodayLocalDateString();

    const status = typeof input.status === 'string' ? input.status.trim().toLowerCase() : '';
    const name = typeof input.name === 'string' ? input.name.trim() : '';
    const category = typeof input.category === 'string' ? input.category.trim() : '';
    const description =
      typeof input.description === 'string' ? input.description.trim() : '';
    const location = typeof input.location === 'string' ? input.location.trim() : '';
    const date = typeof input.date === 'string' ? input.date.trim() : '';
    const contactEmail =
      typeof input.contactEmail === 'string' ? input.contactEmail.trim() : '';

    const errors = {};

    if (status !== 'lost' && status !== 'found') {
      errors.status = 'Please select whether the item was Lost or Found.';
    }

    if (!name) {
      errors.name = 'Item name is required.';
    } else if (name.length < 2) {
      errors.name = 'Item name must be at least 2 characters.';
    } else if (name.length > 80) {
      errors.name = 'Item name must be 80 characters or fewer.';
    }

    if (!category) {
      errors.category = 'Please select a category.';
    } else if (!CATEGORIES.includes(category)) {
      errors.category = 'Please select a valid category from the list.';
    }

    if (!description) {
      errors.description = 'Description is required.';
    } else if (description.length < 5) {
      errors.description = 'Description must be at least 5 characters.';
    } else if (description.length > 500) {
      errors.description = 'Description must be 500 characters or fewer.';
    } else if (containsPhoneNumber(description)) {
      errors.description =
        'Please do not include phone numbers in the description. Use email contact only.';
    }

    if (!location) {
      errors.location = 'Location where lost or found is required.';
    } else if (location.length < 2) {
      errors.location = 'Location must be at least 2 characters.';
    } else if (location.length > 100) {
      errors.location = 'Location must be 100 characters or fewer.';
    }

    if (!date) {
      errors.date = 'Date is required.';
    } else if (!isRealCalendarDate(date)) {
      errors.date = 'Please enter a valid date.';
    } else if (date > today) {
      errors.date = 'Date cannot be in the future.';
    } else if (date < MIN_VALID_DATE) {
      errors.date = 'Date must be on or after January 1, 2000.';
    }

    if (!contactEmail) {
      errors.contactEmail = 'Contact email is required.';
    } else if (PHONE_LIKE_CONTACT.test(contactEmail) || containsPhoneNumber(contactEmail)) {
      errors.contactEmail =
        'Please enter an email address only (phone numbers are not accepted).';
    } else if (contactEmail.length > 120) {
      errors.contactEmail = 'Email address must be 120 characters or fewer.';
    } else if (!isValidEmailAddress(contactEmail)) {
      errors.contactEmail =
        'Please enter a valid email address (e.g., name@campus.edu).';
    }

    return {
      isValid: Object.keys(errors).length === 0,
      errors: errors,
      sanitized: {
        status: status,
        name: name,
        category: category,
        description: description,
        location: location,
        date: date,
        contactEmail: contactEmail.toLowerCase(),
      },
    };
  }

  return {
    containsPhoneNumber,
    isValidEmailAddress,
    isRealCalendarDate,
    validateReportInput,
  };
});
