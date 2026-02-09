/**
 * Lightweight integration tests for the Listing API.
 * Uses Node's built-in http module — no test framework required.
 *
 * Run:  npm test        (or)  node test/api.test.js
 */

const http = require("http");
const app = require("../src/app");
const store = require("../src/store");

const PORT = 0; // let OS pick a free port
let server;
let baseUrl;

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function request(method, path, body) {
  return new Promise((resolve, reject) => {
    const url = new URL(path, baseUrl);
    const options = {
      method,
      hostname: url.hostname,
      port: url.port,
      path: url.pathname,
      headers: { "Content-Type": "application/json" },
    };

    const req = http.request(options, (res) => {
      let data = "";
      res.on("data", (chunk) => (data += chunk));
      res.on("end", () => {
        let parsed;
        try {
          parsed = JSON.parse(data);
        } catch {
          parsed = data;
        }
        resolve({ status: res.statusCode, body: parsed });
      });
    });

    req.on("error", reject);
    if (body) req.write(JSON.stringify(body));
    req.end();
  });
}

function assert(condition, message) {
  if (!condition) {
    throw new Error(`ASSERTION FAILED: ${message}`);
  }
}

let passed = 0;
let failed = 0;

async function test(name, fn) {
  try {
    store.clear();
    await fn();
    passed++;
    console.log(`  ✓ ${name}`);
  } catch (err) {
    failed++;
    console.error(`  ✗ ${name}`);
    console.error(`    ${err.message}`);
  }
}

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

async function runTests() {
  console.log("\nListing API Tests\n");

  // -- Root endpoint -------------------------------------------------------
  await test("GET / returns API info", async () => {
    const res = await request("GET", "/");
    assert(res.status === 200, `expected 200, got ${res.status}`);
    assert(res.body.message === "Simple Listing API", "unexpected message");
  });

  // -- CREATE --------------------------------------------------------------
  await test("POST /api/listings creates a listing", async () => {
    const res = await request("POST", "/api/listings", {
      title: "Vintage Chair",
      description: "A nice vintage chair",
      price: 49.99,
    });
    assert(res.status === 201, `expected 201, got ${res.status}`);
    assert(res.body.id, "listing should have an id");
    assert(res.body.title === "Vintage Chair", "title mismatch");
    assert(res.body.price === 49.99, "price mismatch");
    assert(res.body.createdAt, "should have createdAt");
    assert(res.body.updatedAt, "should have updatedAt");
  });

  await test("POST /api/listings rejects missing title", async () => {
    const res = await request("POST", "/api/listings", { price: 10 });
    assert(res.status === 400, `expected 400, got ${res.status}`);
    assert(res.body.errors.length > 0, "should have errors");
  });

  await test("POST /api/listings rejects missing price", async () => {
    const res = await request("POST", "/api/listings", {
      title: "Lamp",
    });
    assert(res.status === 400, `expected 400, got ${res.status}`);
  });

  await test("POST /api/listings rejects negative price", async () => {
    const res = await request("POST", "/api/listings", {
      title: "Lamp",
      price: -5,
    });
    assert(res.status === 400, `expected 400, got ${res.status}`);
  });

  // -- READ ----------------------------------------------------------------
  await test("GET /api/listings returns all listings", async () => {
    await request("POST", "/api/listings", { title: "A", price: 1 });
    await request("POST", "/api/listings", { title: "B", price: 2 });
    const res = await request("GET", "/api/listings");
    assert(res.status === 200, `expected 200, got ${res.status}`);
    assert(Array.isArray(res.body), "body should be an array");
    assert(res.body.length === 2, `expected 2 listings, got ${res.body.length}`);
  });

  await test("GET /api/listings/:id returns a single listing", async () => {
    const created = await request("POST", "/api/listings", {
      title: "Desk",
      price: 120,
    });
    const res = await request("GET", `/api/listings/${created.body.id}`);
    assert(res.status === 200, `expected 200, got ${res.status}`);
    assert(res.body.title === "Desk", "title mismatch");
  });

  await test("GET /api/listings/:id returns 404 for unknown id", async () => {
    const res = await request("GET", "/api/listings/nonexistent");
    assert(res.status === 404, `expected 404, got ${res.status}`);
  });

  // -- UPDATE (PUT) --------------------------------------------------------
  await test("PUT /api/listings/:id updates a listing", async () => {
    const created = await request("POST", "/api/listings", {
      title: "Old Title",
      description: "Old desc",
      price: 10,
    });
    const res = await request("PUT", `/api/listings/${created.body.id}`, {
      title: "New Title",
      description: "New desc",
      price: 20,
    });
    assert(res.status === 200, `expected 200, got ${res.status}`);
    assert(res.body.title === "New Title", "title should be updated");
    assert(res.body.price === 20, "price should be updated");
  });

  await test("PUT /api/listings/:id returns 404 for unknown id", async () => {
    const res = await request("PUT", "/api/listings/nonexistent", {
      title: "X",
      price: 1,
    });
    assert(res.status === 404, `expected 404, got ${res.status}`);
  });

  await test("PUT /api/listings/:id validates input", async () => {
    const created = await request("POST", "/api/listings", {
      title: "T",
      price: 5,
    });
    const res = await request("PUT", `/api/listings/${created.body.id}`, {
      title: "",
      price: -1,
    });
    assert(res.status === 400, `expected 400, got ${res.status}`);
  });

  // -- UPDATE (PATCH) ------------------------------------------------------
  await test("PATCH /api/listings/:id partially updates a listing", async () => {
    const created = await request("POST", "/api/listings", {
      title: "Sofa",
      description: "Comfy",
      price: 300,
    });
    const res = await request("PATCH", `/api/listings/${created.body.id}`, {
      price: 250,
    });
    assert(res.status === 200, `expected 200, got ${res.status}`);
    assert(res.body.price === 250, "price should be updated");
    assert(res.body.title === "Sofa", "title should remain unchanged");
  });

  await test("PATCH /api/listings/:id returns 404 for unknown id", async () => {
    const res = await request("PATCH", "/api/listings/nonexistent", {
      price: 1,
    });
    assert(res.status === 404, `expected 404, got ${res.status}`);
  });

  // -- DELETE --------------------------------------------------------------
  await test("DELETE /api/listings/:id removes a listing", async () => {
    const created = await request("POST", "/api/listings", {
      title: "Gone",
      price: 0,
    });
    const del = await request("DELETE", `/api/listings/${created.body.id}`);
    assert(del.status === 204, `expected 204, got ${del.status}`);

    const get = await request("GET", `/api/listings/${created.body.id}`);
    assert(get.status === 404, "listing should be gone");
  });

  await test("DELETE /api/listings/:id returns 404 for unknown id", async () => {
    const res = await request("DELETE", "/api/listings/nonexistent");
    assert(res.status === 404, `expected 404, got ${res.status}`);
  });

  // -- 404 for unknown routes -----------------------------------------------
  await test("Unknown route returns 404", async () => {
    const res = await request("GET", "/api/nope");
    assert(res.status === 404, `expected 404, got ${res.status}`);
  });

  // -- Summary -------------------------------------------------------------
  console.log(`\n  ${passed} passing, ${failed} failing\n`);
}

// ---------------------------------------------------------------------------
// Bootstrap
// ---------------------------------------------------------------------------

server = app.listen(PORT, () => {
  const addr = server.address();
  baseUrl = `http://127.0.0.1:${addr.port}`;
  runTests()
    .catch((err) => {
      console.error("Unexpected error:", err);
      failed++;
    })
    .finally(() => {
      server.close();
      process.exit(failed > 0 ? 1 : 0);
    });
});
