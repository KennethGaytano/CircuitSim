const T = (n, s, dy, col, lab) => ({ n, s, dy, col, lab });
const A = () => [T("a", "l", 0, "#888", "A"), T("b", "r", 0, "#888", "B")];
const S = (id, y) => ({
  id,
  type: "sw",
  name: "Switch",
  y,
  terms: A(),
  swap: ["a", "b"],
});
const L = (id, y, name) => ({
  id,
  type: "lamp",
  name,
  y,
  terms: A(),
  swap: ["a", "b"],
});
const SRC = (y) => ({
  id: "src",
  type: "src",
  name: "Power source",
  y,
  terms: [T("l", "l", 0, "#d32f2f", "L"), T("n", "r", 0, "#2563eb", "N")],
});
const BAT = (y) => ({
  id: "bat",
  type: "bat",
  name: "Battery 9V",
  y,
  terms: [T("p", "l", 0, "#d32f2f", "+"), T("n", "r", 0, "#555", "−")],
});
const S3 = (id, y, name) => ({
  id,
  type: "sw3",
  name,
  y,
  h: 90,
  terms: [
    T("c", "l", 0, "#d32f2f", "COM"),
    T("a", "r", -25, "#888", "A"),
    T("b", "r", 25, "#888", "B"),
  ],
  swap: ["a", "b"],
});
export const ACTS = [
  {
    name: "1. Series",
    kind: "series",
    title: "Series circuit",
    goal: "Connect the battery, switch and two lamps in one single loop.",
    steps: [
      "Battery (+) to the switch",
      "Switch to Lamp 1",
      "Lamp 1 to Lamp 2",
      "Lamp 2 to Battery (−)",
    ],
    tip: "In a series circuit the current has only one path, so every part is in line.",
    comps: [
      BAT(50),
      S("sw", 140),
      L("l1", 230, "Lamp 1"),
      L("l2", 320, "Lamp 2"),
    ],
    nets: [
      ["bat.p", "sw.a"],
      ["sw.b", "l1.a"],
      ["l1.b", "l2.a"],
      ["l2.b", "bat.n"],
    ],
  },
  {
    name: "2. Parallel",
    kind: "parallel",
    title: "Parallel circuit",
    goal: "Connect two lamps side by side so each has its own path to the battery.",
    steps: [
      "Battery (+) to the switch",
      "Switch B to terminal A of both lamps",
      "Terminal B of both lamps to Battery (−)",
    ],
    tip: "In a parallel circuit every lamp gets the full supply voltage.",
    comps: [
      BAT(50),
      S("sw", 140),
      L("l1", 230, "Lamp 1"),
      L("l2", 320, "Lamp 2"),
    ],
    nets: [
      ["bat.p", "sw.a"],
      ["sw.b", "l1.a", "l2.a"],
      ["l1.b", "l2.b", "bat.n"],
    ],
  },
  {
    name: "3. Single switch",
    kind: "single",
    title: "Single-pole switch wiring",
    goal: "Wire one switch to control one lamp from a live and neutral supply.",
    steps: [
      "Live (L) to the switch",
      "Switch to the lamp",
      "Lamp to Neutral (N)",
    ],
    tip: "The switch always goes on the live wire, never on the neutral.",
    comps: [SRC(60), S("sw", 170), L("lamp", 280, "Lamp")],
    nets: [
      ["src.l", "sw.a"],
      ["sw.b", "lamp.a"],
      ["lamp.b", "src.n"],
    ],
  },
  {
    name: "4. Three-way",
    kind: "threeway",
    title: "Three-way switch wiring",
    goal: "Wire two switches so either one can turn the same lamp on and off.",
    steps: [
      "Live (L) to COM of Switch 1",
      "Switch 1 A to Switch 2 A, and Switch 1 B to Switch 2 B (the travelers)",
      "COM of Switch 2 to the lamp",
      "Lamp to Neutral (N)",
    ],
    tip: "Tap each switch to change its position. With A wired to A and B to B, the lamp is on when both switches are in the same position.",
    comps: [
      SRC(45),
      S3("s1", 135, "Switch 1"),
      S3("s2", 245, "Switch 2"),
      L("lamp", 340, "Lamp"),
    ],
    nets: [
      ["src.l", "s1.c"],
      ["s1.a", "s2.a"],
      ["s1.b", "s2.b"],
      ["s2.c", "lamp.a"],
      ["lamp.b", "src.n"],
    ],
  },
  {
    name: "5. House wiring",
    kind: "house",
    title: "Mini house wiring layout",
    goal: "Wire a breaker, a switch, a lamp and an outlet from one supply.",
    steps: [
      "Live (L) to Breaker IN",
      "Breaker OUT to the switch and to the outlet L",
      "Switch to the lamp",
      "Lamp and outlet N to Neutral (N)",
    ],
    tip: "The breaker protects everything after it. The outlet is always powered when the breaker is on; the lamp needs the switch too.",
    comps: [
      SRC(45),
      {
        id: "brk",
        type: "brk",
        name: "Breaker",
        y: 120,
        terms: [
          T("i", "l", 0, "#d32f2f", "IN"),
          T("o", "r", 0, "#d32f2f", "OUT"),
        ],
      },
      S("sw", 195),
      L("lamp", 270, "Lamp"),
      {
        id: "out",
        type: "out",
        name: "Outlet",
        y: 345,
        terms: [T("l", "l", 0, "#d32f2f", "L"), T("n", "r", 0, "#2563eb", "N")],
      },
    ],
    nets: [
      ["src.l", "brk.i"],
      ["brk.o", "sw.a", "out.l"],
      ["sw.b", "lamp.a"],
      ["lamp.b", "out.n", "src.n"],
    ],
  },
];
// Definitions, in the same order as ACTS
export const DEFS = [
  {
    text: "A series circuit is a circuit whose parts are connected end to end, so the current has only one path to follow.",
    terms: [
      ["Current", "The same current flows through every part."],
      ["Voltage", "The supply voltage is divided among the lamps."],
      ["If one lamp fails", "The path is broken, so all the lamps go off."],
    ],
  },
  {
    text: "A parallel circuit is a circuit whose parts are connected across the same two points, so the current has two or more paths, called branches.",
    terms: [
      ["Current", "The total current is the sum of the branch currents."],
      ["Voltage", "Each branch gets the same voltage."],
      ["If one lamp fails", "The lamps in the other branches stay on."],
    ],
  },
  {
    text: "A single-pole switch is a switch that opens or closes one conductor to control a load, such as a lamp, from one location.",
    terms: [
      ["Open circuit (OFF)", "The path is broken and no current flows."],
      ["Closed circuit (ON)", "The path is complete and current flows."],
      ["Live (L)", "The wire that carries voltage from the supply."],
      ["Neutral (N)", "The wire that returns current to the supply."],
    ],
  },
  {
    text: "Three-way switching uses two three-way switches to control the same load from two different locations, such as both ends of a staircase.",
    terms: [
      [
        "Three-way switch",
        "A switch with one common terminal and two traveler terminals.",
      ],
      [
        "Common (COM)",
        "The terminal that connects to the live wire or to the lamp.",
      ],
      ["Travelers", "The two wires that run between the two switches."],
    ],
  },
  {
    text: "House wiring is the system of wires and devices that safely carries electricity from the supply to the lights, switches and outlets in a home.",
    terms: [
      [
        "Circuit breaker",
        "A protective device that cuts the power when there is an overload or a short circuit.",
      ],
      ["Outlet", "A socket where appliances are plugged in."],
      ["Load", "Any device that uses electricity, such as a lamp."],
      [
        "Safety note",
        "This simplified model omits grounding and other required protections. Never use it as instructions for real electrical work.",
      ],
    ],
  },
];
export const activityCount = () => ACTS.length;
