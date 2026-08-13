import { describe, it, expect } from "vitest";
import { formatDate, isOverdue } from "./formatDate";

describe("formatDate", () => {
  it("returns null when there's no date", () => {
    expect(formatDate(null)).toBeNull();
  });

  it("formats a date string the same way toLocaleDateString would", () => {
    const expected = new Date("2026-08-20").toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
      year: "numeric",
    });

    expect(formatDate("2026-08-20")).toBe(expected);
  });
});

describe("isOverdue", () => {
  it("is false when there's no due date", () => {
    expect(isOverdue(null, "pending")).toBe(false);
  });

  it("is false for a completed task even if the due date already passed", () => {
    expect(isOverdue("2020-01-01", "completed")).toBe(false);
  });

  it("is true for a pending task whose due date is in the past", () => {
    expect(isOverdue("2020-01-01", "pending")).toBe(true);
  });

  it("is false for a pending task whose due date is in the future", () => {
    expect(isOverdue("2099-01-01", "pending")).toBe(false);
  });
});
