/**
 * In-memory data store for listings.
 *
 * Each listing has the shape:
 *   { id, title, description, price, createdAt, updatedAt }
 */

const listings = new Map();

const store = {
  /** Return all listings as an array. */
  getAll() {
    return Array.from(listings.values());
  },

  /** Return a single listing by id, or undefined. */
  getById(id) {
    return listings.get(id);
  },

  /** Insert a new listing object (must already have an id). */
  create(listing) {
    listings.set(listing.id, listing);
    return listing;
  },

  /** Update an existing listing. Returns the updated listing or null. */
  update(id, fields) {
    const existing = listings.get(id);
    if (!existing) return null;

    const updated = {
      ...existing,
      ...fields,
      id: existing.id, // id is immutable
      createdAt: existing.createdAt, // createdAt is immutable
      updatedAt: new Date().toISOString(),
    };
    listings.set(id, updated);
    return updated;
  },

  /** Delete a listing by id. Returns true if it existed, false otherwise. */
  delete(id) {
    return listings.delete(id);
  },

  /** Remove all listings (useful for tests). */
  clear() {
    listings.clear();
  },
};

module.exports = store;
