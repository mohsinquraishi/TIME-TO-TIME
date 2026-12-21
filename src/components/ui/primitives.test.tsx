import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Button, Card, Notice, TextField } from "./primitives";

describe("shared UI primitives", () => {
  it("defaults buttons to a safe non-submit type and supports variants", () => {
    render(<Button variant="destructive" size="lg">Delete record</Button>);
    const button = screen.getByRole("button", { name: "Delete record" });
    expect(button).toHaveAttribute("type", "button");
    expect(button).toHaveAttribute("data-variant", "destructive");
    expect(button).toHaveAttribute("data-size", "lg");
  });

  it("does not invoke disabled actions", () => {
    const onClick = vi.fn();
    render(<Button disabled onClick={onClick}>Save</Button>);
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(onClick).not.toHaveBeenCalled();
  });

  it("associates persistent labels, required state, hints and errors", () => {
    render(
      <><p id="external-help">Additional context.</p><TextField id="phone" label="Phone number" required hint="Use a reachable number." error="Enter a valid number." aria-describedby="external-help" /></>,
    );
    const input = screen.getByRole("textbox", { name: /Phone number Required/ });
    expect(input).toBeRequired();
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toHaveAccessibleDescription("Additional context. Use a reachable number. Enter a valid number.");
  });

  it("renders a neutral presentational container", () => {
    render(<Card data-testid="summary-card"><h2>Summary</h2></Card>);
    expect(screen.getByTestId("summary-card")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Summary" })).toBeInTheDocument();
  });

  it("announces errors assertively and success politely", () => {
    const { rerender } = render(<Notice tone="error">Unable to save.</Notice>);
    expect(screen.getByRole("alert")).toHaveTextContent("Unable to save.");
    rerender(<Notice tone="success">Saved.</Notice>);
    expect(screen.getByRole("status")).toHaveTextContent("Saved.");
  });
});
