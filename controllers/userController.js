const User = require('../models/User')
const { hashPassword, verifyPassword } = require('../lib/passwords')

const publicUser = (user) => {
  const result = user.toObject ? user.toObject() : { ...user }
  delete result.password
  return result
}

const isDuplicateEmail = (error) => error && error.code === 11000

module.exports = {
  async createUser(req, res) {
    const userProps = req.body
    if (
      !userProps ||
      typeof userProps !== 'object' ||
      typeof userProps.email !== 'string' ||
      typeof userProps.password !== 'string' ||
      userProps.password.length === 0
    ) {
      return res.status(400).json({ msg: 'Email and password are required.' })
    }

    try {
      const user = await User.create({
        ...userProps,
        password: await hashPassword(userProps.password)
      })
      return res.status(201).json(publicUser(user))
    } catch (error) {
      if (isDuplicateEmail(error)) {
        return res.status(409).json({ msg: 'An account with that email already exists.' })
      }
      return res.status(400).json({ msg: error.message })
    }
  },

  async getUsers(req, res) {
    try {
      const users = await User.find()
      return res.json(users.map(publicUser))
    } catch (error) {
      return res.status(500).json({ msg: error.message })
    }
  },

  async getUser(req, res) {
    const { email, password } = req.body || {}
    if (typeof email !== 'string' || typeof password !== 'string') {
      return res.status(401).json({ msg: 'Invalid email or password.' })
    }

    try {
      const user = await User.findOne({ email })
      if (!user) {
        return res.status(401).json({ msg: 'Invalid email or password.' })
      }

      const result = await verifyPassword(password, user.password)
      if (!result.valid) {
        return res.status(401).json({ msg: 'Invalid email or password.' })
      }

      if (result.needsRehash) {
        user.password = await hashPassword(password)
        await user.save()
      }

      return res.json({ user: publicUser(user) })
    } catch (error) {
      return res.status(500).json({ msg: error.message })
    }
  },

  async updateUser(req, res) {
    const updates = req.body
    if (!updates || typeof updates !== 'object' || Array.isArray(updates)) {
      return res.status(400).json({ msg: 'A user update object is required.' })
    }

    try {
      const safeUpdates = { ...updates }
      if (typeof safeUpdates.password === 'string') {
        if (safeUpdates.password.length === 0) {
          delete safeUpdates.password
        } else {
          safeUpdates.password = await hashPassword(safeUpdates.password)
        }
      } else {
        delete safeUpdates.password
      }

      const user = await User.findByIdAndUpdate(req.params.id, safeUpdates, {
        new: true,
        runValidators: true
      })
      if (!user) {
        return res.status(404).json({ msg: 'User not found.' })
      }
      return res.json(publicUser(user))
    } catch (error) {
      if (isDuplicateEmail(error)) {
        return res.status(409).json({ msg: 'An account with that email already exists.' })
      }
      return res.status(400).json({ msg: error.message })
    }
  },

  async deleteUser(req, res) {
    try {
      const user = await User.findByIdAndDelete(req.params.id)
      if (!user) {
        return res.status(404).json({ msg: 'User not found.' })
      }
      return res.status(204).end()
    } catch (error) {
      return res.status(400).json({ msg: error.message })
    }
  }
}
