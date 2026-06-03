/**
 * utils/asyncHandler.js
 *
 * Wraps async route handlers to automatically pass errors to next()
 * eliminating the need for try/catch in every controller.
 *
 * Usage:
 *   router.get('/path', asyncHandler(async (req, res) => { ... }))
 */

function asyncHandler(fn) {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next)
  }
}

module.exports = asyncHandler
