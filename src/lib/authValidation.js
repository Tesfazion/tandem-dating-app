import { passwordPolicyError } from "./passwordPolicy.js";

export function getAuthValidationErrors({ email, password, mode, agree }) {
  const errors = {};

  if (!/^\S+@\S+\.\S+$/.test(String(email || "").trim())) {
    errors.email = "Enter a valid email address.";
  }

  if (mode === "signup") {
    const passwordError = passwordPolicyError(password);
    if (passwordError) errors.password = passwordError;
    if (!agree) errors.agree = "Please confirm you're 21 or older.";
  } else if (!password) {
    errors.password = "Enter your password.";
  }

  return errors;
}
