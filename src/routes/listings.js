const { Router } = require("express");
const { v4: uuidv4 } = require("uuid");
const store = require("../store");

const router = Router();

// ---------------------------------------------------------------------------
// GET /api/listings — list all listings
// ---------------------------------------------------------------------------
router.get("/", (_req, res) => {
  res.json(store.getAll());
});

// ---------------------------------------------------------------------------
// GET /api/listings/:id — get a single listing
// ---------------------------------------------------------------------------
router.get("/:id", (req, res) => {
  const listing = store.getById(req.params.id);
  if (!listing) {
    return res.status(404).json({ error: "Listing not found" });
  }
  res.json(listing);
});

// ---------------------------------------------------------------------------
// POST /api/listings — create a new listing
// ---------------------------------------------------------------------------
router.post("/", (req, res) => {
  const { title, description, price } = req.body;

  // Basic validation
  const errors = [];
  if (!title || typeof title !== "string") {
    errors.push("title is required and must be a string");
  }
  if (description !== undefined && typeof description !== "string") {
    errors.push("description must be a string");
  }
  if (price === undefined || typeof price !== "number" || price < 0) {
    errors.push("price is required and must be a non-negative number");
  }
  if (errors.length > 0) {
    return res.status(400).json({ errors });
  }

  const now = new Date().toISOString();
  const listing = store.create({
    id: uuidv4(),
    title,
    description: description || "",
    price,
    createdAt: now,
    updatedAt: now,
  });

  res.status(201).json(listing);
});

// ---------------------------------------------------------------------------
// PUT /api/listings/:id — update an existing listing (full update)
// ---------------------------------------------------------------------------
router.put("/:id", (req, res) => {
  const { title, description, price } = req.body;

  // Validate that the listing exists
  if (!store.getById(req.params.id)) {
    return res.status(404).json({ error: "Listing not found" });
  }

  // Validation
  const errors = [];
  if (!title || typeof title !== "string") {
    errors.push("title is required and must be a string");
  }
  if (description !== undefined && typeof description !== "string") {
    errors.push("description must be a string");
  }
  if (price === undefined || typeof price !== "number" || price < 0) {
    errors.push("price is required and must be a non-negative number");
  }
  if (errors.length > 0) {
    return res.status(400).json({ errors });
  }

  const updated = store.update(req.params.id, {
    title,
    description: description || "",
    price,
  });

  res.json(updated);
});

// ---------------------------------------------------------------------------
// PATCH /api/listings/:id — partially update a listing
// ---------------------------------------------------------------------------
router.patch("/:id", (req, res) => {
  if (!store.getById(req.params.id)) {
    return res.status(404).json({ error: "Listing not found" });
  }

  const { title, description, price } = req.body;
  const errors = [];

  if (title !== undefined && typeof title !== "string") {
    errors.push("title must be a string");
  }
  if (description !== undefined && typeof description !== "string") {
    errors.push("description must be a string");
  }
  if (price !== undefined && (typeof price !== "number" || price < 0)) {
    errors.push("price must be a non-negative number");
  }
  if (errors.length > 0) {
    return res.status(400).json({ errors });
  }

  const fields = {};
  if (title !== undefined) fields.title = title;
  if (description !== undefined) fields.description = description;
  if (price !== undefined) fields.price = price;

  const updated = store.update(req.params.id, fields);
  res.json(updated);
});

// ---------------------------------------------------------------------------
// DELETE /api/listings/:id — delete a listing
// ---------------------------------------------------------------------------
router.delete("/:id", (req, res) => {
  const existed = store.delete(req.params.id);
  if (!existed) {
    return res.status(404).json({ error: "Listing not found" });
  }
  res.status(204).end();
});

module.exports = router;
