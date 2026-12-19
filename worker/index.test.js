// Unit tests for the contact Worker: `npm test` (node --test, no extra dependencies).
import { test } from "node:test";
import assert from "node:assert/strict";
import worker, { validate, buildEmail, turnstileOk, handleContact } from "./index.js";

const good = {
  name: "Maria Example",
  email: "maria@example.com",
  app: "Two Cents",
  kind: "A problem",
  device: "iPhone 17, iOS 27.2",
  message: "The budget doesn't sync after I invite my husband.",
};

function form(fields) {
  const f = new FormData();
  for (const [k, v] of Object.entries(fields)) f.append(k, v);
  return f;
}

function env(overrides = {}) {
  const sent = [];
  return {
    sent,
    CONTACT_FROM: "contact@bismancatholic.app",
    CONTACT_TO: "owner@example.com",
    TURNSTILE_SECRET_KEY: "secret",
    EMAIL: { send: async (m) => { sent.push(m); return { messageId: "1" }; } },
    ASSETS: { fetch: async () => new Response("asset") },
    ...overrides,
  };
}

function post(fields) {
  return new Request("https://bismancatholic.app/contact/send", {
    method: "POST",
    body: form(fields),
    headers: { "cf-connecting-ip": "203.0.113.9" },
  });
}

test("validate accepts a complete form and trims it", () => {
  const v = validate(form({ ...good, name: "  Maria\r\nExample ", message: "  hello there, friend\r\n" }));
  assert.equal(v.name, "Maria Example");
  assert.equal(v.message, "hello there, friend");
});

test("validate rejects bad fields", () => {
  for (const bad of [
    { name: "" },
    { email: "not-an-email" },
    { email: "a@b.c<x@y.z>" },
    { app: "Another app" },
    { kind: "Spam" },
    { message: "short" },
    { message: "x".repeat(5001) },
    { name: "x".repeat(101) },
  ]) {
    assert.equal(validate(form({ ...good, ...bad })), null, JSON.stringify(bad));
  }
});

test("buildEmail sends to CONTACT_TO with the visitor as reply-to", () => {
  const m = buildEmail(validate(form(good)), env());
  assert.equal(m.to, "owner@example.com");
  assert.deepEqual(m.replyTo, { email: "maria@example.com", name: "Maria Example" });
  assert.equal(m.subject, "[Two Cents] Problem from Maria Example");
  assert.match(m.text, /Device: iPhone 17/);
  assert.match(m.text, /doesn't sync/);
});

test("turnstileOk needs a token and a passing siteverify", async () => {
  const ok = async () => new Response(JSON.stringify({ success: true }));
  const no = async () => new Response(JSON.stringify({ success: false, "error-codes": ["invalid-input-response"] }));
  assert.equal(await turnstileOk("", "1.2.3.4", env(), ok), false);
  assert.equal(await turnstileOk("tok", "1.2.3.4", env({ TURNSTILE_SECRET_KEY: "" }), ok), false);
  assert.equal(await turnstileOk("tok", "1.2.3.4", env(), no), false);
  assert.equal(await turnstileOk("tok", "1.2.3.4", env(), ok), true);
});

test("the honeypot pretends to succeed and sends nothing", async () => {
  const e = env();
  const res = await handleContact(post({ ...good, website: "http://spam.example" }), e);
  assert.equal(res.status, 303);
  assert.equal(res.headers.get("location"), "https://bismancatholic.app/contact/sent/");
  assert.equal(e.sent.length, 0);
});

test("an invalid form goes to the problem page", async () => {
  const res = await handleContact(post({ ...good, message: "hi" }), env());
  assert.equal(res.headers.get("location"), "https://bismancatholic.app/contact/problem/");
});

test("the rate limit stops a sender", async () => {
  const e = env({ CONTACT_LIMITER: { limit: async () => ({ success: false }) } });
  const res = await handleContact(post(good), e);
  assert.equal(res.headers.get("location"), "https://bismancatholic.app/contact/problem/");
  assert.equal(e.sent.length, 0);
});

test("only POST is allowed, and other paths go to the assets", async () => {
  const e = env();
  const get = await worker.fetch(new Request("https://bismancatholic.app/contact/send"), e);
  assert.equal(get.status, 405);
  const page = await worker.fetch(new Request("https://bismancatholic.app/twocents/"), e);
  assert.equal(await page.text(), "asset");
});

test("www redirects to the bare domain, keeping the path and query", async () => {
  const e = env();
  const res = await worker.fetch(new Request("https://www.bismancatholic.app/twocents/support/?q=1#x"), e);
  assert.equal(res.status, 301);
  assert.equal(res.headers.get("location"), "https://bismancatholic.app/twocents/support/?q=1");
  const post = await worker.fetch(new Request("http://www.bismancatholic.app/contact/send", { method: "POST" }), e);
  assert.equal(post.status, 301);
  assert.equal(post.headers.get("location"), "https://bismancatholic.app/contact/send");
});
