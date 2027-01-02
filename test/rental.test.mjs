import test from "node:test";
import assert from "node:assert/strict";
import { daysLabel, rentalMessage, rentalProblem, today } from "../shop/rental.mjs";
const ok = { qty: "10", from: "2027-02-27", to: "2027-03-01", use: "Training or class", kind: "Mac" };
test("counts both the first and last day, across months", () => {
  assert.equal(daysLabel("2027-02-27", "2027-03-01"), "3 days");
  assert.equal(daysLabel("2027-02-27", "2027-02-27"), "1 day");
  assert.equal(daysLabel("2027-03-13", "2027-03-15"), "3 days"); // clocks change
  assert.equal(daysLabel("2027-03-02", "2027-03-01"), "");
});
test("today is Toronto's day, not UTC's", () => assert.equal(today(new Date("2027-01-02T03:00:00Z")), "2027-01-01"));
test("asks for what is missing or wrong", () => {
  const p = (x) => rentalProblem({ ...ok, ...x }, "2027-02-01");
  assert.equal(p({}), "");
  assert.equal(p({ from: "2027-02-01", to: "2027-02-01" }), "");
  for (const qty of ["", "0", "-2", "1.5"]) assert.match(p({ qty }), /how many/);
  assert.match(p({ qty: "201" }), /call us/);
  assert.match(p({ from: "" }), /first and last/);
  assert.match(p({ from: "2027-02-30" }), /first and last/);
  assert.match(p({ from: "2027-01-31" }), /passed/);
  assert.match(p({ to: "2027-02-26" }), /before/);
});
test("the email says it all, and the subject fits the Worker's 60 characters", () => {
  const { topic, message } = rentalMessage({ ...ok, qty: "200", delivery: true, place: " M5V ", org: "Acme", software: "Zoom", notes: "Two spares" });
  assert.equal(topic, "Laptop rental: 200, from Feb 27, 2027");
  assert.ok(topic.length <= 60);
  assert.equal(message, "How many: 200 laptops\nFirst day: Feb 27, 2027\nLast day: Mar 1, 2027\nLength: 3 days\nWhat for: Training or class\nKind of laptop: Mac\nSoftware or extras: Zoom\nGetting them: Asked about delivery to: M5V\nCompany or group: Acme\n\nTwo spares");
  assert.doesNotMatch(rentalMessage(ok).message, /undefined|Software|Company/);
});
