import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { spawnSync } from 'node:child_process'

const markup = fs.readFileSync('index.html', 'utf8')
test('html', () => {
  assert.match(markup, /<!doctype html>/i)
  assert.match(markup, /<title>[^<]+<\/title>/i)
})

test('local assets and actual input behavior', async () => {
  assert.match(markup, /<textarea[^>]*id="textInput"/)
  assert.match(markup, /<span id="charCount">/)
  assert.equal(markup.split('<script src="./script.js"></script>').length, 2)
  assert.ok(markup.includes('href="./style.css"'))
  assert.ok(fs.statSync('style.css').size > 0)
  assert.equal(spawnSync(process.execPath, ['--check', 'script.js']).status, 0)
  const input = new EventTarget()
  input.value = '既存'
  const count = {}
  const root = new EventTarget()
  root.getElementById = id => ({textInput: input, charCount: count})[id]
  globalThis.document = root
  await import('../../script.js')
  root.dispatchEvent(new Event('DOMContentLoaded'))
  assert.equal(String(count.textContent), '2')
  for (const [str, units] of [['a',1],['日本語',3],['😀',2],['é',2],['',0]]) {
    input.value = str
    input.dispatchEvent(new Event('input'))
    assert.equal(String(count.textContent), String(units))
  }
})
