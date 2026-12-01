import { $ } from "../../core/dom.js";
import { W } from "../../config/constants.js";
import {
  addBuildWire,
  BUILD_2D_BOUNDS,
  buildState,
  clearArmedBuildComponent,
  placeBuildComponent,
  removeBuildWire,
  toggleBuildComponent,
} from "../../core/buildModel.js";
import {
  componentHeight2D,
  componentMarkup2D,
  terminalPosition2D,
  wirePath2D,
} from "../component2D.js";
import { syncBuilderScene } from "./scene.js";
import { renderBuilder } from "./ui.js";

let pendingTerminal = null;
let pressed2D = null;
let wireGesture2D = null;
let panning2D = null;
let toggledSwitchId = null;
let zoomLevel = 0;
let panX = 0;
let panY = 0;
let routedWirePoints2D = [];

const MIN_ZOOM_LEVEL = -2;
const MAX_ZOOM_LEVEL = 4;
const ZOOM_STEP = 1.2;
export const BUILD_2D_WIRE_CONFIG = Object.freeze({
  bowRatio: 0.12,
  outerBowRatio: 0.2,
  minBow: 8,
  maxBow: 40,
  clearance: 10,
  laneOffset: 12,
  lineWidth: 4,
});

function isToggleComponent(comp) {
  return ["sw", "sw3", "brk"].includes(comp.type);
}

function switchIsOn(comp) {
  return comp.type === "sw3" ? comp.state?.position === "B" : !!comp.state?.on;
}

function finish2DPress(allowToggle) {
  if (!pressed2D) return;
  const press = pressed2D;
  pressed2D = null;
  if (allowToggle && press.canToggle && !press.moved && toggleBuildComponent(press.id)) {
    toggledSwitchId = press.id;
    document.dispatchEvent(new CustomEvent("buildmodelchange"));
    syncBuilderScene();
  }
}

const TERMINAL_LOCAL_X = 34;
const BOARD_WIDTH_3D = 88;
const LAYOUT_SCALE = W / BOARD_WIDTH_3D;

export function project3Dto2D(component) {
  const x = Number.isFinite(component.x) ? component.x : 0;
  const y = Number.isFinite(component.y) ? component.y : 0;
  return {
    x: -x,
    y,
  };
}

function projectedTerminalSide(component, terminal) {
  const localX = terminal.side === "l" ? -TERMINAL_LOCAL_X : TERMINAL_LOCAL_X;
  const localY = (terminal.dy || 0) * 0.5;
  const rotation = component.rotation || 0;
  const rotatedX = localX * Math.cos(rotation) - localY * Math.sin(rotation);
  // The battery's marked polarity follows the mirrored 3D camera projection.
  if (component.type === "bat") {
    const screenX = -rotatedX;
    if (Math.abs(screenX) >= 0.01) return screenX < 0 ? "l" : "r";
  }
  if (Math.abs(rotatedX) < 0.01) return terminal.side;
  return rotatedX < 0 ? "l" : "r";
}

function projectedTerminals(component) {
  return (component.terminals || []).map((terminal) => ({
    ...terminal,
    side: projectedTerminalSide(component, terminal),
  }));
}

function layoutComponents() {
  if (!buildState.components.length) return [];

  const projected = buildState.components.map((comp) => {
    const point = project3Dto2D(comp);
    return {
      ...comp,
      terminals: projectedTerminals(comp),
      lx: point.x * LAYOUT_SCALE,
      ly: point.y * LAYOUT_SCALE,
    };
  });

  // Center the exact projected arrangement without changing relative spacing.
  const centerX = (
    Math.min(...projected.map((comp) => comp.lx))
    + Math.max(...projected.map((comp) => comp.lx))
  ) / 2;
  const centerY = (
    Math.min(...projected.map((comp) => comp.ly))
    + Math.max(...projected.map((comp) => comp.ly))
  ) / 2;

  return projected.map((comp) => ({
    ...comp,
    lx: comp.lx - centerX,
    ly: comp.ly - centerY,
  }));
}

function terminalPos(comp, termId) {
  return terminalPosition2D(comp, termId, comp.lx, comp.ly);
}

function sampleWirePath(pathData, sampleCount = 48) {
  const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
  path.setAttribute("d", pathData);
  const length = path.getTotalLength();
  const segmentCount = Math.max(sampleCount, Math.ceil(length / 8));
  return Array.from({ length: segmentCount + 1 }, (_, index) => {
    const point = path.getPointAtLength((length * index) / segmentCount);
    return { x: point.x, y: point.y };
  });
}

function pointToSegmentDistance(point, start, end) {
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  const lengthSquared = dx * dx + dy * dy;
  if (!lengthSquared) return Math.hypot(point.x - start.x, point.y - start.y);
  const projection = Math.max(0, Math.min(1, ((point.x - start.x) * dx + (point.y - start.y) * dy) / lengthSquared));
  return Math.hypot(point.x - (start.x + projection * dx), point.y - (start.y + projection * dy));
}

function segmentDistance(a, b, c, d) {
  const orientation = (p, q, r) => (q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x);
  const abC = orientation(a, b, c);
  const abD = orientation(a, b, d);
  const cdA = orientation(c, d, a);
  const cdB = orientation(c, d, b);
  if (abC * abD < 0 && cdA * cdB < 0) return 0;
  return Math.min(
    pointToSegmentDistance(a, c, d),
    pointToSegmentDistance(b, c, d),
    pointToSegmentDistance(c, a, b),
    pointToSegmentDistance(d, a, b),
  );
}

function wirePathsOverlap(route, otherRoute) {
  const sharedPoints = [];
  if (route.fromRef === otherRoute.fromRef) sharedPoints.push(route.points[0]);
  if (route.fromRef === otherRoute.toRef) sharedPoints.push(route.points[0]);
  if (route.toRef === otherRoute.fromRef) sharedPoints.push(route.points[route.points.length - 1]);
  if (route.toRef === otherRoute.toRef) sharedPoints.push(route.points[route.points.length - 1]);

  for (let first = 1; first < route.points.length; first += 1) {
    const a = route.points[first - 1];
    const b = route.points[first];
    for (let second = 1; second < otherRoute.points.length; second += 1) {
      const c = otherRoute.points[second - 1];
      const d = otherRoute.points[second];
      if (segmentDistance(a, b, c, d) >= BUILD_2D_WIRE_CONFIG.clearance) continue;
      const nearSharedTerminal = sharedPoints.some(
        (point) =>
          pointToSegmentDistance(point, a, b) < BUILD_2D_WIRE_CONFIG.laneOffset * 1.5 &&
          pointToSegmentDistance(point, c, d) < BUILD_2D_WIRE_CONFIG.laneOffset * 1.5,
      );
      if (!nearSharedTerminal) return true;
    }
  }
  return false;
}

function wirePathHitsComponent(points, route, comps) {
  return points.some((point, index) => {
    if (index < 2 || index > points.length - 3) return false;
    return comps.some((comp) => {
      if (comp.id === route.fromCompId && Math.hypot(point.x - route.start.x, point.y - route.start.y) < 20) return false;
      if (comp.id === route.toCompId && Math.hypot(point.x - route.end.x, point.y - route.end.y) < 20) return false;
      const halfHeight = componentHeight2D(comp) / 2;
      return (
        point.x > comp.lx - W / 2 + 3 &&
        point.x < comp.lx + W / 2 - 3 &&
        point.y > comp.ly - halfHeight + 3 &&
        point.y < comp.ly + halfHeight - 3
      );
    });
  });
}

export function getWirePath(fromPoint, toPoint, options = {}) {
  const dx = toPoint.x - fromPoint.x;
  const dy = toPoint.y - fromPoint.y;
  const length = Math.hypot(dx, dy);
  if (length < 1) return `M${fromPoint.x} ${fromPoint.y}L${toPoint.x} ${toPoint.y}`;
  const centroid = options.centroid || { x: (fromPoint.x + toPoint.x) / 2, y: (fromPoint.y + toPoint.y) / 2 };
  const midpoint = { x: (fromPoint.x + toPoint.x) / 2, y: (fromPoint.y + toPoint.y) / 2 };
  const nx = -dy / length;
  const ny = dx / length;
  const bendDirection = (midpoint.x - centroid.x) * nx + (midpoint.y - centroid.y) * ny < 0 ? -1 : 1;
  const outerSideTurn = fromPoint.s === toPoint.s && Math.abs(dy) > Math.abs(dx);
  const ratio = outerSideTurn ? BUILD_2D_WIRE_CONFIG.outerBowRatio : BUILD_2D_WIRE_CONFIG.bowRatio;
  const bow = Math.max(BUILD_2D_WIRE_CONFIG.minBow, Math.min(BUILD_2D_WIRE_CONFIG.maxBow, length * ratio));
  const amount = options.bow ?? bow;
  return wirePath2D(fromPoint, toPoint, amount * bendDirection, fromPoint.s, toPoint.s);
}

function resolveWireOverlaps(entries, comps) {
  const centroid = {
    x: comps.reduce((sum, comp) => sum + comp.lx, 0) / Math.max(1, comps.length),
    y: comps.reduce((sum, comp) => sum + comp.ly, 0) / Math.max(1, comps.length),
  };
  const routed = [];
  entries.forEach((entry) => {
    const refs = [`${entry.wire.from.compId}.${entry.wire.from.termId}`, `${entry.wire.to.compId}.${entry.wire.to.termId}`];
    const distance = Math.hypot(entry.b.x - entry.a.x, entry.b.y - entry.a.y);
    const outerSideTurn = entry.a.s === entry.b.s && Math.abs(entry.b.y - entry.a.y) > Math.abs(entry.b.x - entry.a.x);
    const ratio = outerSideTurn ? BUILD_2D_WIRE_CONFIG.outerBowRatio : BUILD_2D_WIRE_CONFIG.bowRatio;
    const initialBow = Math.max(BUILD_2D_WIRE_CONFIG.minBow, Math.min(BUILD_2D_WIRE_CONFIG.maxBow, distance * ratio));
    const lane = BUILD_2D_WIRE_CONFIG.laneOffset;
    const maxBow = BUILD_2D_WIRE_CONFIG.maxBow;
    const bows = distance < 1 ? [0] : [
      initialBow,
      Math.min(maxBow, initialBow + lane),
      Math.min(maxBow, initialBow + lane * 2),
      Math.min(maxBow, initialBow + lane * 3),
      -initialBow,
      -Math.min(maxBow, initialBow + lane),
    ];
    let best;
    let bestScore = Infinity;
    bows.forEach((bow) => {
      const d = getWirePath(entry.a, entry.b, { centroid, bow });
      const route = { d, points: sampleWirePath(d), fromRef: refs[0], toRef: refs[1], fromCompId: entry.wire.from.compId, toCompId: entry.wire.to.compId, start: entry.a, end: entry.b };
      const overlap = routed.reduce((count, other) => count + (wirePathsOverlap(route, other) ? 1 : 0), 0);
      const hitsComponent = wirePathHitsComponent(route.points, route, comps);
      const score = overlap * 100000 + (hitsComponent ? 1000000 : 0) + Math.abs(Math.abs(bow) - initialBow);
      if (score < bestScore) { best = route; bestScore = score; }
    });
    routed.push(best);
    entry.route = best;
  });
  return routed;
}

function svgPoint(event) {
  const svg = $("build2DSvg");
  const pt = svg.createSVGPoint();
  pt.x = event.clientX;
  pt.y = event.clientY;
  const ctm = svg.getScreenCTM();
  return ctm ? pt.matrixTransform(ctm.inverse()) : { x: 0, y: 0 };
}

function updateWirePreview(svg, event) {
  if (!wireGesture2D?.preview) return;
  const comp = layoutComponents().find((item) => item.id === wireGesture2D.from.compId);
  if (!comp) return;
  const start = terminalPos(comp, wireGesture2D.from.termId);
  const end = svgPoint(event);
  wireGesture2D.preview.setAttribute("d", getWirePath(start, end, { centroid: start }));
}

function get2DContentBounds(comps) {
  if (!comps.length) {
    return {
      minX: -W / 2,
      maxX: W / 2,
      minY: -25,
      maxY: 25,
      centerX: 0,
      centerY: 0,
    };
  }
  const minX = Math.min(...comps.map((comp) => comp.lx - W / 2));
  const maxX = Math.max(...comps.map((comp) => comp.lx + W / 2));
  const minY = Math.min(...comps.map((comp) => comp.ly - componentHeight2D(comp) / 2));
  const maxY = Math.max(...comps.map((comp) => comp.ly + componentHeight2D(comp) / 2));
  return {
    minX,
    maxX,
    minY,
    maxY,
    centerX: (minX + maxX) / 2,
    centerY: (minY + maxY) / 2,
  };
}

function getBuild2DViewBox(comps, wirePoints = routedWirePoints2D) {
  const bounds = get2DContentBounds(comps);
  wirePoints.forEach((point) => {
    bounds.minX = Math.min(bounds.minX, point.x);
    bounds.maxX = Math.max(bounds.maxX, point.x);
    bounds.minY = Math.min(bounds.minY, point.y);
    bounds.maxY = Math.max(bounds.maxY, point.y);
  });
  bounds.centerX = (bounds.minX + bounds.maxX) / 2;
  bounds.centerY = (bounds.minY + bounds.maxY) / 2;
  const zoom = Math.pow(ZOOM_STEP, zoomLevel);
  const padding = 96;
  const baseWidth = Math.max(360, bounds.maxX - bounds.minX + padding);
  const baseHeight = Math.max(260, bounds.maxY - bounds.minY + padding);
  const width = baseWidth / zoom;
  const height = baseHeight / zoom;
  return {
    x: bounds.centerX - width / 2 + panX,
    y: bounds.centerY - height / 2 + panY,
    width,
    height,
    baseWidth,
    baseHeight,
    baseCenterX: bounds.centerX,
    baseCenterY: bounds.centerY,
    zoom,
  };
}

function updateBuild2DViewBox(svg, comps) {
  const viewBox = getBuild2DViewBox(comps);
  svg.setAttribute("viewBox", `${viewBox.x} ${viewBox.y} ${viewBox.width} ${viewBox.height}`);
  return viewBox;
}

function changeBuild2DZoom(direction, anchorEvent = null) {
  const nextZoomLevel = Math.max(MIN_ZOOM_LEVEL, Math.min(MAX_ZOOM_LEVEL, zoomLevel + direction));
  if (nextZoomLevel === zoomLevel) return false;

  const svg = $("build2DSvg");
  let anchor;
  let anchorXRatio;
  let anchorYRatio;
  if (anchorEvent && svg) {
    anchor = svgPoint(anchorEvent);
    const currentViewBox = svg.viewBox.baseVal;
    anchorXRatio = (anchor.x - currentViewBox.x) / currentViewBox.width;
    anchorYRatio = (anchor.y - currentViewBox.y) / currentViewBox.height;
  }

  zoomLevel = nextZoomLevel;
  if (anchor) {
    const nextViewBox = getBuild2DViewBox(layoutComponents());
    panX = anchor.x - anchorXRatio * nextViewBox.width - (nextViewBox.baseCenterX - nextViewBox.width / 2);
    panY = anchor.y - anchorYRatio * nextViewBox.height - (nextViewBox.baseCenterY - nextViewBox.height / 2);
  }
  renderBuilder2D();
  return true;
}

export function renderBuilder2D() {
  const svg = $("build2DSvg");
  if (!svg) return;
  const comps = layoutComponents();
  const byId = new Map(comps.map((c) => [c.id, c]));
  svg.innerHTML = "";

  const circuitComplete = buildState.sim.status === "ok";
  const wireEntries = [];

  buildState.wires.forEach((wire) => {
    const fromComp = byId.get(wire.from.compId);
    const toComp = byId.get(wire.to.compId);
    if (!fromComp || !toComp) return;
    const a = terminalPos(fromComp, wire.from.termId);
    const b = terminalPos(toComp, wire.to.termId);
    wireEntries.push({
      wire,
      fromComp,
      toComp,
      a,
      b,
    });
  });

  resolveWireOverlaps(wireEntries, comps);
  routedWirePoints2D = wireEntries.flatMap((entry) => entry.route?.points || []);
  const viewBox = updateBuild2DViewBox(svg, comps);
  $("build2DZoomOut").disabled = zoomLevel <= MIN_ZOOM_LEVEL;
  $("build2DZoomIn").disabled = zoomLevel >= MAX_ZOOM_LEVEL;
  $("build2DZoomLevel").textContent = `${Math.round(viewBox.zoom * 100)}%`;

  // Keep every wire behind component bodies; component markup draws terminal dots last.
  const wireLayer = document.createElementNS("http://www.w3.org/2000/svg", "g");
  wireLayer.setAttribute("class", "build-wire-layer");
  svg.appendChild(wireLayer);

  wireEntries.forEach(({ wire, route }) => {
    if (!route) return;
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("d", route.d);
    path.style.strokeWidth = `${BUILD_2D_WIRE_CONFIG.lineWidth}px`;
    path.setAttribute("class", `wire build-wire${circuitComplete ? " on" : ""}`);
    path.dataset.wireId = wire.id;
    path.addEventListener("click", () => {
      if (removeBuildWire(wire.id)) {
        document.dispatchEvent(new CustomEvent("buildmodelchange"));
      }
    });
    wireLayer.appendChild(path);
  });

  comps.forEach((comp) => {
    const g = document.createElementNS("http://www.w3.org/2000/svg", "g");
    const selected = buildState.selectedId === comp.id;
    g.setAttribute("class", `build-comp${selected ? " selected" : ""}`);
    if (selected) {
      const height = componentHeight2D(comp);
      const outline = document.createElementNS("http://www.w3.org/2000/svg", "rect");
      outline.setAttribute("x", String(comp.lx - W / 2 - 6));
      outline.setAttribute("y", String(comp.ly - height / 2 - 6));
      outline.setAttribute("width", String(W + 12));
      outline.setAttribute("height", String(height + 12));
      outline.setAttribute("rx", "11");
      outline.setAttribute("class", "build-selection-outline");
      g.appendChild(outline);
    }
    g.addEventListener("pointerdown", (event) => {
      if (buildState.armedType || event.target.closest(".term")) return;
      pressed2D = {
        id: comp.id,
        startX: event.clientX,
        startY: event.clientY,
        moved: false,
        canToggle: isToggleComponent(comp),
      };
      svg.setPointerCapture?.(event.pointerId);
    });

    const breakerOn = buildState.components.some(
      (item) => item.type === "brk" && switchIsOn(item),
    );
    g.insertAdjacentHTML("beforeend", componentMarkup2D(comp, {
      x: comp.lx,
      y: comp.ly,
      state: comp.state,
      lampLit: comp.state?.lit,
      outletPowered: circuitComplete && breakerOn,
      selectedTerminalId: pendingTerminal
        ? `${pendingTerminal.compId}.${pendingTerminal.termId}`
        : null,
      buildMode: true,
      toggleAnimation: toggledSwitchId === comp.id,
    }));

    g.querySelectorAll(".build-terminal-hit").forEach((hit) => {
      const termId = hit.dataset.termId;
      const term = comp.terminals.find((item) => String(item.id) === termId);
      hit.addEventListener("click", (event) => {
        event.stopPropagation();
        if (buildState.armedType) return;
        const ref = { compId: comp.id, termId };
        if (!pendingTerminal) {
          pendingTerminal = ref;
          buildState.sim.message = `Terminal ${term.label} selected. Click another terminal to connect.`;
          document.dispatchEvent(new CustomEvent("buildmodelchange"));
          return;
        }
        if (pendingTerminal.compId === ref.compId && pendingTerminal.termId === ref.termId) {
          pendingTerminal = null;
          renderBuilder2D();
          return;
        }
        const wire = addBuildWire(pendingTerminal, ref);
        pendingTerminal = null;
        if (wire) document.dispatchEvent(new CustomEvent("buildmodelchange"));
        else {
          renderBuilder();
          renderBuilder2D();
        }
      });
    });

    svg.appendChild(g);
  });

  svg.onpointermove = (event) => {
    if (panning2D?.pointerId === event.pointerId) {
      const rect = svg.getBoundingClientRect();
      const scale = Math.min(rect.width / svg.viewBox.baseVal.width, rect.height / svg.viewBox.baseVal.height);
      panX -= (event.clientX - panning2D.x) / scale;
      panY -= (event.clientY - panning2D.y) / scale;
      panning2D.x = event.clientX;
      panning2D.y = event.clientY;
      updateBuild2DViewBox(svg, layoutComponents());
      return;
    }
    if (wireGesture2D?.pointerId === event.pointerId) {
      if (!wireGesture2D.dragging && Math.hypot(event.clientX - wireGesture2D.startX, event.clientY - wireGesture2D.startY) > 5) {
        wireGesture2D.dragging = true;
        pendingTerminal = null;
        svg.querySelector(".dot.active")?.classList.remove("active");
        const preview = document.createElementNS("http://www.w3.org/2000/svg", "path");
        preview.setAttribute("class", "wire build-wire-preview");
        preview.style.strokeWidth = `${BUILD_2D_WIRE_CONFIG.lineWidth}px`;
        wireGesture2D.preview = preview;
        svg.appendChild(preview);
        svg.setPointerCapture?.(event.pointerId);
      }
      if (wireGesture2D.dragging) {
        updateWirePreview(svg, event);
        event.preventDefault();
      }
      return;
    }
    if (!pressed2D) return;
    if (Math.hypot(event.clientX - pressed2D.startX, event.clientY - pressed2D.startY) > 5) {
      pressed2D.moved = true;
    }
  };
  svg.onpointerdown = (event) => {
    if (buildState.armedType && event.button === 0) {
      const type = buildState.armedType;
      clearArmedBuildComponent();
      const point = svgPoint(event);
      const x = Math.max(BUILD_2D_BOUNDS.minX, Math.min(BUILD_2D_BOUNDS.maxX, point.x));
      const y = Math.max(BUILD_2D_BOUNDS.minY, Math.min(BUILD_2D_BOUNDS.maxY, point.y));
      const placed = placeBuildComponent(type, { x2d: x, y2d: y });
      if (placed) document.dispatchEvent(new CustomEvent("buildmodelchange"));
      else renderBuilder2D();
      return;
    }
    const terminalHit = event.target.closest(".build-terminal-hit");
    if (terminalHit && event.button === 0) {
      wireGesture2D = {
        from: { compId: terminalHit.dataset.compId, termId: terminalHit.dataset.termId },
        hit: terminalHit,
        pointerId: event.pointerId,
        startX: event.clientX,
        startY: event.clientY,
        dragging: false,
        preview: null,
      };
      terminalHit.setPointerCapture?.(event.pointerId);
      return;
    }
    if (event.button !== 0 || event.target !== svg) return;
    panning2D = { pointerId: event.pointerId, x: event.clientX, y: event.clientY };
    svg.classList.add("panning");
    svg.setPointerCapture?.(event.pointerId);
    event.preventDefault();
  };
  svg.onpointerup = (event) => {
    if (wireGesture2D?.pointerId === event.pointerId) {
      const gesture = wireGesture2D;
      wireGesture2D = null;
      if (gesture.dragging) {
        gesture.preview?.remove();
        if (svg.hasPointerCapture?.(event.pointerId)) svg.releasePointerCapture(event.pointerId);
        const hit = document.elementFromPoint(event.clientX, event.clientY)?.closest(".build-terminal-hit");
        const target = hit && svg.contains(hit) ? { compId: hit.dataset.compId, termId: hit.dataset.termId } : null;
        if (target && (target.compId !== gesture.from.compId || target.termId !== gesture.from.termId)) {
          const wire = addBuildWire(gesture.from, target);
          if (wire) {
            document.dispatchEvent(new CustomEvent("buildmodelchange"));
            return;
          }
          renderBuilder();
        }
        pendingTerminal = null;
        renderBuilder2D();
        return;
      }
      if (gesture.hit.hasPointerCapture?.(event.pointerId)) gesture.hit.releasePointerCapture(event.pointerId);
    }
    if (panning2D?.pointerId === event.pointerId) {
      panning2D = null;
      svg.classList.remove("panning");
      if (svg.hasPointerCapture?.(event.pointerId)) svg.releasePointerCapture(event.pointerId);
    }
    finish2DPress(true);
  };
  svg.onpointercancel = (event) => {
    if (wireGesture2D?.pointerId === event.pointerId) {
      wireGesture2D.preview?.remove();
      if (wireGesture2D.hit.hasPointerCapture?.(event.pointerId)) wireGesture2D.hit.releasePointerCapture(event.pointerId);
      if (svg.hasPointerCapture?.(event.pointerId)) svg.releasePointerCapture(event.pointerId);
      wireGesture2D = null;
    }
    if (panning2D?.pointerId === event.pointerId) {
      panning2D = null;
      svg.classList.remove("panning");
    }
    finish2DPress(false);
  };
  svg.onpointerleave = () => finish2DPress(false);
  svg.onwheel = (event) => {
    if (!event.deltaY) return;
    if (changeBuild2DZoom(event.deltaY < 0 ? 1 : -1, event)) event.preventDefault();
  };
  svg.classList.toggle("placing", !!buildState.armedType);

  toggledSwitchId = null;
  $("buildEmpty2D").hidden = buildState.components.length > 0;
}

export function adjustBuild2DZoom(direction) {
  changeBuild2DZoom(direction);
}
