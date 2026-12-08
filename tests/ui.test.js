'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT_DIR = path.resolve(__dirname, '..');
const HTML_SOURCE = fs.readFileSync(path.join(ROOT_DIR, 'index.html'), 'utf8');

class FakeClassList {
  constructor(owner) {
    this.owner = owner;
    this.set = new Set();
  }
  _syncFromAttr(val) {
    this.set = new Set(String(val || '').split(/\s+/).filter(Boolean));
  }
  _flushToAttr() {
    this.owner._attrs.class = Array.from(this.set).join(' ');
  }
  add(...tokens) {
    tokens.forEach((t) => t && this.set.add(t));
    this._flushToAttr();
  }
  remove(...tokens) {
    tokens.forEach((t) => this.set.delete(t));
    this._flushToAttr();
  }
  toggle(token, force) {
    if (force === undefined) {
      if (this.set.has(token)) {
        this.set.delete(token);
      } else {
        this.set.add(token);
      }
    } else if (force) {
      this.set.add(token);
    } else {
      this.set.delete(token);
    }
    this._flushToAttr();
    return this.set.has(token);
  }
  contains(token) {
    return this.set.has(token);
  }
}

class FakeNode {
  constructor(nodeType, tagName) {
    this.nodeType = nodeType;
    this.tagName = tagName ? tagName.toUpperCase() : null;
    this.childNodes = [];
    this.parentNode = null;
    this._attrs = {};
    this.dataset = {};
    this._listeners = new Map();
    this._textContent = '';
    this.value = '';
    this.checked = false;
    this.disabled = false;
    this.hidden = false;
    this.focused = false;
    this.classList = new FakeClassList(this);
  }

  get children() {
    return this.childNodes.filter((c) => c.nodeType === 1);
  }

  get firstElementChild() {
    return this.children[0] || null;
  }

  get id() {
    return this._attrs.id || '';
  }
  set id(v) {
    this._attrs.id = String(v);
  }

  get className() {
    return this._attrs.class || '';
  }
  set className(v) {
    this._attrs.class = String(v);
    this.classList._syncFromAttr(v);
  }

  get textContent() {
    if (this.nodeType === 3) {
      return this._textContent;
    }
    return this.childNodes.map((c) => c.textContent).join('');
  }
  set textContent(v) {
    this.childNodes = [];
    if (v !== null && v !== undefined && String(v) !== '') {
      const txt = new FakeNode(3, null);
      txt._textContent = String(v);
      txt.parentNode = this;
      this.childNodes.push(txt);
    }
  }

  set innerHTML(v) {
    if (v === '') {
      this.childNodes = [];
    } else {
      throw new Error('Unexpected non-empty innerHTML write: ' + v);
    }
  }

  appendChild(child) {
    if (child.nodeType === 11) {
      // DocumentFragment
      const items = child.childNodes.slice();
      for (const item of items) {
        this.appendChild(item);
      }
      child.childNodes = [];
      return child;
    }
    if (child.parentNode) {
      child.parentNode.removeChild(child);
    }
    child.parentNode = this;
    this.childNodes.push(child);
    return child;
  }

  removeChild(child) {
    const idx = this.childNodes.indexOf(child);
    if (idx !== -1) {
      this.childNodes.splice(idx, 1);
      child.parentNode = null;
    }
    return child;
  }

  setAttribute(name, val) {
    const str = String(val);
    this._attrs[name] = str;
    if (name === 'class') {
      this.classList._syncFromAttr(str);
    } else if (name === 'hidden') {
      this.hidden = true;
    } else if (name.startsWith('data-')) {
      const camel = name
        .slice(5)
        .replace(/-([a-z])/g, (_, ch) => ch.toUpperCase());
      this.dataset[camel] = str;
    }
  }

  getAttribute(name) {
    return Object.prototype.hasOwnProperty.call(this._attrs, name)
      ? this._attrs[name]
      : null;
  }

  removeAttribute(name) {
    delete this._attrs[name];
    if (name === 'hidden') {
      this.hidden = false;
    }
  }

  addEventListener(type, fn) {
    if (!this._listeners.has(type)) {
      this._listeners.set(type, []);
    }
    this._listeners.get(type).push(fn);
  }

  dispatchEvent(event) {
    const ev = Object.assign(
      {
        type: '',
        target: this,
        defaultPrevented: false,
        preventDefault() {
          this.defaultPrevented = true;
        },
      },
      event
    );
    let cur = this;
    while (cur) {
      const list = cur._listeners.get(ev.type) || [];
      for (const fn of list) {
        fn.call(cur, ev);
      }
      cur = cur.parentNode;
    }
    return !ev.defaultPrevented;
  }

  closest(selector) {
    const attrMatch = selector.match(/^\[([a-z-]+)="([^"]+)"\]$/i);
    let cur = this;
    while (cur) {
      if (attrMatch && cur.nodeType === 1) {
        const attrName = attrMatch[1];
        const expected = attrMatch[2];
        const camel = attrName
          .slice(5)
          .replace(/-([a-z])/g, (_, ch) => ch.toUpperCase());
        if (
          cur.getAttribute(attrName) === expected ||
          (attrName.startsWith('data-') && cur.dataset[camel] === expected)
        ) {
          return cur;
        }
      }
      cur = cur.parentNode;
    }
    return null;
  }

  focus() {
    this.focused = true;
  }
}

function buildAppHarness(storageBacking) {
  const byId = new Map();
  const root = new FakeNode(1, 'body');

  function makeEl(tag, id, extra) {
    const el = new FakeNode(1, tag);
    if (id) {
      el.id = id;
      byId.set(id, el);
    }
    if (extra) {
      Object.assign(el, extra);
    }
    root.appendChild(el);
    return el;
  }

  const statTotal = makeEl('p', 'stat-total');
  const statLost = makeEl('p', 'stat-lost');
  const statFound = makeEl('p', 'stat-found');
  const statReturned = makeEl('p', 'stat-returned');

  const reportForm = makeEl('form', 'report-form');
  const formFeedback = makeEl('div', 'form-feedback', { hidden: true });
  makeEl('div', 'status-group');
  const radioLost = makeEl('input', '', { type: 'radio', name: 'status', value: 'lost' });
  const radioFound = makeEl('input', '', { type: 'radio', name: 'status', value: 'found' });
  const itemName = makeEl('input', 'item-name');
  const itemCategory = makeEl('select', 'item-category');
  const itemDescription = makeEl('textarea', 'item-description');
  const descCounter = makeEl('span', 'desc-counter');
  const itemLocation = makeEl('input', 'item-location');
  const itemDate = makeEl('input', 'item-date');
  const itemEmail = makeEl('input', 'item-email');

  reportForm.reset = function () {
    radioLost.checked = false;
    radioFound.checked = false;
    itemName.value = '';
    itemCategory.value = '';
    itemDescription.value = '';
    itemLocation.value = '';
    itemDate.value = '';
    itemEmail.value = '';
  };

  makeEl('p', 'error-status', { hidden: true });
  makeEl('p', 'error-name', { hidden: true });
  makeEl('p', 'error-category', { hidden: true });
  makeEl('p', 'error-description', { hidden: true });
  makeEl('p', 'error-location', { hidden: true });
  makeEl('p', 'error-date', { hidden: true });
  makeEl('p', 'error-email', { hidden: true });

  makeEl('h2', 'board-heading');
  const resultsCount = makeEl('p', 'results-count');
  const searchInput = makeEl('input', 'search-input');
  const clearSearchBtn = makeEl('button', 'clear-search-btn', { hidden: true });

  const filterAll = makeEl('button', '', { className: 'filter-pill is-active' });
  filterAll.setAttribute('data-status-filter', 'all');
  const filterLost = makeEl('button', '', { className: 'filter-pill' });
  filterLost.setAttribute('data-status-filter', 'lost');
  const filterFound = makeEl('button', '', { className: 'filter-pill' });
  filterFound.setAttribute('data-status-filter', 'found');
  const filterReturned = makeEl('button', '', { className: 'filter-pill' });
  filterReturned.setAttribute('data-status-filter', 'returned');

  const categoryFilter = makeEl('select', 'category-filter');
  const defaultCatOpt = new FakeNode(1, 'option');
  defaultCatOpt.value = 'all';
  defaultCatOpt.textContent = 'All Categories';
  categoryFilter.appendChild(defaultCatOpt);
  categoryFilter.value = 'all';

  const sortFilter = makeEl('select', 'sort-filter');
  sortFilter.value = 'newest';
  const clearFiltersBtn = makeEl('button', 'clear-filters-btn', { hidden: true });

  const itemsGrid = makeEl('div', 'items-grid');
  const emptyState = makeEl('div', 'empty-state', { hidden: true });
  const emptyStateTitle = makeEl('h3', 'empty-state-title');
  const emptyStateMessage = makeEl('p', 'empty-state-message');
  const emptyStateAction = makeEl('button', 'empty-state-action');

  const toastRegion = makeEl('div', 'toast-region');
  const resetDemoBtn = makeEl('button', 'reset-demo-btn');
  const confirmDialog = makeEl('dialog', 'confirm-dialog');
  confirmDialog.isOpen = false;
  confirmDialog.showModal = function () {
    confirmDialog.isOpen = true;
  };
  confirmDialog.close = function () {
    confirmDialog.isOpen = false;
  };
  const dialogCancelBtn = makeEl('button', 'dialog-cancel-btn');
  const dialogConfirmBtn = makeEl('button', 'dialog-confirm-btn');

  const documentMock = {
    readyState: 'complete',
    getElementById(id) {
      return byId.get(id) || null;
    },
    querySelectorAll(sel) {
      if (sel === 'input[name="status"]') {
        return [radioLost, radioFound];
      }
      if (sel === '[data-status-filter]') {
        return [filterAll, filterLost, filterFound, filterReturned];
      }
      return [];
    },
    createElement(tag) {
      return new FakeNode(1, tag);
    },
    createElementNS(_ns, tag) {
      return new FakeNode(1, tag);
    },
    createTextNode(text) {
      const n = new FakeNode(3, null);
      n._textContent = String(text);
      return n;
    },
    createDocumentFragment() {
      return new FakeNode(11, null);
    },
    addEventListener() {},
  };

  const localStorageMock = {
    getItem(k) {
      return Object.prototype.hasOwnProperty.call(storageBacking, k)
        ? storageBacking[k]
        : null;
    },
    setItem(k, v) {
      storageBacking[k] = String(v);
    },
  };

  const sandbox = {
    console,
    Date,
    Math,
    Set,
    Array,
    Object,
    String,
    Number,
    Boolean,
    Intl,
    JSON,
    RegExp,
    Error,
    setTimeout,
    clearTimeout,
    document: documentMock,
  };
  sandbox.window = sandbox;
  sandbox.globalThis = sandbox;
  sandbox.localStorage = localStorageMock;

  const ctx = vm.createContext(sandbox);
  for (const file of ['js/data.js', 'js/validation.js', 'js/storage.js', 'js/app.js']) {
    const code = fs.readFileSync(path.join(ROOT_DIR, file), 'utf8');
    vm.runInContext(code, ctx, { filename: file });
  }

  return {
    els: {
      statTotal,
      statLost,
      statFound,
      statReturned,
      reportForm,
      formFeedback,
      radioLost,
      radioFound,
      itemName,
      itemCategory,
      itemDescription,
      descCounter,
      itemLocation,
      itemDate,
      itemEmail,
      resultsCount,
      searchInput,
      clearSearchBtn,
      filterAll,
      filterLost,
      filterFound,
      filterReturned,
      categoryFilter,
      sortFilter,
      clearFiltersBtn,
      itemsGrid,
      emptyState,
      emptyStateTitle,
      emptyStateMessage,
      emptyStateAction,
      toastRegion,
      resetDemoBtn,
      confirmDialog,
      dialogCancelBtn,
      dialogConfirmBtn,
    },
    getEl(id) {
      return byId.get(id);
    },
    storageBacking,
  };
}

function findDescendants(node, predicate, out = []) {
  for (const child of node.childNodes) {
    if (predicate(child)) {
      out.push(child);
    }
    findDescendants(child, predicate, out);
  }
  return out;
}

test('index.html has unique IDs, valid label/ARIA references, favicon, and semantic landmarks', () => {
  assert.ok(HTML_SOURCE.includes('<header class="site-header">'));
  assert.ok(HTML_SOURCE.includes('<main id="main-content"'));
  assert.ok(HTML_SOURCE.includes('<footer class="site-footer">'));
  assert.ok(HTML_SOURCE.includes('href="#main-content"'));
  assert.ok(HTML_SOURCE.includes('rel="icon"'));

  const idMatches = Array.from(HTML_SOURCE.matchAll(/\bid="([^"]+)"/g)).map((m) => m[1]);
  const idSet = new Set();
  for (const id of idMatches) {
    assert.equal(idSet.has(id), false, `Duplicate HTML id found: ${id}`);
    idSet.add(id);
  }

  const forMatches = Array.from(HTML_SOURCE.matchAll(/\bfor="([^"]+)"/g)).map((m) => m[1]);
  for (const targetId of forMatches) {
    assert.ok(idSet.has(targetId), `<label for="${targetId}"> targets missing ID`);
  }

  const ariaRefMatches = Array.from(
    HTML_SOURCE.matchAll(/\b(?:aria-describedby|aria-labelledby)="([^"]+)"/g)
  );
  for (const match of ariaRefMatches) {
    for (const token of match[1].split(/\s+/)) {
      assert.ok(idSet.has(token), `ARIA reference "${token}" targets missing ID`);
    }
  }
});

test('app.js end-to-end flows: initial load, validation, create, XSS safety, search/filter, return/undo, persistence, reset', () => {
  const storageBacking = {};
  const app = buildAppHarness(storageBacking);
  const { els } = app;

  // 1. Initial load with 10 sample items
  assert.equal(els.statTotal.textContent, '10');
  assert.equal(els.statLost.textContent, '5');
  assert.equal(els.statFound.textContent, '4');
  assert.equal(els.statReturned.textContent, '1');
  assert.equal(els.itemsGrid.children.length, 10);
  assert.equal(els.resultsCount.textContent, 'Showing 10 items');

  // 2. Empty submit shows errors for all 7 required fields
  els.reportForm.dispatchEvent({ type: 'submit' });
  assert.equal(els.formFeedback.hidden, false);
  assert.ok(els.formFeedback.className.includes('form-alert--error'));
  for (const errId of [
    'error-status',
    'error-name',
    'error-category',
    'error-description',
    'error-location',
    'error-date',
    'error-email',
  ]) {
    const errEl = app.getEl(errId);
    assert.equal(errEl.hidden, false, `Expected ${errId} to be visible`);
    assert.ok(errEl.textContent.length > 0);
  }

  // 3. Reject phone number in Contact Email
  els.radioLost.checked = true;
  els.itemName.value = 'USB-C Dock';
  els.itemCategory.value = 'Electronics';
  els.itemDescription.value = 'Compact silver hub left by library outlet.';
  els.itemLocation.value = 'Main Library';
  els.itemDate.value = new Date().toISOString().slice(0, 10);
  els.itemEmail.value = '555-123-4567';
  els.reportForm.dispatchEvent({ type: 'submit' });
  assert.equal(app.getEl('error-email').hidden, false);
  assert.ok(app.getEl('error-email').textContent.toLowerCase().includes('phone'));
  assert.equal(els.statTotal.textContent, '10');

  // 4. Valid Lost submit with HTML characters renders safely as literal text and persists
  els.itemName.value = 'USB-C Hub <script>alert(1)</script>';
  els.itemEmail.value = 'Tester@Campus.EDU';
  els.reportForm.dispatchEvent({ type: 'submit' });

  assert.equal(els.statTotal.textContent, '11');
  assert.equal(els.statLost.textContent, '6');
  assert.equal(els.statFound.textContent, '4');
  assert.equal(els.itemsGrid.children.length, 11);
  assert.ok(els.formFeedback.className.includes('form-alert--success'));

  const newCard = els.itemsGrid.children[0];
  const titles = findDescendants(newCard, (n) => n.tagName === 'H3');
  assert.equal(titles[0].textContent, 'USB-C Hub <script>alert(1)</script>');
  const scriptTags = findDescendants(newCard, (n) => n.tagName === 'SCRIPT');
  assert.equal(scriptTags.length, 0);

  // 4b. Valid Found submit updates stats and renders card
  els.radioFound.checked = true;
  els.itemName.value = 'Silver Bike Helmet';
  els.itemCategory.value = 'Personal Items';
  els.itemDescription.value = 'Matte silver commuter helmet left on the east rack.';
  els.itemLocation.value = 'Engineering Building East Rack';
  els.itemDate.value = new Date().toISOString().slice(0, 10);
  els.itemEmail.value = 'found.helper@campus.edu';
  els.reportForm.dispatchEvent({ type: 'submit' });

  assert.equal(els.statTotal.textContent, '12');
  assert.equal(els.statLost.textContent, '6');
  assert.equal(els.statFound.textContent, '5');
  assert.equal(els.statReturned.textContent, '1');
  assert.equal(els.itemsGrid.children.length, 12);

  // 5. Search by name and by description
  els.searchInput.value = 'AirPods';
  els.searchInput.dispatchEvent({ type: 'input' });
  assert.equal(els.itemsGrid.children.length, 1);

  els.searchInput.value = 'commuter helmet';
  els.searchInput.dispatchEvent({ type: 'input' });
  assert.equal(els.itemsGrid.children.length, 1);

  els.clearSearchBtn.dispatchEvent({ type: 'click' });
  assert.equal(els.itemsGrid.children.length, 12);

  // 6. Status and category filters + empty state
  els.filterFound.dispatchEvent({ type: 'click' });
  assert.equal(els.itemsGrid.children.length, 5);

  els.filterLost.dispatchEvent({ type: 'click' });
  assert.equal(els.itemsGrid.children.length, 6);

  els.categoryFilter.value = 'Other';
  els.categoryFilter.dispatchEvent({ type: 'change' });
  assert.equal(els.itemsGrid.hidden, true);
  assert.equal(els.emptyState.hidden, false);
  assert.equal(els.emptyStateTitle.textContent, 'No matching items found');

  els.emptyStateAction.dispatchEvent({ type: 'click' });
  assert.equal(els.emptyState.hidden, true);
  assert.equal(els.itemsGrid.children.length, 12);

  // 7. Mark as Returned + Undo + Re-mark for reload check
  const hubCard = els.itemsGrid.children.find((card) =>
    findDescendants(card, (n) => n.tagName === 'H3')[0].textContent.includes('USB-C Hub')
  );
  assert.ok(hubCard);
  const returnBtn = findDescendants(
    hubCard,
    (n) => n.dataset && n.dataset.action === 'mark-returned'
  )[0];
  assert.ok(returnBtn);
  returnBtn.dispatchEvent({ type: 'click' });

  assert.equal(els.statLost.textContent, '5');
  assert.equal(els.statFound.textContent, '5');
  assert.equal(els.statReturned.textContent, '2');

  // Undo from toast
  const undoBtns = findDescendants(
    els.toastRegion,
    (n) => n.className && n.className.includes('toast-action-btn')
  );
  assert.equal(undoBtns.length, 1);
  undoBtns[0].dispatchEvent({ type: 'click' });
  assert.equal(els.statLost.textContent, '6');
  assert.equal(els.statReturned.textContent, '1');

  // Mark as Returned again so reload verifies persistence of returned status
  const hubCardAgain = els.itemsGrid.children.find((card) =>
    findDescendants(card, (n) => n.tagName === 'H3')[0].textContent.includes('USB-C Hub')
  );
  const returnBtnAgain = findDescendants(
    hubCardAgain,
    (n) => n.dataset && n.dataset.action === 'mark-returned'
  )[0];
  returnBtnAgain.dispatchEvent({ type: 'click' });
  assert.equal(els.statTotal.textContent, '12');
  assert.equal(els.statLost.textContent, '5');
  assert.equal(els.statFound.textContent, '5');
  assert.equal(els.statReturned.textContent, '2');

  // 8. Reload app using same storageBacking -> verifies persistence across page refresh
  const reloadedApp = buildAppHarness(storageBacking);
  assert.equal(reloadedApp.els.statTotal.textContent, '12');
  assert.equal(reloadedApp.els.statLost.textContent, '5');
  assert.equal(reloadedApp.els.statFound.textContent, '5');
  assert.equal(reloadedApp.els.statReturned.textContent, '2');
  assert.equal(reloadedApp.els.itemsGrid.children.length, 12);

  // 9. Reset Sample Data clears any existing stale toasts and restores 10 sample items
  const preResetReturnBtn = findDescendants(
    reloadedApp.els.itemsGrid.children[0],
    (n) => n.dataset && n.dataset.action === 'mark-returned'
  )[0];
  if (preResetReturnBtn) {
    preResetReturnBtn.dispatchEvent({ type: 'click' });
    assert.equal(reloadedApp.els.toastRegion.children.length, 1);
  }
  reloadedApp.els.resetDemoBtn.dispatchEvent({ type: 'click' });
  assert.equal(reloadedApp.els.confirmDialog.isOpen, true);
  reloadedApp.els.dialogConfirmBtn.dispatchEvent({ type: 'click' });
  assert.equal(reloadedApp.els.confirmDialog.isOpen, false);
  assert.equal(reloadedApp.els.toastRegion.children.length, 1);
  assert.equal(reloadedApp.els.statTotal.textContent, '10');
  assert.equal(reloadedApp.els.statLost.textContent, '5');
  assert.equal(reloadedApp.els.statFound.textContent, '4');
  assert.equal(reloadedApp.els.statReturned.textContent, '1');
});
