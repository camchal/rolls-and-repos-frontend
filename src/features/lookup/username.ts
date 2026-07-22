// GitHub username grammar (FR-004) - the SAME pattern the backend enforces at the
// edge. Validating here (SEC-020) blocks obviously-bad input before any request and
// gives an accessible inline error. The pattern is linear (bounded character class),
// so it carries no ReDoS risk; the backend remains the authoritative check.

export const USERNAME_PATTERN = /^[a-zA-Z0-9-]{1,39}$/

export function isValidUsername(value: string): boolean {
  return USERNAME_PATTERN.test(value)
}
