import { createElement } from "react";
import { render, screen } from "@testing-library/react";
import HomePage from "@/app/page";

describe("smoke", () => {
  it("renders the home page heading", () => {
    render(createElement(HomePage));
    expect(screen.getByRole("heading", { level: 1 })).toBeInTheDocument();
  });
});
