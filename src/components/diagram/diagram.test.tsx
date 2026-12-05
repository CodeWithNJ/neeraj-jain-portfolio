import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Diagram, Edge, Node, anchor, box } from ".";
import { arrowhead, route } from "./geometry";
import { STROKE } from "./tokens";

describe("geometry", () => {
  it("snaps boxes to the 8px grid", () => {
    expect(box(2, 3, 10)).toEqual({ x: 16, y: 24, width: 80, height: 48 });
  });

  it("anchors edges at side midpoints", () => {
    const b = box(0, 0, 10, 6);
    expect(anchor(b, "right")).toEqual({ x: 80, y: 24 });
    expect(anchor(b, "bottom")).toEqual({ x: 40, y: 48 });
  });

  it("routes an elbow through the horizontal midpoint", () => {
    expect(route({ x: 0, y: 0 }, { x: 100, y: 40 }, "elbow")).toEqual([
      { x: 0, y: 0 },
      { x: 50, y: 0 },
      { x: 50, y: 40 },
      { x: 100, y: 40 },
    ]);
  });

  it("points the arrowhead along the last segment", () => {
    const [tip, a, b] = arrowhead({ x: 0, y: 0 }, { x: 100, y: 0 }, 8, 4);
    expect(tip).toEqual({ x: 100, y: 0 });
    expect(a.x).toBe(92);
    expect(b.x).toBe(92);
    expect(Math.abs(a.y)).toBe(4);
  });
});

describe("<Diagram>", () => {
  it("is a labelled image with a title and description", () => {
    const api = box(0, 0, 12);
    const db = box(20, 0, 12);
    render(
      <Diagram
        title="Sample"
        description="An API writes to a database."
        width={256}
        height={48}
      >
        <Node {...api} label="API" />
        <Node {...db} label="DB" sublabel="PostgreSQL" emphasis />
        <Edge
          from={anchor(api, "right")}
          to={anchor(db, "left")}
          label="write"
        />
      </Diagram>,
    );

    const img = screen.getByRole("img", { name: /Sample/ });
    expect(img).toHaveAccessibleDescription(/database/);
    expect(img).toHaveAttribute("viewBox", "0 0 256 48");
  });

  it("gives each diagram on a page unique title ids", () => {
    render(
      <>
        <Diagram title="One" description="First." width={8} height={8}>
          {null}
        </Diagram>
        <Diagram title="Two" description="Second." width={8} height={8}>
          {null}
        </Diagram>
      </>,
    );
    const [one, two] = screen.getAllByRole("img");
    expect(one.getAttribute("aria-labelledby")).not.toBe(
      two.getAttribute("aria-labelledby"),
    );
  });
});

describe("<Node>", () => {
  const renderNode = (props: Partial<Parameters<typeof Node>[0]> = {}) =>
    render(
      <svg>
        <Node {...box(0, 0, 12)} label="API" {...props} />
      </svg>,
    ).container;

  it("renders a second line for the sublabel", () => {
    expect(renderNode().querySelectorAll("text")).toHaveLength(1);
    const texts = renderNode({ sublabel: "NestJS" }).querySelectorAll("text");
    expect([...texts].map((t) => t.textContent)).toEqual(["API", "NestJS"]);
  });

  it("thickens the outline for emphasis", () => {
    const rect = (c: HTMLElement) => c.querySelector("rect")!;
    expect(rect(renderNode()).style.strokeWidth).toBe(`${STROKE.hairline}`);
    expect(rect(renderNode({ emphasis: true })).style.strokeWidth).toBe(
      `${STROKE.emphasis}`,
    );
  });
});

describe("<Edge>", () => {
  const renderEdge = (props: Parameters<typeof Edge>[0]) =>
    render(
      <svg>
        <Edge {...props} />
      </svg>,
    ).container;

  it("ends the arrowhead exactly at `to` and the line at the arrow base", () => {
    const c = renderEdge({
      from: { x: 0, y: 0 },
      to: { x: 100, y: 40 },
      kind: "elbow",
    });
    const [line, head] = c.querySelectorAll("path");
    expect(head.getAttribute("d")).toMatch(/^M100 40 /);
    expect(line.getAttribute("d")).toBe("M0 0 L50 0 L50 40 L92 40");
  });

  it("puts the label at the middle of the path length", () => {
    const c = renderEdge({
      from: { x: 0, y: 0 },
      to: { x: 100, y: 40 },
      kind: "elbow",
      label: "write",
    });
    // Total length 140; halfway (70) is 20 units down the vertical segment at x=50.
    const text = c.querySelector("text")!;
    expect(text.getAttribute("x")).toBe("50");
    expect(Number(text.getAttribute("y"))).toBeLessThan(20);
  });
});

describe("<Diagram> output", () => {
  it("uses no <marker> elements and never scales past its design width", () => {
    const { container } = render(
      <Diagram title="T" description="D." width={320} height={80}>
        <Edge from={{ x: 0, y: 0 }} to={{ x: 80, y: 0 }} />
      </Diagram>,
    );
    expect(container.querySelector("marker")).toBeNull();
    expect(container.querySelector("svg")!.style.maxWidth).toBe("320px");
  });
});
