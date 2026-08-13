import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import NextTaskCard from "./NextTaskCard";

describe("NextTaskCard", () => {
  it("shows an empty state when there's no next task", () => {
    render(<NextTaskCard task={null} />);

    expect(screen.getByText(/no pending tasks/i)).toBeInTheDocument();
  });

  it("shows the task's title, priority, and due date when one is provided", () => {
    render(
      <NextTaskCard
        task={{ title: "Fix production outage", priority: "critical", due_date: "2026-08-20" }}
      />
    );

    expect(screen.getByText("Fix production outage")).toBeInTheDocument();
    expect(screen.getByText("critical")).toBeInTheDocument();
    expect(screen.getByText(/due/i)).toBeInTheDocument();
  });
});
