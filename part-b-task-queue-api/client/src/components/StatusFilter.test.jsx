import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import StatusFilter from "./StatusFilter";

describe("StatusFilter", () => {
  it("highlights whichever filter is active", () => {
    render(<StatusFilter value="pending" onChange={() => {}} />);

    expect(screen.getByRole("button", { name: "Pending" })).toHaveClass("bg-white");
    expect(screen.getByRole("button", { name: "All" })).not.toHaveClass("bg-white");
  });

  it("calls onChange with the clicked filter's value", async () => {
    const onChange = vi.fn();
    render(<StatusFilter value="" onChange={onChange} />);

    await userEvent.click(screen.getByRole("button", { name: "Completed" }));

    expect(onChange).toHaveBeenCalledWith("completed");
  });
});
