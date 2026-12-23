import assert from 'node:assert/strict';
import { test } from 'node:test';
import { speechModel } from './voices.ts';

test('each Russian voice on the list is used', () => {
  assert.equal(speechModel('ru', 'natalia'), 'flux-natalia-ru');
  assert.equal(speechModel('ru', 'olga'), 'flux-olga-ru');
  assert.equal(speechModel('ru', 'polina'), 'flux-polina-ru');
});

test('a missing voice falls back to the default (older app versions send none)', () => {
  assert.equal(speechModel('ru', null), 'flux-natalia-ru');
  assert.equal(speechModel('ru', ''), 'flux-natalia-ru');
});

test('anything not on the list falls back to the default', () => {
  for (const voice of ['vladimir', 'flux-olga-ru', 'Olga', 'constructor', '__proto__', 'olga&model=x', 'olga ']) {
    assert.equal(speechModel('ru', voice), 'flux-natalia-ru', voice);
  }
});

test('the Russian voice never changes English or unknown languages', () => {
  assert.equal(speechModel('en', 'olga'), 'flux-hannah-en');
  assert.equal(speechModel(null, null), 'flux-hannah-en');
  assert.equal(speechModel('constructor', 'olga'), 'flux-hannah-en');
});
