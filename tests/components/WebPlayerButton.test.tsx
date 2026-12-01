// @vitest-environment jsdom
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import WebPlayerButton, { WEB_PLAYER_URL } from "../../frontend/src/components/WebPlayerButton";

describe("WebPlayerButton", () => {
  it("abre o Web Player em outra aba", () => {
    render(<WebPlayerButton />);
    const link = screen.getByRole("link", { name: /assistir no web player/i });
    expect(link).toBeInTheDocument();
    expect(link).toHaveAttribute("href", WEB_PLAYER_URL);
    expect(link).toHaveAttribute("href", "http://playerbr.webplayer.one/");
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noreferrer");
  });

  it("nao embute login nem credencial no link", () => {
    render(<WebPlayerButton />);
    const link = screen.getByRole("link", { name: /assistir no web player/i });
    expect(link.getAttribute("href")).not.toMatch(/senha|password|token|login/i);
  });
});
