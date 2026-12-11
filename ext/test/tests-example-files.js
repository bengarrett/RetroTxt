/*global Downloads */
'use strict';

QUnit.module('example files', {
  before: () => {
    // before all tests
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

QUnit.test('Downloads class : plain text file', async (assert) => {
  const response = await fetch('/test/example_files/downloads/plain_text.txt');
  const content = await response.text();
  const downloads = new Downloads();
  const blob = new Blob([content], { type: 'text/plain' });
  const result = await downloads.parseBlob(blob, { tabid: 1 }, true);
  assert.equal(
    result,
    false,
    'Plain text file should not be flagged as HTML/XML markup'
  );
});

QUnit.test('Downloads class : ANSI art file', async (assert) => {
  try {
    const response = await fetch('/test/example_files/downloads/ansi_art.ans');
    const content = await response.text();
    const downloads = new Downloads();
    const blob = new Blob([content], { type: 'text/plain' });
    const result = await downloads.parseBlob(blob, { tabid: 1 }, true);
    assert.equal(
      result,
      false,
      'Should evaluate to false because ANSI art files are not HTML/XML markup'
    );
  } catch (error) {
    assert.ok(
      false,
      `Should handle ANSI art file exception check: ${error.message}`
    );
  }
});

QUnit.test('Downloads class : NFO text file', async (assert) => {
  const response = await fetch('/test/example_files/downloads/nfo_file.nfo');
  const content = await response.text();
  const downloads = new Downloads();
  const blob = new Blob([content], { type: 'text/plain' });
  const result = await downloads.parseBlob(blob, { tabid: 1 }, true);
  assert.equal(result, false, 'NFO file should not be flagged as markup');
});

QUnit.test('Downloads class : large text file', async (assert) => {
  const response = await fetch('/test/example_files/downloads/large_file.txt');
  const content = await response.text();
  const downloads = new Downloads();
  const blob = new Blob([content], { type: 'text/plain' });
  assert.ok(
    content.length > 1000,
    'Large file should have significant content'
  );
  const result = await downloads.parseBlob(blob, { tabid: 1 }, true);
  assert.equal(result, false, 'Large text file should not be flagged as markup');
});

QUnit.test('Downloads class : malicious content detection', async (assert) => {
  try {
    const response = await fetch(
      '/test/example_files/downloads/malicious_content.html'
    );
    const content = await response.text();
    const downloads = new Downloads();
    //const blob = new Blob([content], { type: 'text/html' });
    const blob = new Blob([content], { type: 'text/plain' });
    const result = await downloads.parseBlob(blob, { tabid: 1 }, true);
    assert.equal(
      result,
      true,
      'Should detect malicious content payload structure'
    );
  } catch (error) {
    assert.ok(false, `Should detect malicious content: ${error.message}`);
  }
});

QUnit.test('Downloads class : Unicode content', async (assert) => {
  const response = await fetch('/test/example_files/downloads/unicode_test.txt');
  const content = await response.text();
  const downloads = new Downloads();
  const blob = new Blob([content], { type: 'text/plain' });
  assert.ok(content.includes('©'), 'Should contain copyright symbol');
  assert.ok(content.includes('😀'), 'Should contain emoji');
  const result = await downloads.parseBlob(blob, { tabid: 1 }, true);
  assert.equal(result, false, 'Unicode text should not be flagged as markup');
});

QUnit.test('Downloads class : file types from content', async (assert) => {
  const testFiles = [
    { path: 'plain_text.txt', type: 'text/plain' },
    { path: 'ansi_art.ans', type: 'text/plain' },
    { path: 'nfo_file.nfo', type: 'text/plain' },
  ];
  for (const testFile of testFiles) {
    const response = await fetch(`/test/example_files/downloads/${testFile.path}`);
    const content = await response.text();
    const downloads = new Downloads();
    const blob = new Blob([content], { type: testFile.type });
    const result = await downloads.parseBlob(blob, { tabid: 1 }, true);
    assert.equal(
      result,
      false,
      `${testFile.path} should not be flagged as markup`
    );
  }
});

QUnit.test('Downloads class : file size validation', async (assert) => {
  const testFiles = [
    { path: 'plain_text.txt', expectedSize: 'small' },
    { path: 'large_file.txt', expectedSize: 'large' },
  ];
  for (const testFile of testFiles) {
    const response = await fetch(`/test/example_files/downloads/${testFile.path}`);
    const content = await response.text();
    const downloads = new Downloads();
    const blob = new Blob([content], { type: 'text/plain' });
    if (testFile.expectedSize === 'small') {
      assert.ok(content.length < 1000, 'Small file should be under 1KB');
    } else {
      assert.ok(content.length > 1000, 'Large file should be over 1KB');
    }
    const result = await downloads.parseBlob(blob, { tabid: 1 }, true);
    assert.equal(result, false, `${testFile.path} should not be flagged as markup`);
  }
});

QUnit.test('Downloads class : multiple files performance', async (assert) => {
  const testFiles = [
    'plain_text.txt',
    'ansi_art.ans',
    'nfo_file.nfo',
    'unicode_test.txt',
  ];
  const startTime = performance.now();
  for (const testFile of testFiles) {
    const response = await fetch(`/test/example_files/downloads/${testFile}`);
    const content = await response.text();
    const downloads = new Downloads();
    const blob = new Blob([content], { type: 'text/plain' });
    const result = await downloads.parseBlob(blob, { tabid: 1 }, true);
    assert.equal(result, false, `${testFile} should not be flagged as markup`);
  }
  const duration = performance.now() - startTime;
  assert.ok(
    duration < 1000,
    `Should process multiple files quickly: ${duration.toFixed(1)}ms`
  );
});

QUnit.test('Downloads class : large file performance', async (assert) => {
  const startTime = performance.now();
  const response = await fetch('/test/example_files/downloads/large_file.txt');
  const content = await response.text();
  const downloads = new Downloads();
  const blob = new Blob([content], { type: 'text/plain' });
  assert.ok(content.length > 1000, 'Should be a large file');
  const result = await downloads.parseBlob(blob, { tabid: 1 }, true);
  assert.equal(result, false, 'Large file should not be flagged as markup');
  const duration = performance.now() - startTime;
  assert.ok(
    duration < 500,
    `Should handle large file quickly: ${duration.toFixed(1)}ms`
  );
});
