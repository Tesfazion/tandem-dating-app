import test from "node:test";
import assert from "node:assert/strict";
import { passwordPolicyError } from "../src/lib/passwordPolicy.js";
import { getAuthValidationErrors } from "../src/lib/authValidation.js";
import { DEFAULT_FILTERS, getActiveFilterLabels } from "../src/components/discover/filterUtils.js";
import { calculateAge } from "../src/utils/date.js";
import { getCurrentLocation, isValidCoordinates } from "../src/lib/geolocation.js";

test("password policy requires length, mixed case, number, and symbol", () => {
  assert.match(passwordPolicyError("Short1!"), /12 characters/);
  assert.match(passwordPolicyError("longpassword1!"), /uppercase and lowercase/);
  assert.match(passwordPolicyError("LongPassword!!"), /number/);
  assert.match(passwordPolicyError("LongPassword1"), /symbol/);
  assert.equal(passwordPolicyError("LongPassword1!"), "");
});

test("valid sign-up details pass authentication validation", () => {
  assert.deepEqual(getAuthValidationErrors({
    email: "person@example.com",
    password: "LongPassword1!",
    mode: "signup",
    agree: true,
  }), {});
});

test("sign-in requires a password without requiring sign-up consent", () => {
  assert.deepEqual(getAuthValidationErrors({
    email: "person@example.com",
    password: "",
    mode: "login",
    agree: false,
  }), { password: "Enter your password." });
});

test("default discovery filters have no active labels", () => {
  assert.deepEqual(getActiveFilterLabels({ ...DEFAULT_FILTERS }), []);
  assert.deepEqual(getActiveFilterLabels(null), []);
});

test("discovery filter labels reflect only active choices", () => {
  assert.deepEqual(getActiveFilterLabels({
    ...DEFAULT_FILTERS,
    ageMin: 25,
    maxDistance: 20,
    city: "Addis Ababa",
    interestedIn: "Women",
    verifiedOnly: true,
  }), ["Age 25–45", "Within 20 km", "Addis Ababa", "Women", "Sample badge shown"]);
});

test("age calculation changes at the calendar birthday", () => {
  assert.equal(calculateAge("2005-12-15", new Date(2026, 11, 14)), 20);
  assert.equal(calculateAge("2005-12-15", new Date(2026, 11, 15)), 21);
  assert.equal(calculateAge("2005-12-15", new Date(2026, 11, 16)), 21);
});

test("invalid birth dates do not pass the age gate", () => {
  assert.equal(calculateAge("2005-02-30", new Date(2026, 11, 15)), 0);
  assert.equal(calculateAge("not-a-date", new Date(2026, 11, 15)), 0);
  assert.equal(calculateAge("", new Date(2026, 11, 15)), 0);
});

test("location sharing accepts only finite geographic coordinates", () => {
  assert.equal(isValidCoordinates(0, 0), true);
  assert.equal(isValidCoordinates(-90, -180), true);
  assert.equal(isValidCoordinates(90, 180), true);
  assert.equal(isValidCoordinates(Number.NaN, 0), false);
  assert.equal(isValidCoordinates(90.01, 0), false);
  assert.equal(isValidCoordinates(0, 180.01), false);
});

test("location sharing maps browser permission denial to a safe error code", async () => {
  const navigatorDescriptor = Object.getOwnPropertyDescriptor(globalThis, "navigator");
  const secureContextDescriptor = Object.getOwnPropertyDescriptor(globalThis, "isSecureContext");
  Object.defineProperty(globalThis, "navigator", {
    configurable: true,
    value: { geolocation: { getCurrentPosition(_success, failure) { failure({ code: 1 }); } } },
  });
  Object.defineProperty(globalThis, "isSecureContext", { configurable: true, value: true });

  try {
    await assert.rejects(getCurrentLocation(), { code: "permission_denied" });
  } finally {
    if (navigatorDescriptor) Object.defineProperty(globalThis, "navigator", navigatorDescriptor);
    else delete globalThis.navigator;
    if (secureContextDescriptor) Object.defineProperty(globalThis, "isSecureContext", secureContextDescriptor);
    else delete globalThis.isSecureContext;
  }
});
