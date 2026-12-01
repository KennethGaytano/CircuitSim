import { W } from "../config/constants.js";

const COMPONENT_HEIGHT = 50;
const TOGGLE_TYPES = new Set(["sw", "sw3", "brk"]);

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function componentName(name) {
  return String(name).replace(/^[^A-Za-z0-9]+\s*/, "").trim();
}

function terminalData(terminal) {
  return {
    id: terminal.n ?? terminal.id,
    label: terminal.lab ?? terminal.label,
    side: terminal.s ?? terminal.side,
    dy: terminal.dy || 0,
    color: terminal.col || terminal.color || "#888888",
  };
}

export function componentHeight2D(component) {
  return component.h || (component.type === "sw3" ? 90 : COMPONENT_HEIGHT);
}

export function terminalPosition2D(component, terminalId, x = 180, y = component.y ?? 0) {
  const rawTerminal = (component.terms || component.terminals || []).find(
    (terminal) => String(terminal.n ?? terminal.id) === String(terminalId),
  );
  if (!rawTerminal) return { x, y };
  const terminal = terminalData(rawTerminal);
  return {
    x: x + (terminal.side === "l" ? -W / 2 : W / 2),
    y: y + terminal.dy,
    s: terminal.side,
  };
}

export function componentMarkup2D(component, options = {}) {
  const x = options.x ?? 180;
  const y = options.y ?? component.y ?? 0;
  const height = componentHeight2D(component);
  const top = y - height / 2;
  const state = options.state || component.state || {};
  const isToggle = TOGGLE_TYPES.has(component.type);
  const isThreeWay = component.type === "sw3";
  const switchOn = isThreeWay ? state.position === "B" : !!state.on;
  const name = escapeHtml(componentName(component.name));
  const toggleLabel = isThreeWay
    ? `position ${switchOn ? "B" : "A"}`
    : switchOn
      ? "on"
      : "off";
  const toggleAttrs = isToggle
    ? ` class="tog"${options.keyboardEnabled ? ` data-tog="${escapeHtml(component.id)}" tabindex="0" role="button" aria-label="${name}, ${toggleLabel}"` : ""}`
    : "";
  let markup = `<g${toggleAttrs}>`;
  const toggleClass = options.toggleAnimation ? " toggled" : "";
  markup += `<rect class="box${toggleClass}" x="${x - W / 2}" y="${top}" width="${W}" height="${height}" rx="8"/>`;
  markup += `<text class="nm" x="${x}" y="${top + 14}">${name}</text>`;

  if (component.type === "lamp") {
    const lit = !!(options.lampLit ?? state.lit);
    markup += `<circle cx="${x}" cy="${y + 8}" r="11" fill="${lit ? "var(--glow)" : "none"}" stroke="var(--wire)" stroke-width="1.5"/>`;
    markup += `<path d="M${x - 6} ${y + 14}L${x + 6} ${y + 2}M${x - 6} ${y + 2}L${x + 6} ${y + 14}" stroke="var(--wire)" stroke-width="1.2"/>`;
    if (lit) markup += `<circle cx="${x}" cy="${y + 8}" r="19" fill="var(--glow)" opacity=".3"/>`;
  } else if (component.type === "sw" || component.type === "brk") {
    markup += `<text class="st" x="${x}" y="${y + 14}">${switchOn ? "ON" : "OFF"}</text>`;
  } else if (isThreeWay) {
    markup += `<text class="st" x="${x}" y="${y + 22}">Pos ${switchOn ? "B" : "A"}</text>`;
  } else if (component.type === "out") {
    const powered = !!options.outletPowered;
    markup += `<text class="st" x="${x}" y="${y + 14}"${powered ? ' style="fill:var(--ok)"' : ""}>${powered ? "POWERED" : "no power"}</text>`;
  } else if (component.type === "src") {
    markup += `<text class="st" x="${x}" y="${y + 14}">AC supply</text>`;
  }
  markup += "</g>";

  (component.terms || component.terminals || []).forEach((rawTerminal) => {
    const terminal = terminalData(rawTerminal);
    const ref = `${component.id}.${terminal.id}`;
    const terminalX = x + (terminal.side === "l" ? -W / 2 : W / 2);
    const terminalY = y + terminal.dy;
    const selected = options.selectedTerminalId === ref;
    const left = terminal.side === "l";
    const interactiveAttrs = options.keyboardEnabled
      ? ` tabindex="0" role="button" aria-pressed="${selected}" aria-label="${name} terminal ${escapeHtml(terminal.label)}"`
      : "";
    const hitClass = options.buildMode ? "area build-terminal-hit" : "area";
    const hitRadius = options.buildMode ? 10 : 25;

    markup += `<g class="term" data-t="${escapeHtml(ref)}" data-comp-id="${escapeHtml(component.id)}" data-term-id="${escapeHtml(terminal.id)}"${interactiveAttrs}>`;
    markup += `<circle class="${hitClass}" data-comp-id="${escapeHtml(component.id)}" data-term-id="${escapeHtml(terminal.id)}" cx="${terminalX}" cy="${terminalY}" r="${hitRadius}" fill="transparent"/>`;
    markup += `<circle class="dot${selected ? " active" : ""}" cx="${terminalX}" cy="${terminalY}" r="${selected ? 11 : 8}" fill="${escapeHtml(terminal.color)}" stroke="${selected ? "var(--acc)" : "var(--card)"}" stroke-width="2.5"/>`;
    markup += `<text class="tl" x="${terminalX + (left ? 12 : -12)}" y="${terminalY + (terminal.dy ? 3 : -9)}" text-anchor="${left ? "start" : "end"}">${escapeHtml(terminal.label)}</text>`;
    markup += "</g>";
  });

  return markup;
}

export function wirePath2D(a, b, bend = 0, fromSide = a.s || a.side || "r", toSide = b.s || b.side || "l") {
  const distance = Math.hypot(b.x - a.x, b.y - a.y);
  const handle = Math.min(55, distance * 0.4);
  const controlA = { x: a.x + (fromSide === "l" ? -handle : handle), y: a.y };
  const controlB = { x: b.x + (toSide === "l" ? -handle : handle), y: b.y };
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const length = Math.hypot(dx, dy) || 1;
  const normalX = (-dy / length) * bend;
  const normalY = (dx / length) * bend;
  controlA.x += normalX;
  controlA.y += normalY;
  controlB.x += normalX;
  controlB.y += normalY;
  return `M${a.x} ${a.y}C${controlA.x} ${controlA.y} ${controlB.x} ${controlB.y} ${b.x} ${b.y}`;
}
