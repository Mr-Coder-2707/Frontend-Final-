import test from "node:test";
import assert from "node:assert/strict";
import { hashPassword, verifyPassword, signToken, verifyToken } from "../src/lib/auth/crypto.ts";

test("password hashes verify only the original password", () => {
  const encoded = hashPassword("correct horse battery staple");
  assert.match(encoded, /^scrypt\$/);
  assert.equal(verifyPassword("correct horse battery staple", encoded), true);
  assert.equal(verifyPassword("wrong password", encoded), false);
  assert.equal(verifyPassword("anything", "malformed"), false);
});

test("session tokens are signed and reject tampering and expiry", () => {
  process.env.AUTH_SECRET = "test-secret-with-at-least-32-characters";
  const claims = { sub: "user-1", companyId: "company-1", role: "EMPLOYEE" };
  const token = signToken(claims, 60);
  const decoded = verifyToken(token);
  assert.equal(decoded.sub, claims.sub);
  assert.equal(decoded.companyId, claims.companyId);
  assert.equal(decoded.role, claims.role);
  assert.ok(decoded.exp > Math.floor(Date.now() / 1000));
  assert.equal(verifyToken(`${token.slice(0, -1)}x`), null);
  assert.equal(verifyToken(signToken(claims, 0)), null);
});
