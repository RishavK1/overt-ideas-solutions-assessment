import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import TaskForm from "./TaskForm";

describe("TaskForm", () => {
  it("disables submit until a title is entered", async () => {
    render(<TaskForm onCreate={vi.fn()} />);

    expect(screen.getByRole("button", { name: /add task/i })).toBeDisabled();

    await userEvent.type(screen.getByLabelText("Title"), "Write tests");

    expect(screen.getByRole("button", { name: /add task/i })).toBeEnabled();
  });

  it("submits the entered values and resets the form on success", async () => {
    const onCreate = vi.fn().mockResolvedValue();
    render(<TaskForm onCreate={onCreate} />);

    await userEvent.type(screen.getByLabelText("Title"), "Write tests");
    await userEvent.selectOptions(screen.getByLabelText("Priority"), "high");
    await userEvent.click(screen.getByRole("button", { name: /add task/i }));

    expect(onCreate).toHaveBeenCalledWith(
      expect.objectContaining({ title: "Write tests", priority: "high" })
    );
    expect(screen.getByLabelText("Title")).toHaveValue("");
  });

  it("shows the field-level error the API returns instead of resetting the form", async () => {
    const error = new Error("Validation failed");
    error.details = [{ field: "title", message: "title is required" }];
    const onCreate = vi.fn().mockRejectedValue(error);

    render(<TaskForm onCreate={onCreate} />);
    await userEvent.type(screen.getByLabelText("Title"), "x");
    await userEvent.click(screen.getByRole("button", { name: /add task/i }));

    expect(await screen.findByText("title is required")).toBeInTheDocument();
    expect(screen.getByLabelText("Title")).toHaveValue("x");
  });
});
