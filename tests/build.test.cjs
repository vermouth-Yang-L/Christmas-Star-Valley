const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const read = name => fs.readFileSync('dist/' + name + '.html', 'utf8')

for (const name of ['index', 'mobile']) {
  test(name + ' bundles the map, gallery, audio and notices', () => {
    const html = read(name)
    for (const marker of ['atlasMap', 'nextGift', 'data:audio/mpeg;base64,',
      'data:image/webp;base64,', '玛卡巴卡', 'cannon.js Authors', 'three.js authors']) {
      assert.ok(html.includes(marker), marker)
    }
    assert.ok((html.match(/data:image\/jpeg;base64,/g) || []).length >= 10)
    assert.ok(!/\/\*CODE\*\/|frame\.srcdoc=PAYLOAD|window\.game=|[A-Z]:[\\/]Users[\\/]/.test(html))
    assert.ok(!/<(?:script|link|img)\b[^>]*(?:src|href)=["']https?:/i.test(html))
  })
}

test('only mobile uses the rotated touch shell', () => {
  const mobile = read('mobile')
  assert.ok(mobile.includes('rotate(90deg)'))
  const payload = mobile.split('frame.srcdoc=')[1].split('\n')[0]
  const document = JSON.parse(payload)
  for (const id of ['thumb', 'puck', 'primary', 'lift', 'sink', 'world']) {
    assert.ok(document.includes('id="' + id + '"'), id)
  }
  assert.ok(!read('index').includes('id="thumb"'))
})
