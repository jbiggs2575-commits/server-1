const test = require('node:test')
const assert = require('node:assert/strict')
const { hashPassword, verifyPassword } = require('../lib/passwords')

test('hashes passwords and verifies only the matching password', async () => {
  const hash = await hashPassword('pool-password')

  assert.notEqual(hash, 'pool-password')
  assert.match(hash, /^scrypt\$[a-f0-9]{32}\$[a-f0-9]{128}$/)
  assert.deepEqual(await verifyPassword('pool-password', hash), {
    valid: true,
    needsRehash: false
  })
  assert.deepEqual(await verifyPassword('wrong-password', hash), {
    valid: false,
    needsRehash: false
  })
})

test('accepts a legacy plaintext password once so it can be rehashed', async () => {
  assert.deepEqual(await verifyPassword('legacy-password', 'legacy-password'), {
    valid: true,
    needsRehash: true
  })
  assert.deepEqual(await verifyPassword('wrong-password', 'legacy-password'), {
    valid: false,
    needsRehash: false
  })
})
