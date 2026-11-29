import { ACTS } from "../config/activities.js";
import { simState } from "../core/state.js";
import { comp } from "./geometry.js";

// Circuit model: wires always connect; switches and breakers connect according to their position
export const toggles = () =>
  ACTS[simState.cur].comps.filter((c) =>
    ["sw", "sw3", "brk"].includes(c.type),
  );

export function conn(st) {
  const par = {},
    f = (x) =>
      par[x] === undefined || par[x] === x ? x : (par[x] = f(par[x])),
    join = (a, b) => {
      par[f(a)] = f(b);
    };
  simState.wires.forEach(([a, b]) => join(a, b));
  if (st)
    toggles().forEach((c) => {
      const t = (n) => c.id + "." + n;
      if (c.type === "sw3") join(t("c"), t(st[c.id] ? "b" : "a"));
      else if (st[c.id])
        join(...(c.type === "brk" ? [t("i"), t("o")] : [t("a"), t("b")]));
    });
  return f;
}

export function allStates() {
  const t = toggles();
  return Array.from({ length: 1 << t.length }, (_, m) =>
    Object.fromEntries(t.map((c, i) => [c.id, !!((m >> i) & 1)])),
  );
}

export function supply() {
  const c = ACTS[simState.cur].comps[0];
  return [c.id + (c.type === "bat" ? ".p" : ".l"), c.id + ".n"];
}

// Short circuit: any switch position joins the two supply terminals with no load between them
export function shorted() {
  const [h, r] = supply();
  return allStates().some((st) => {
    const f = conn(st);
    return f(h) === f(r);
  });
}

export function across(f, id, h, r) {
  const a = f(id + ".a"),
    b = f(id + ".b");
  return (a === f(h) && b === f(r)) || (b === f(h) && a === f(r));
}

// One loop through every part, in any order
export function oneLoop() {
  const f = conn(),
    cs = ACTS[simState.cur].comps,
    ids = cs.flatMap((c) => c.terms.map((t) => c.id + "." + t.n));
  const mate = (id) => {
    const m = ids.filter((x) => x !== id && f(x) === f(id));
    return m.length === 1 ? m[0] : null;
  };
  let at = cs[0].id + "." + cs[0].terms[0].n;
  const seen = new Set();
  for (let i = 0; i < cs.length; i++) {
    const m = mate(at);
    if (!m) return false;
    const [c, t] = m.split(".");
    if (seen.has(c)) return false;
    seen.add(c);
    at = c + "." + comp(c).terms.find((x) => x.n !== t).n;
  }
  return seen.size === cs.length;
}

export function works(h, r) {
  const kind = ACTS[simState.cur].kind,
    states = allStates();
  if (kind === "series") return oneLoop();
  if (kind === "parallel")
    return states.every((st) => {
      const f = conn(st);
      return across(f, "l1", h, r) === st.sw && across(f, "l2", h, r) === st.sw;
    });
  // Mains circuits: one lamp terminal stays on neutral and the other is live only while the lamp is on
  return ["a", "b"].some((n) => {
    const other = "lamp." + (n === "a" ? "b" : "a"),
      on = [];
    const good = states.every((st) => {
      const f = conn(st),
        lamp = f(other) === f(h);
      on.push(lamp);
      if (f("lamp." + n) !== f(r)) return false;
      if (kind === "single") return lamp === st.sw;
      if (kind === "house")
        return (
          lamp === (st.brk && st.sw) &&
          (f("out.l") === f(h)) === st.brk &&
          f("out.n") === f(r)
        );
      return true;
    });
    if (!good) return false;
    if (kind === "threeway")
      return on[0] !== on[1] && on[0] !== on[2] && on[0] === on[3];
    if (kind === "house") {
      const f = conn();
      return f("src.l") === f("brk.i");
    }
    return true;
  });
}

export function check() {
  return !shorted() && works(...supply());
}

export function lit() {
  const kind = ACTS[simState.cur].kind;
  if (!simState.done) return false;
  if (kind === "series") return !!simState.state.sw;
  const st = Object.fromEntries(
    toggles().map((c) => [c.id, !!simState.state[c.id]]),
  );
  return across(conn(st), kind === "parallel" ? "l1" : "lamp", ...supply());
}

export function doneText() {
  const kind = ACTS[simState.cur].kind,
    two = kind === "series" || kind === "parallel";
  if (kind === "house") {
    if (!simState.state.brk)
      return simState.state.sw
        ? "Now turn on the breaker."
        : "Circuit complete. Turn on the breaker and the switch.";
    return simState.state.sw
      ? "The lamp is on and the outlet is powered."
      : "The outlet is powered. Now turn on the switch.";
  }
  if (kind === "threeway")
    return lit()
      ? "The lamp is on. Try either switch."
      : "The lamp is off. Tap either switch to turn it on.";
  if (lit())
    return two
      ? "The lamps are on. Try the switch."
      : "The lamp is on. Try the switch.";
  return "Circuit complete. Tap the switch to turn it on.";
}

export function problemText() {
  const [h, r] = supply(),
    kind = ACTS[simState.cur].kind;
  if (shorted())
    return `Short circuit: your wires join ${kind === "series" || kind === "parallel" ? "battery + and −" : "Live and Neutral"} with no lamp between them. Remove a wire.`;
  if ((kind === "single" || kind === "threeway") && works(r, h))
    return "The lamp would work, but switching is on the neutral side. Put it on the live wire.";
  if (kind === "house") {
    const f = conn({ brk: true, sw: true });
    if (across(f, "lamp", h, r) || across(f, "lamp", r, h))
      return "Check the safety order: Live to Breaker IN, switch on the live side, outlet L to live and N to neutral.";
  }
  return "";
}

export function explanationText() {
  const a = ACTS[simState.cur];
  if (!simState.done)
    return shorted()
      ? "The source terminals are connected by wires without a load in the path. Remove a wire to break the short."
      : "The circuit is not complete yet. Follow the supply through the control and lamp, then back to the other supply terminal.";
  if (a.kind === "series")
    return "Current has one path through both lamps. Opening the switch breaks that path, so both lamps go out.";
  if (a.kind === "parallel")
    return "Each lamp has its own branch across the battery, so both receive the supply voltage.";
  if (a.kind === "threeway")
    return "The two traveler wires let either switch change whether the path to the lamp is complete.";
  if (a.kind === "house")
    return "The breaker protects the downstream circuit; the switch controls the lamp, while the outlet is powered when the breaker is on. This model omits grounding and other required protections. It is not instructions for real wiring.";
  return "The connections now carry current from live through the switch and lamp to neutral. The switch controls the lamp.";
}
