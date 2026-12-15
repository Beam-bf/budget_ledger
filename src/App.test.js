import { fireEvent, render, screen } from "@testing-library/react";
import App from "./App";

// jsdom has no layout engine. Exercise the ledger separately from chart sizing.
jest.mock("recharts", () => ({
  ...jest.requireActual("recharts"),
  ResponsiveContainer: () => null,
}));

test("a recorded expense appears once and can be removed", () => {
  render(<App />);
  fireEvent.change(screen.getByPlaceholderText("Description"), { target: { value: "Bus pass" } });
  fireEvent.change(screen.getByPlaceholderText("Amount"), { target: { value: "22.50" } });
  fireEvent.click(screen.getByRole("button", { name: /record entry/i }));
  expect(screen.getByText("Bus pass")).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Delete entry: Bus pass" }));
  expect(screen.queryByText("Bus pass")).not.toBeInTheDocument();
});

test("rejects a negative amount", () => {
  render(<App />);
  fireEvent.change(screen.getByPlaceholderText("Description"), { target: { value: "Invalid entry" } });
  fireEvent.change(screen.getByPlaceholderText("Amount"), { target: { value: "-5" } });
  fireEvent.click(screen.getByRole("button", { name: /record entry/i }));
  expect(screen.queryByText("Invalid entry")).not.toBeInTheDocument();
});
