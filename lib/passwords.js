const { randomBytes, scrypt, timingSafeEqual } = require('crypto')
const { promisify } = require('util')

const scryptAsync = promisify(scrypt)
const keyLength = 64
const encodedPasswordPattern = /^scrypt\$([a-f0-9]{32})\$([a-f0-9]{128})$/i

const hashPassword = async (password) => {
  const salt = randomBytes(16).toString('hex')
  const derivedKey = await scryptAsync(password, salt, keyLength)
  return `scrypt$${salt}$${derivedKey.toString('hex')}`
}

const verifyPassword = async (password, storedPassword) => {
  if (typeof password !== 'string' || typeof storedPassword !== 'string') {
    return { valid: false, needsRehash: false }
  }

  const match = encodedPasswordPattern.exec(storedPassword)
  if (!match) {
    const provided = Buffer.from(password)
    const stored = Buffer.from(storedPassword)
    const valid = provided.length === stored.length && timingSafeEqual(provided, stored)
    return { valid, needsRehash: valid }
  }

  const [, salt, encodedKey] = match
  const expectedKey = Buffer.from(encodedKey, 'hex')
  const actualKey = await scryptAsync(password, salt, keyLength)
  return {
    valid: timingSafeEqual(actualKey, expectedKey),
    needsRehash: false
  }
}

module.exports = { hashPassword, verifyPassword }
