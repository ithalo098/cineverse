// @vitest-environment jsdom
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import TrailerPlayer, { extractYouTubeId } from "../../frontend/src/components/TrailerPlayer";

describe("TrailerPlayer", () => {
  it("mostra o player embutido com o id do trailer", () => {
    render(<TrailerPlayer trailerUrl="https://www.youtube.com/watch?v=QqmbrvluQRA" title="Duna: Parte Dois" />);
    const frame = screen.getByTitle("Trailer de Duna: Parte Dois");
    expect(frame).toBeInTheDocument();
    expect(frame).toHaveAttribute("src", "https://www.youtube-nocookie.com/embed/QqmbrvluQRA");
  });

  it("aceita link curto youtu.be", () => {
    render(<TrailerPlayer trailerUrl="https://youtu.be/QqmbrvluQRA" title="Duna: Parte Dois" />);
    expect(screen.getByTitle("Trailer de Duna: Parte Dois")).toHaveAttribute(
      "src",
      "https://www.youtube-nocookie.com/embed/QqmbrvluQRA",
    );
  });

  it("nao mostra nada sem trailer", () => {
    const { container } = render(<TrailerPlayer trailerUrl={null} title="Sem trailer" />);
    expect(container).toBeEmptyDOMElement();
  });

  it("nao mostra nada com link invalido", () => {
    const { container } = render(<TrailerPlayer trailerUrl="https://exemplo.com/video" title="Filme" />);
    expect(container).toBeEmptyDOMElement();
  });

  it("extrai o id de watch, youtu.be e embed", () => {
    expect(extractYouTubeId("https://www.youtube.com/watch?v=abc123XYZ-_&t=10s")).toBe("abc123XYZ-_");
    expect(extractYouTubeId("https://youtu.be/abc123XYZ-_")).toBe("abc123XYZ-_");
    expect(extractYouTubeId("https://www.youtube.com/embed/abc123XYZ-_")).toBe("abc123XYZ-_");
    expect(extractYouTubeId("nao e url")).toBeNull();
  });
});
