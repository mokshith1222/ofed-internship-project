(function (global) {
  'use strict';

  const CB = global.CampusBoard;
  if (!CB) {
    throw new Error('CampusBoard modules failed to load.');
  }

  const state = {
    items: [],
    filters: {
      query: '',
      status: 'all',
      category: 'all',
      sort: 'newest',
    },
    hasSubmittedOnce: false,
    touchedFields: new Set(),
  };

  const els = {};

  function cacheElements() {
    els.statTotal = document.getElementById('stat-total');
    els.statLost = document.getElementById('stat-lost');
    els.statFound = document.getElementById('stat-found');
    els.statReturned = document.getElementById('stat-returned');

    els.reportForm = document.getElementById('report-form');
    els.formFeedback = document.getElementById('form-feedback');
    els.statusGroup = document.getElementById('status-group');
    els.statusInputs = Array.from(document.querySelectorAll('input[name="status"]'));
    els.itemName = document.getElementById('item-name');
    els.itemCategory = document.getElementById('item-category');
    els.itemDescription = document.getElementById('item-description');
    els.descCounter = document.getElementById('desc-counter');
    els.itemLocation = document.getElementById('item-location');
    els.itemDate = document.getElementById('item-date');
    els.itemEmail = document.getElementById('item-email');

    els.errorEls = {
      status: document.getElementById('error-status'),
      name: document.getElementById('error-name'),
      category: document.getElementById('error-category'),
      description: document.getElementById('error-description'),
      location: document.getElementById('error-location'),
      date: document.getElementById('error-date'),
      contactEmail: document.getElementById('error-email'),
    };

    els.fieldControls = {
      status: els.statusInputs[0],
      name: els.itemName,
      category: els.itemCategory,
      description: els.itemDescription,
      location: els.itemLocation,
      date: els.itemDate,
      contactEmail: els.itemEmail,
    };

    els.boardHeading = document.getElementById('board-heading');
    els.resultsCount = document.getElementById('results-count');
    els.searchInput = document.getElementById('search-input');
    els.clearSearchBtn = document.getElementById('clear-search-btn');
    els.statusFilterBtns = Array.from(document.querySelectorAll('[data-status-filter]'));
    els.categoryFilter = document.getElementById('category-filter');
    els.sortFilter = document.getElementById('sort-filter');
    els.clearFiltersBtn = document.getElementById('clear-filters-btn');

    els.itemsGrid = document.getElementById('items-grid');
    els.emptyState = document.getElementById('empty-state');
    els.emptyStateTitle = document.getElementById('empty-state-title');
    els.emptyStateMessage = document.getElementById('empty-state-message');
    els.emptyStateAction = document.getElementById('empty-state-action');

    els.toastRegion = document.getElementById('toast-region');
    els.resetDemoBtn = document.getElementById('reset-demo-btn');
    els.confirmDialog = document.getElementById('confirm-dialog');
    els.dialogCancelBtn = document.getElementById('dialog-cancel-btn');
    els.dialogConfirmBtn = document.getElementById('dialog-confirm-btn');
  }

  function populateCategories() {
    CB.CATEGORIES.forEach(function (category) {
      const formOption = document.createElement('option');
      formOption.value = category;
      formOption.textContent = category;
      els.itemCategory.appendChild(formOption);

      const filterOption = document.createElement('option');
      filterOption.value = category;
      filterOption.textContent = category;
      els.categoryFilter.appendChild(filterOption);
    });
  }

  function createSvgIcon(kind) {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('width', '15');
    svg.setAttribute('height', '15');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '2');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.setAttribute('aria-hidden', 'true');
    svg.classList.add('meta-icon');

    if (kind === 'location') {
      const p1 = document.createElementNS(ns, 'path');
      p1.setAttribute('d', 'M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z');
      const c = document.createElementNS(ns, 'circle');
      c.setAttribute('cx', '12');
      c.setAttribute('cy', '10');
      c.setAttribute('r', '2.5');
      svg.appendChild(p1);
      svg.appendChild(c);
    } else if (kind === 'calendar') {
      const r = document.createElementNS(ns, 'rect');
      r.setAttribute('x', '3');
      r.setAttribute('y', '4');
      r.setAttribute('width', '18');
      r.setAttribute('height', '18');
      r.setAttribute('rx', '2');
      const p = document.createElementNS(ns, 'path');
      p.setAttribute('d', 'M16 2v4M8 2v4M3 10h18');
      svg.appendChild(r);
      svg.appendChild(p);
    } else if (kind === 'email') {
      const r = document.createElementNS(ns, 'rect');
      r.setAttribute('x', '2');
      r.setAttribute('y', '4');
      r.setAttribute('width', '20');
      r.setAttribute('height', '16');
      r.setAttribute('rx', '2');
      const p = document.createElementNS(ns, 'path');
      p.setAttribute('d', 'm22 7-10 6L2 7');
      svg.appendChild(r);
      svg.appendChild(p);
    } else if (kind === 'close') {
      svg.setAttribute('width', '16');
      svg.setAttribute('height', '16');
      svg.classList.remove('meta-icon');
      const p = document.createElementNS(ns, 'path');
      p.setAttribute('d', 'M18 6 6 18M6 6l12 12');
      svg.appendChild(p);
    }

    return svg;
  }

  function showToast(message, options) {
    const opts = options || {};
    const type = opts.type === 'error' ? 'error' : 'success';
    const duration = typeof opts.duration === 'number' ? opts.duration : 5000;

    // Limit visible toasts to 3 so screen stays tidy
    while (els.toastRegion.children.length >= 3) {
      els.toastRegion.removeChild(els.toastRegion.firstElementChild);
    }

    const toast = document.createElement('div');
    toast.className = 'toast toast--' + type;
    toast.setAttribute('role', type === 'error' ? 'alert' : 'status');

    const body = document.createElement('div');
    body.className = 'toast-body';

    const msgEl = document.createElement('p');
    msgEl.className = 'toast-message';
    msgEl.textContent = message;
    body.appendChild(msgEl);

    let timerId = null;

    function dismiss() {
      if (timerId !== null) {
        clearTimeout(timerId);
        timerId = null;
      }
      if (toast.parentNode) {
        toast.parentNode.removeChild(toast);
      }
    }

    if (typeof opts.onAction === 'function' && opts.actionLabel) {
      const actions = document.createElement('div');
      actions.className = 'toast-actions';
      const actionBtn = document.createElement('button');
      actionBtn.type = 'button';
      actionBtn.className = 'toast-action-btn';
      actionBtn.textContent = opts.actionLabel;
      actionBtn.addEventListener('click', function () {
        opts.onAction();
        dismiss();
      });
      actions.appendChild(actionBtn);
      body.appendChild(actions);
    }

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'toast-close-btn';
    closeBtn.setAttribute('aria-label', 'Dismiss notification');
    closeBtn.appendChild(createSvgIcon('close'));
    closeBtn.addEventListener('click', dismiss);

    toast.appendChild(body);
    toast.appendChild(closeBtn);
    els.toastRegion.appendChild(toast);

    if (duration > 0) {
      timerId = setTimeout(dismiss, duration);
    }
  }

  function showFormFeedback(type, message) {
    if (!message) {
      els.formFeedback.hidden = true;
      els.formFeedback.textContent = '';
      els.formFeedback.className = 'form-alert';
      return;
    }
    els.formFeedback.hidden = false;
    els.formFeedback.className =
      'form-alert ' + (type === 'error' ? 'form-alert--error' : 'form-alert--success');
    els.formFeedback.textContent = message;
  }

  function getFormValues() {
    const selectedStatus = els.statusInputs.find(function (input) {
      return input.checked;
    });
    return {
      status: selectedStatus ? selectedStatus.value : '',
      name: els.itemName.value,
      category: els.itemCategory.value,
      description: els.itemDescription.value,
      location: els.itemLocation.value,
      date: els.itemDate.value,
      contactEmail: els.itemEmail.value,
    };
  }

  function setFieldError(fieldKey, errorMessage) {
    const errorEl = els.errorEls[fieldKey];
    if (!errorEl) {
      return;
    }

    if (errorMessage) {
      errorEl.textContent = errorMessage;
      errorEl.hidden = false;
    } else {
      errorEl.textContent = '';
      errorEl.hidden = true;
    }

    if (fieldKey === 'status') {
      els.statusInputs.forEach(function (radio) {
        if (errorMessage) {
          radio.setAttribute('aria-invalid', 'true');
        } else {
          radio.removeAttribute('aria-invalid');
        }
      });
      return;
    }

    const control = els.fieldControls[fieldKey];
    if (control) {
      if (errorMessage) {
        control.setAttribute('aria-invalid', 'true');
      } else {
        control.removeAttribute('aria-invalid');
      }
    }
  }

  function clearAllFieldErrors() {
    Object.keys(els.errorEls).forEach(function (key) {
      setFieldError(key, '');
    });
  }

  function validateSingleField(fieldKey) {
    if (!state.hasSubmittedOnce && !state.touchedFields.has(fieldKey)) {
      return;
    }
    const result = CB.validateReportInput(getFormValues(), {
      today: CB.getTodayLocalDateString(),
    });
    setFieldError(fieldKey, result.errors[fieldKey] || '');
    if (result.isValid && els.formFeedback.classList.contains('form-alert--error')) {
      showFormFeedback('', '');
    }
  }

  function updateDescCounter() {
    const len = els.itemDescription.value.length;
    els.descCounter.textContent = len + ' / 500';
  }

  function renderStats() {
    const stats = CB.computeStats(state.items);
    els.statTotal.textContent = String(stats.total);
    els.statLost.textContent = String(stats.lost);
    els.statFound.textContent = String(stats.found);
    els.statReturned.textContent = String(stats.returned);
  }

  function createItemCard(item) {
    const article = document.createElement('article');
    article.className = 'item-card' + (item.returned ? ' item-card--returned' : '');
    article.dataset.itemId = item.id;

    // Top row: badges
    const topRow = document.createElement('div');
    topRow.className = 'item-card-top';

    const badgeGroup = document.createElement('div');
    badgeGroup.className = 'badge-group';

    const statusBadge = document.createElement('span');
    if (item.returned) {
      statusBadge.className = 'status-badge status-badge--returned';
      statusBadge.textContent = 'Returned';
      badgeGroup.appendChild(statusBadge);

      const originTag = document.createElement('span');
      originTag.className = 'origin-tag';
      originTag.textContent =
        'Originally ' + (item.status === 'lost' ? 'Lost' : 'Found');
      badgeGroup.appendChild(originTag);
    } else if (item.status === 'lost') {
      statusBadge.className = 'status-badge status-badge--lost';
      statusBadge.textContent = 'Lost';
      badgeGroup.appendChild(statusBadge);
    } else {
      statusBadge.className = 'status-badge status-badge--found';
      statusBadge.textContent = 'Found';
      badgeGroup.appendChild(statusBadge);
    }

    const categoryBadge = document.createElement('span');
    categoryBadge.className = 'category-badge';
    categoryBadge.textContent = item.category;

    topRow.appendChild(badgeGroup);
    topRow.appendChild(categoryBadge);
    article.appendChild(topRow);

    // Body: title & description
    const body = document.createElement('div');
    body.className = 'item-card-body';

    const title = document.createElement('h3');
    title.className = 'item-title';
    title.textContent = item.name;
    body.appendChild(title);

    const desc = document.createElement('p');
    desc.className = 'item-description';
    desc.textContent = item.description;
    body.appendChild(desc);

    // Meta rows
    const meta = document.createElement('div');
    meta.className = 'item-meta';

    // Location row
    const locRow = document.createElement('div');
    locRow.className = 'meta-row';
    locRow.appendChild(createSvgIcon('location'));
    const locVal = document.createElement('span');
    locVal.className = 'meta-value';
    const locLabel = document.createElement('span');
    locLabel.className = 'meta-label';
    locLabel.textContent = 'Location: ';
    locVal.appendChild(locLabel);
    locVal.appendChild(document.createTextNode(item.location));
    locRow.appendChild(locVal);
    meta.appendChild(locRow);

    // Date row
    const dateRow = document.createElement('div');
    dateRow.className = 'meta-row';
    dateRow.appendChild(createSvgIcon('calendar'));
    const dateVal = document.createElement('span');
    dateVal.className = 'meta-value';
    const dateLabel = document.createElement('span');
    dateLabel.className = 'meta-label';
    dateLabel.textContent = item.status === 'lost' ? 'Date Lost: ' : 'Date Found: ';
    const timeEl = document.createElement('time');
    timeEl.setAttribute('datetime', item.date);
    timeEl.textContent = CB.formatDisplayDate(item.date);
    dateVal.appendChild(dateLabel);
    dateVal.appendChild(timeEl);
    dateRow.appendChild(dateVal);
    meta.appendChild(dateRow);

    // Contact row (email only)
    const emailRow = document.createElement('div');
    emailRow.className = 'meta-row';
    emailRow.appendChild(createSvgIcon('email'));
    const emailVal = document.createElement('span');
    emailVal.className = 'meta-value';
    const emailLabel = document.createElement('span');
    emailLabel.className = 'meta-label';
    emailLabel.textContent = 'Contact: ';
    const emailLink = document.createElement('a');
    emailLink.className = 'contact-link';
    emailLink.href = 'mailto:' + item.contactEmail;
    emailLink.textContent = item.contactEmail;
    emailLink.setAttribute(
      'aria-label',
      'Email ' + item.contactEmail + ' about ' + item.name
    );
    emailVal.appendChild(emailLabel);
    emailVal.appendChild(emailLink);
    emailRow.appendChild(emailVal);
    meta.appendChild(emailRow);

    body.appendChild(meta);
    article.appendChild(body);

    // Footer action
    const footer = document.createElement('div');
    footer.className = 'item-card-footer';

    const returnBtn = document.createElement('button');
    returnBtn.type = 'button';
    if (item.returned) {
      returnBtn.className = 'btn btn-return is-returned';
      returnBtn.disabled = true;
      returnBtn.setAttribute('aria-disabled', 'true');
      returnBtn.textContent = 'Returned';
    } else {
      returnBtn.className = 'btn btn-return';
      returnBtn.dataset.action = 'mark-returned';
      returnBtn.dataset.itemId = item.id;
      returnBtn.setAttribute('aria-label', 'Mark ' + item.name + ' as returned');
      returnBtn.textContent = 'Mark as Returned';
    }

    footer.appendChild(returnBtn);
    article.appendChild(footer);

    return article;
  }

  function hasActiveFilters() {
    return (
      state.filters.query.trim() !== '' ||
      state.filters.status !== 'all' ||
      state.filters.category !== 'all'
    );
  }

  function syncFilterControlsUI() {
    els.searchInput.value = state.filters.query;
    els.clearSearchBtn.hidden = state.filters.query.length === 0;
    els.categoryFilter.value = state.filters.category;
    els.sortFilter.value = state.filters.sort;

    els.statusFilterBtns.forEach(function (btn) {
      const isMatch = btn.dataset.statusFilter === state.filters.status;
      btn.classList.toggle('is-active', isMatch);
      btn.setAttribute('aria-pressed', isMatch ? 'true' : 'false');
    });

    els.clearFiltersBtn.hidden = !hasActiveFilters();
  }

  function renderBoard() {
    syncFilterControlsUI();

    const filteredItems = CB.filterAndSortItems(state.items, state.filters);
    const totalCount = state.items.length;
    const shownCount = filteredItems.length;

    if (totalCount === 0) {
      els.resultsCount.textContent = '0 items reported';
    } else if (shownCount === totalCount && !hasActiveFilters()) {
      els.resultsCount.textContent =
        'Showing ' + totalCount + (totalCount === 1 ? ' item' : ' items');
    } else {
      els.resultsCount.textContent =
        'Showing ' +
        shownCount +
        ' of ' +
        totalCount +
        (totalCount === 1 ? ' item' : ' items');
    }

    els.itemsGrid.innerHTML = '';

    if (filteredItems.length === 0) {
      els.itemsGrid.hidden = true;
      els.emptyState.hidden = false;

      if (totalCount === 0) {
        els.emptyStateTitle.textContent = 'No items reported yet';
        els.emptyStateMessage.textContent =
          'Use the report form to post a lost or found item on campus.';
        els.emptyStateAction.textContent = 'Report an Item';
        els.emptyStateAction.dataset.emptyAction = 'focus-form';
      } else if (
        state.filters.status === 'returned' &&
        state.filters.query.trim() === '' &&
        state.filters.category === 'all'
      ) {
        els.emptyStateTitle.textContent = 'No returned items yet';
        els.emptyStateMessage.textContent =
          'Items marked as returned will appear here for reference.';
        els.emptyStateAction.textContent = 'Show All Items';
        els.emptyStateAction.dataset.emptyAction = 'reset-filters';
      } else {
        els.emptyStateTitle.textContent = 'No matching items found';
        els.emptyStateMessage.textContent =
          'Try a different search term, status filter, or category.';
        els.emptyStateAction.textContent = 'Clear Search & Filters';
        els.emptyStateAction.dataset.emptyAction = 'reset-filters';
      }
      return;
    }

    els.itemsGrid.hidden = false;
    els.emptyState.hidden = true;

    const fragment = document.createDocumentFragment();
    filteredItems.forEach(function (item) {
      fragment.appendChild(createItemCard(item));
    });
    els.itemsGrid.appendChild(fragment);
  }

  function renderAll() {
    renderStats();
    renderBoard();
  }

  function resetFilters() {
    state.filters.query = '';
    state.filters.status = 'all';
    state.filters.category = 'all';
    renderBoard();
  }

  function handleFormSubmit(event) {
    event.preventDefault();
    state.hasSubmittedOnce = true;
    const today = CB.getTodayLocalDateString();
    els.itemDate.max = today;

    const values = getFormValues();
    const validation = CB.validateReportInput(values, {
      today: today,
    });

    clearAllFieldErrors();

    if (!validation.isValid) {
      const errorKeys = Object.keys(validation.errors);
      errorKeys.forEach(function (key) {
        setFieldError(key, validation.errors[key]);
      });

      const count = errorKeys.length;
      showFormFeedback(
        'error',
        'Please fix the ' +
          count +
          (count === 1 ? ' highlighted field' : ' highlighted fields') +
          ' below before submitting.'
      );

      const firstKey = errorKeys[0];
      const firstControl = els.fieldControls[firstKey];
      if (firstControl && typeof firstControl.focus === 'function') {
        firstControl.focus();
      }
      return;
    }

    const newItem = CB.createItemRecord(validation.sanitized, new Date());
    state.items.unshift(newItem);

    const saveRes = CB.saveItems(state.items);
    if (!saveRes.ok && saveRes.error) {
      showToast(saveRes.error, { type: 'error' });
    }

    // Ensure the newly posted item is immediately visible on the board
    const matchesCurrentFilters =
      CB.filterAndSortItems([newItem], state.filters).length === 1;
    if (!matchesCurrentFilters) {
      state.filters.query = '';
      state.filters.status = 'all';
      state.filters.category = 'all';
    }

    els.reportForm.reset();
    clearAllFieldErrors();
    state.hasSubmittedOnce = false;
    state.touchedFields.clear();
    updateDescCounter();

    const statusLabel = newItem.status === 'lost' ? 'Lost' : 'Found';
    showFormFeedback(
      'success',
      statusLabel + ' report submitted for "' + newItem.name + '".'
    );
    showToast('Added "' + newItem.name + '" (' + statusLabel + ') to the board.', {
      type: 'success',
    });

    renderAll();
  }

  function markItemAsReturned(itemId) {
    const index = state.items.findIndex(function (item) {
      return item.id === itemId;
    });
    if (index === -1 || state.items[index].returned) {
      return;
    }

    const target = state.items[index];
    const previousReturnedAt = target.returnedAt;

    state.items[index] = Object.assign({}, target, {
      returned: true,
      returnedAt: new Date().toISOString(),
    });

    const saveRes = CB.saveItems(state.items);
    if (!saveRes.ok && saveRes.error) {
      showToast(saveRes.error, { type: 'error' });
    }

    renderAll();

    // Keep keyboard focus predictable if the card moved out of an active Lost/Found filter
    if (state.filters.status === 'lost' || state.filters.status === 'found') {
      els.resultsCount.setAttribute('tabindex', '-1');
      els.resultsCount.focus({ preventScroll: true });
    }

    showToast('Marked "' + target.name + '" as returned.', {
      type: 'success',
      actionLabel: 'Undo',
      duration: 7000,
      onAction: function () {
        const undoIdx = state.items.findIndex(function (it) {
          return it.id === itemId;
        });
        if (undoIdx === -1) {
          return;
        }
        state.items[undoIdx] = Object.assign({}, state.items[undoIdx], {
          returned: false,
          returnedAt: previousReturnedAt || null,
        });
        CB.saveItems(state.items);
        renderAll();
        showToast('Restored "' + target.name + '" as active.', {
          type: 'success',
        });
      },
    });
  }

  function handleResetSampleData() {
    const res = CB.resetToSampleItems(undefined, new Date());
    state.items = res.items;
    state.filters.query = '';
    state.filters.status = 'all';
    state.filters.category = 'all';
    state.filters.sort = 'newest';
    state.hasSubmittedOnce = false;
    state.touchedFields.clear();

    els.toastRegion.innerHTML = '';
    clearAllFieldErrors();
    showFormFeedback('', '');
    renderAll();

    if (res.error) {
      showToast(res.error, { type: 'error' });
    } else {
      showToast('Restored the 10 initial sample items.', { type: 'success' });
    }
  }

  function bindEvents() {
    els.reportForm.addEventListener('submit', handleFormSubmit);

    els.statusInputs.forEach(function (radio) {
      radio.addEventListener('change', function () {
        if (els.formFeedback.classList.contains('form-alert--success')) {
          showFormFeedback('', '');
        }
        state.touchedFields.add('status');
        validateSingleField('status');
      });
    });

    const fieldBindings = [
      { key: 'name', el: els.itemName, event: 'input' },
      { key: 'category', el: els.itemCategory, event: 'change' },
      { key: 'description', el: els.itemDescription, event: 'input' },
      { key: 'location', el: els.itemLocation, event: 'input' },
      { key: 'date', el: els.itemDate, event: 'change' },
      { key: 'contactEmail', el: els.itemEmail, event: 'input' },
    ];

    fieldBindings.forEach(function (binding) {
      binding.el.addEventListener('blur', function () {
        state.touchedFields.add(binding.key);
        validateSingleField(binding.key);
      });
      binding.el.addEventListener(binding.event, function () {
        if (els.formFeedback.classList.contains('form-alert--success')) {
          showFormFeedback('', '');
        }
        if (binding.key === 'description') {
          updateDescCounter();
        }
        validateSingleField(binding.key);
      });
    });

    els.searchInput.addEventListener('input', function () {
      state.filters.query = els.searchInput.value;
      renderBoard();
    });

    els.clearSearchBtn.addEventListener('click', function () {
      state.filters.query = '';
      renderBoard();
      els.searchInput.focus();
    });

    els.statusFilterBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.filters.status = btn.dataset.statusFilter || 'all';
        renderBoard();
      });
    });

    els.categoryFilter.addEventListener('change', function () {
      state.filters.category = els.categoryFilter.value;
      renderBoard();
    });

    els.sortFilter.addEventListener('change', function () {
      state.filters.sort = els.sortFilter.value;
      renderBoard();
    });

    els.clearFiltersBtn.addEventListener('click', function () {
      resetFilters();
    });

    els.emptyStateAction.addEventListener('click', function () {
      if (els.emptyStateAction.dataset.emptyAction === 'focus-form') {
        els.statusInputs[0].focus();
      } else {
        resetFilters();
      }
    });

    els.itemsGrid.addEventListener('click', function (event) {
      const btn = event.target.closest('[data-action="mark-returned"]');
      if (!btn) {
        return;
      }
      const itemId = btn.dataset.itemId;
      if (itemId) {
        markItemAsReturned(itemId);
      }
    });

    els.resetDemoBtn.addEventListener('click', function () {
      if (typeof els.confirmDialog.showModal === 'function') {
        els.confirmDialog.showModal();
      } else {
        handleResetSampleData();
      }
    });

    els.dialogCancelBtn.addEventListener('click', function () {
      els.confirmDialog.close();
    });

    els.dialogConfirmBtn.addEventListener('click', function () {
      els.confirmDialog.close();
      handleResetSampleData();
    });

    els.confirmDialog.addEventListener('click', function (event) {
      if (event.target === els.confirmDialog) {
        els.confirmDialog.close();
      }
    });
  }

  function init() {
    cacheElements();
    populateCategories();
    els.itemDate.max = CB.getTodayLocalDateString();
    els.itemDate.min = '2000-01-01';
    updateDescCounter();

    const loadResult = CB.loadItems(undefined, new Date());
    state.items = loadResult.items;

    bindEvents();
    renderAll();

    if (loadResult.error) {
      showToast(loadResult.error, { type: 'error', duration: 7000 });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(typeof window !== 'undefined' ? window : globalThis);
