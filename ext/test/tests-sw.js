/* global askForSettings, Downloads, Engine, Extension, Menu, monitorDownloads, Omnibox, Security, Tab, tabInvoke, Tabs, unexpected, WebBrowser */
'use strict';

try {
  QUnit.module(`service worker`, {
    before: () => {
      // before all tests
      chrome.storage.local.clear(() => {
        const error = chrome.runtime.lastError;
        if (error) console.error(error);
      });
      localStorage.clear();
      sessionStorage.clear();
    },
    beforeEach: () => {
      // before each test
    },
    afterEach: () => {
      // clean up after each test
    },
    after: () => {
      // clean up after all tests
    },
  });
} catch (e) {
  if (e instanceof ReferenceError) {
    const div = document.getElementById(`qunit`),
      h = document.createElement(`p`),
      t = document.createElement(`p`),
      b = document.createElement(`strong`);
    b.style.color = `red`;
    b.textContent = `Unit testing has been disabled in this copy of RetroTxt.`;
    t.textContent = `It depends on the QUnit testing framework which is incompatible with the Extension submission process used by addons.mozilla.org.`;
    h.append(b);
    div.append(h, t);
  }
}

QUnit.test(`Tabs() class`, (assert) => {
  const tabs = new Tabs();
  assert.equal(tabs.tabId, 0, `Tab Id should return 0`);
  tabs.listen();
  if (WebBrowser() === Engine.chrome) tabs.remove();
});

QUnit.test(`Tab() class`, (assert) => {
  const info = { status: `complete`, title: `Example dot com` };
  let tab = new Tab(5, `https://example.com`, info, `onCreated`);
  assert.equal(tab.id, 5, `Mock tab id should be 5`);
  assert.equal(
    tab.url,
    `https://example.com`,
    `Mock tab url should return a URL`
  );
  assert.equal(
    tab.info.status,
    `complete`,
    `Mock tab info status should be returned`
  );
  assert.equal(
    tab.info.title,
    `Example dot com`,
    `Mock info title should be returned`
  );
  assert.equal(tab.menuId, `onCreated`, `Mock tab menu id should be onCreated`);
  assert.ok(tab._validateURLSyntax(), `example.com is a valid URL`);
  tab = new Tab(0, `telnet://example.com`);
  assert.equal(tab._validateURLSyntax(), false, `Is an invalid URI`);
  tab = new Tab(0, `The website title`);
  assert.equal(tab._validateURLSyntax(), false, `Is an invalid URI`);
  tab = new Tab(0, `chrome-extension://...`);
  assert.equal(tab._validateURLSyntax(), false, `Is an invalid URI`);
  tab = new Tab(0, `ftp://...`);
  assert.equal(tab._validateURLSyntax(), false, `Is an invalid URI`);
  tab = new Tab(0, ``);
  assert.equal(tab._validateURLSyntax(), false, `Is an invalid URI`);
  tab = new Tab(0, `https://www.example.com/hello-world/`);
  assert.equal(tab._hostname(), `example.com`, `Should return example.com`);
  tab = new Tab(0, `ftp://example.com`);
  assert.equal(tab._hostname(), `example.com`, `Should return example.com`);
  tab = new Tab(0, `www.example.com`);
  assert.equal(tab._hostname(), `example.com`, `Should return example.com`);
  tab = new Tab(0, `example.com`);
  assert.equal(tab._hostname(), `example.com`, `Should return example.com`);
});

QUnit.test(`Security() class`, (assert) => {
  const blank = new Security();
  assert.equal(blank.permissions, void 0, `This is an invalid declaration`);
  const dls = new Security(`downloads`);
  assert.deepEqual(
    dls.permissions,
    [`downloads`, `downloads.open`],
    `Should return a pair of download items`
  );
  assert.deepEqual(
    dls.test().permissions,
    [`downloads`, `downloads.open`],
    `Should return a pair of download items`
  );
  let https = new Security(`http`, `https://www.example.com/`);
  assert.deepEqual(
    https.test().origins,
    [`*://www.example.com/*`],
    `Should return a pair of example.com origins`
  );
  https = new Security(`http`, `example.com`);
  assert.deepEqual(
    https.test().origins,
    [`*://example.com/*`],
    `Should return a pair of example.com origins`
  );
});

QUnit.test(`Downloads() class`, (assert) => {
  const path = `retrotxt.com/e`;
  const downloads = new Downloads(false);
  assert.equal(downloads.monitor, false, `Downloads monitor should be false`);
  {
    const item = {};
    item.url = `https://${path}/preview_03.ans`;
    item.filename = `preview_03.ans`;
    item.id = 0;
    downloads.item = item;
    downloads._create();
  }
  {
    const item = {};
    item.url = `ftp://${path}/preview_01.ans`;
    item.filename = `preview_01.ans`;
    item.id = 0;
    downloads.item = item;
    downloads._create();
  }
  {
    const item = {};
    item.url = `http://${path}/preview_01.png`;
    item.filename = `preview_01.png`;
    item.id = 0;
    downloads.item = item;
    downloads._create();
  }
  const delta = {};
  delta.filename = {};
  delta.filename.current = `preview_01.ans`;
  downloads.delta = delta;
  assert.equal(
    downloads._setFilename(),
    true,
    `${delta.filename.current} should have been saved to sessionStorage`
  );
  delta.filename.current = `preview_01.png`;
  downloads.delta = delta;
  assert.equal(
    downloads._setFilename(),
    false,
    `${delta.filename.current} should not have been saved to sessionStorage`
  );
});

QUnit.test(`Extension() class`, (assert) => {
  const extension = new Extension();
  assert.equal(
    extension.defaults.get(`textBackgroundScanlines`),
    false,
    `text background scanlines should be false`
  );
  assert.equal(
    extension.defaults.get(`fontFamilyName`),
    `ibm_vga_8x16`,
    `retro font should be ibm_vga_8x16`
  );
});

QUnit.test(`Omnibox() class`, async (assert) => {
  const omnibox = new Omnibox();
  assert.ok(
    omnibox.suggestions instanceof Map,
    `suggestions should be a Map`
  );
  assert.strictEqual(
    omnibox.suggestions.get(`fonts`),
    `RetroTxt - font selection`,
    `fonts suggestion should be registered`
  );
  assert.ok(
    omnibox.keys.includes(`version`) && omnibox.keys.includes(`useful`),
    `default command keys should be populated`
  );

  const fontMatches = omnibox._getMatchingProperties(`fon`);
  assert.strictEqual(fontMatches.length, 1, `'fon' should match 1 command`);
  assert.strictEqual(
    fontMatches[0].content,
    `fonts`,
    `'fon' should match 'fonts'`
  );

  const noMatches = omnibox._getMatchingProperties(`zzz`);
  assert.strictEqual(noMatches.length, 0, `'zzz' should match 0 commands`);

  await omnibox.startup();
  assert.ok(true, `startup() should register omnibox listeners without throwing`);
});

QUnit.test(`Message handlers`, (assert) => {
  let settingsPayload = null;
  askForSettings(false, (res) => {
    settingsPayload = res;
  });
  assert.ok(
    settingsPayload && settingsPayload.response instanceof Map,
    `askForSettings() should respond with extension defaults Map`
  );
  assert.strictEqual(
    settingsPayload.response.get(`fontFamilyName`),
    `ibm_vga_8x16`,
    `defaults should include fontFamilyName`
  );

  const originalStartup = Downloads.prototype.startup;
  let startupArg = null;
  Downloads.prototype.startup = function (val) {
    startupArg = val;
  };
  try {
    monitorDownloads(false, { monitorDownloads: true });
    assert.strictEqual(
      startupArg,
      true,
      `monitorDownloads() should pass boolean flag to Downloads.startup()`
    );
  } finally {
    Downloads.prototype.startup = originalStartup;
  }

  tabInvoke(false, { tabID: 1 });
  assert.ok(true, `tabInvoke() should ignore messages without init`);

  unexpected(false, { unknown: true });
  assert.ok(true, `unexpected() should handle unknown messages without throwing`);
});

QUnit.test(`Menu() class : startup waits for removeAll`, async (assert) => {
  const originalRemoveAll = chrome.contextMenus.removeAll;
  const originalCreate = chrome.contextMenus.create;
  const events = [];

  chrome.contextMenus.removeAll = (callback) => {
    events.push(`removeAll:start`);
    setTimeout(() => {
      events.push(`removeAll:done`);
      if (typeof callback === `function`) callback();
    }, 10);
  };
  chrome.contextMenus.create = (props) => {
    events.push(`create:${props.id}`);
  };

  try {
    const menu = new Menu();
    menu.startup();
    await new Promise((r) => setTimeout(r, 30));
    assert.strictEqual(
      events[0],
      `removeAll:start`,
      `removeAll should be called first`
    );
    assert.strictEqual(
      events[1],
      `removeAll:done`,
      `removeAll should finish before creating new menu items`
    );
  } finally {
    Reflect.set(chrome.contextMenus, `removeAll`, originalRemoveAll);
    Reflect.set(chrome.contextMenus, `create`, originalCreate);
  }
});
