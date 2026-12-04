import { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence, useReducedMotion, useMotionValue, animate } from "motion/react";

const CATCH = [
  { name: "Line-caught mackerel", note: "Charred skin, green chilli, lemon", price: 19, c: "#5b8fa3", s: 1 },
  { name: "Whole sea bream", note: "Fennel, brown butter, capers", price: 31, c: "#c9a27a", s: 1.15 },
  { name: "Hake on the bone", note: "Smoked bacon, white beans, parsley", price: 27, c: "#d9d2c3", s: 1.25 },
  { name: "Grilled sardines", note: "Sourdough, tomato, good olive oil", price: 14, c: "#8aa6b1", s: 0.8 },
  { name: "Monkfish skewers", note: "Saffron, sweet peppers, aioli", price: 29, c: "#bfa58f", s: 1.1 },
  { name: "Gurnard", note: "Seaweed butter, charred leeks", price: 24, c: "#d98a6b", s: 0.95 },
];

const MENU = {
  "Raw bar": [
    { n: "Rock oysters, six", d: "Shallot vinegar, lemon, rye bread", p: 18, a: "Molluscs, gluten" },
    { n: "Scallop crudo", d: "Blood orange, chilli, sea herbs", p: 15, a: "Molluscs" },
    { n: "Cured trout", d: "Beetroot, horseradish cream, dill", p: 13, a: "Fish, milk" },
  ],
  "From the fire": [
    { n: "Half lobster", d: "Garlic butter from the embers, chips", p: 38, a: "Crustaceans, milk" },
    { n: "Squid a la plancha", d: "Romesco, burnt lemon", p: 16, a: "Molluscs, nuts" },
    { n: "Smoked mussels", d: "Cider, cream, grilled bread", p: 17, a: "Molluscs, milk, gluten" },
  ],
  Sides: [
    { n: "Fire-roasted potatoes", d: "Rosemary salt, aioli", p: 6, a: "Egg" },
    { n: "Charred hispi cabbage", d: "Anchovy dressing, crumbs", p: 7, a: "Fish, gluten" },
    { n: "Sea salad", d: "Samphire, cucumber, pickled shallot", p: 6, a: "None listed" },
  ],
  Sweet: [
    { n: "Burnt honey tart", d: "Crème fraîche", p: 9, a: "Gluten, milk, egg" },
    { n: "Ember-baked pear", d: "Ginger, salted caramel", p: 8, a: "Milk" },
  ],
};

const TIMES = ["17:30", "18:00", "18:30", "19:00", "19:30", "20:00", "20:30", "21:00", "21:30"];
const FULL = new Set(["19:00", "19:30"]); // sample availability

function Fish({ color, scale = 1 }) {
  return (
    <svg viewBox="0 0 200 110" className="fish" style={{ transform: `scale(${scale})` }} aria-hidden="true">
      <path d="M30 55 C60 10 140 10 165 55 C140 100 60 100 30 55Z" fill={color} />
      <path d="M30 55 L4 28 L12 55 L4 82Z" fill={color} opacity=".85" />
      <path d="M70 30 C90 40 90 70 70 80" stroke="#00000022" strokeWidth="4" fill="none" />
      {[0, 1, 2, 3].map((i) => <path key={i} d={`M${88 + i * 14} 46 l8 9 l-8 9`} stroke="#ffffff55" strokeWidth="3" fill="none" />)}
      <circle cx="146" cy="48" r="6" fill="#0b1f24" /><circle cx="148" cy="46" r="2" fill="#fff" />
      <path d="M100 90 l-12 14 h24z" fill={color} opacity=".7" />
    </svg>
  );
}

function Fire({ reduced }) {
  const flames = [
    { d: "M60 160 C20 120 50 80 70 40 C80 80 120 90 100 160Z", c: "#ff6a3d", dl: 0 },
    { d: "M110 160 C80 110 110 70 130 20 C140 70 175 100 150 160Z", c: "#ffb23f", dl: 0.3 },
    { d: "M160 160 C140 120 160 90 175 60 C185 95 210 120 195 160Z", c: "#ff6a3d", dl: 0.6 },
  ];
  return (
    <svg viewBox="0 0 260 200" className="fire" aria-hidden="true">
      {flames.map((f, i) => (
        <motion.path key={i} d={f.d} fill={f.c} style={{ originY: 1, originX: 0.5 }}
          animate={reduced ? {} : { scaleY: [1, 1.18, 0.92, 1.1, 1], skewX: [0, 4, -3, 2, 0] }}
          transition={{ duration: 1.6, repeat: Infinity, delay: f.dl, ease: "easeInOut" }} />
      ))}
      <rect x="20" y="160" width="220" height="10" rx="5" fill="#2a1a14" />
      {[40, 70, 100, 130, 160, 190, 220].map((x) => <rect key={x} x={x} y="150" width="4" height="12" fill="#2a1a14" />)}
    </svg>
  );
}

function Embers({ reduced }) {
  const dots = useMemo(() => Array.from({ length: 22 }, () => ({ x: Math.random() * 100, d: 2 + Math.random() * 3, dl: Math.random() * 3, s: 3 + Math.random() * 4 })), []);
  if (reduced) return null;
  return (
    <div className="embers" aria-hidden="true">
      {dots.map((e, i) => (
        <motion.span key={i} style={{ left: e.x + "%", width: e.s, height: e.s }}
          animate={{ y: [0, -320], x: [0, (i % 2 ? 1 : -1) * 30], opacity: [0, 1, 0] }}
          transition={{ duration: e.d, delay: e.dl, repeat: Infinity, ease: "easeOut" }} />
      ))}
    </div>
  );
}

function CatchRail() {
  const outer = useRef(null), inner = useRef(null);
  const x = useMotionValue(0);
  const nudge = (dir) => {
    const min = -(inner.current.scrollWidth - outer.current.clientWidth);
    animate(x, Math.max(min, Math.min(0, x.get() - dir * 300)), { type: "spring", stiffness: 200, damping: 30 });
  };
  return (
    <section className="band catch" id="catch">
      <div className="wrap head-row">
        <div>
          <h2>Today's catch</h2>
          <p>Landed this morning at the quay. Drag the rail, or use the arrows.</p>
        </div>
        <div className="arrows">
          <button onClick={() => nudge(-1)} aria-label="Previous fish">←</button>
          <button onClick={() => nudge(1)} aria-label="Next fish">→</button>
        </div>
      </div>
      <div className="rail" ref={outer} tabIndex={0} onKeyDown={(e) => { if (e.key === "ArrowRight") nudge(1); if (e.key === "ArrowLeft") nudge(-1); }}>
        <motion.div className="rail-in" ref={inner} drag="x" dragConstraints={outer} style={{ x }}>
          {CATCH.map((f) => (
            <motion.article key={f.name} className="fishcard" whileHover={{ y: -8 }}>
              <div className="fish-wrap"><Fish color={f.c} scale={f.s} /></div>
              <h3>{f.name}</h3>
              <p>{f.note}</p>
              <p className="price">£{f.price}</p>
            </motion.article>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

function Dish({ dish }) {
  const [flip, setFlip] = useState(false);
  return (
    <motion.li layout initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="dish">
      <button className="dish-btn" onClick={() => setFlip((v) => !v)} aria-pressed={flip} aria-label={`${dish.n}: ${flip ? "show description" : "show allergens"}`}>
        <motion.div className="dish-in" animate={{ rotateY: flip ? 180 : 0 }} transition={{ type: "spring", stiffness: 160, damping: 18 }}>
          <div className="face front">
            <span className="dn">{dish.n}</span>
            <span className="dd">{dish.d}</span>
            <span className="dp">£{dish.p}</span>
          </div>
          <div className="face back">
            <span className="dn">Allergens</span>
            <span className="dd">{dish.a}</span>
            <span className="dp">Tap to flip back</span>
          </div>
        </motion.div>
      </button>
    </motion.li>
  );
}

function Menu() {
  const tabs = Object.keys(MENU);
  const [tab, setTab] = useState(tabs[1]);
  return (
    <section className="band menu" id="menu">
      <div className="wrap">
        <h2>The menu</h2>
        <p className="muted">Tap any dish to flip it over for allergens.</p>
        <div className="tabs" role="tablist">
          {tabs.map((t) => (
            <button key={t} role="tab" aria-selected={tab === t} className={"tab" + (tab === t ? " on" : "")} onClick={() => setTab(t)}>
              {t}
              {tab === t && <motion.span layoutId="tabline" className="tabline" />}
            </button>
          ))}
        </div>
        <ul className="dishes">
          <AnimatePresence mode="popLayout">
            {MENU[tab].map((d) => <Dish key={tab + d.n} dish={d} />)}
          </AnimatePresence>
        </ul>
      </div>
    </section>
  );
}

function Book() {
  const days = useMemo(() => {
    const t = new Date();
    return Array.from({ length: 7 }, (_, i) => new Date(t.getFullYear(), t.getMonth(), t.getDate() + i))
      .map((d) => d.toLocaleDateString(undefined, { weekday: "short", day: "numeric" }));
  }, []);
  const [party, setParty] = useState(2), [day, setDay] = useState(0), [time, setTime] = useState("18:30");
  const [name, setName] = useState(""), [done, setDone] = useState(null);
  const submit = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    setDone({ name: name.trim(), party, day: days[day], time, ref: "EB" + Math.floor(1000 + Math.random() * 9000) });
  };
  return (
    <section className="band book" id="book">
      <div className="wrap book-grid">
        <div>
          <h2>Book a table</h2>
          <p>We keep a third of the room for walk-ins, so the bar is always worth a try.</p>
          <p className="muted">Open Wednesday to Sunday, 17:30 until late. Times shown are sample availability.</p>
        </div>
        <AnimatePresence mode="wait">
          {!done ? (
            <motion.form key="f" className="book-form" onSubmit={submit} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.96 }}>
              <label className="lbl">Party size</label>
              <div className="stepper">
                <button type="button" onClick={() => setParty((p) => Math.max(1, p - 1))} aria-label="Fewer people">−</button>
                <motion.output key={party} initial={{ y: -12, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>{party}</motion.output>
                <button type="button" onClick={() => setParty((p) => Math.min(8, p + 1))} aria-label="More people">+</button>
              </div>
              {party === 8 && <p className="hint">For nine or more, ask at the bar and we'll set up the long table.</p>}
              <label className="lbl">Day</label>
              <div className="chips">
                {days.map((d, i) => <button type="button" key={d} className={"chip" + (day === i ? " on" : "")} aria-pressed={day === i} onClick={() => setDay(i)}>{d}</button>)}
              </div>
              <label className="lbl">Time</label>
              <div className="times">
                {TIMES.map((t) => (
                  <button type="button" key={t} disabled={FULL.has(t)} className={"chip" + (time === t ? " on" : "")} aria-pressed={time === t} onClick={() => setTime(t)}>
                    {t}{FULL.has(t) ? " · full" : ""}
                  </button>
                ))}
              </div>
              <label className="lbl" htmlFor="bname">Name for the booking</label>
              <input id="bname" value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" autoComplete="name" />
              <button className="cta" disabled={!name.trim()}>Hold this table</button>
              <p className="hint">Demo booking: nothing is sent.</p>
            </motion.form>
          ) : (
            <motion.div key="r" className="receipt" initial={{ opacity: 0, rotate: -4, y: 40 }} animate={{ opacity: 1, rotate: 0, y: 0 }} transition={{ type: "spring", stiffness: 140, damping: 14 }}>
              <p className="r-head">Table held</p>
              <dl>
                <div><dt>Name</dt><dd>{done.name}</dd></div>
                <div><dt>Guests</dt><dd>{done.party}</dd></div>
                <div><dt>When</dt><dd>{done.day}, {done.time}</dd></div>
                <div><dt>Reference</dt><dd>{done.ref}</dd></div>
              </dl>
              <button className="cta ghost" onClick={() => setDone(null)}>Change booking</button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}

export default function App() {
  const reduced = useReducedMotion();
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const f = () => setScrolled(window.scrollY > 40);
    addEventListener("scroll", f, { passive: true });
    return () => removeEventListener("scroll", f);
  }, []);
  return (
    <>
      <header className={"nav" + (scrolled ? " solid" : "")}>
        <a href="#top" className="logo">Ember &amp; Brine</a>
        <nav><a href="#catch">Catch</a><a href="#menu">Menu</a><a href="#book">Book</a></nav>
      </header>
      <main id="top">
        <section className="hero">
          <Embers reduced={reduced} />
          <div className="wrap hero-grid">
            <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
              <h1>Fish from the quay, cooked over fire.</h1>
              <p className="lead">A wood-fired grill on the harbour wall. The menu follows the boats, the coals are oak, and the oysters come from the next bay along.</p>
              <div className="cta-row"><a className="cta" href="#book">Book a table</a><a className="cta ghost light" href="#menu">See the menu</a></div>
            </motion.div>
            <div className="hero-art">
              <motion.div className="hero-fish" animate={reduced ? {} : { y: [0, -6, 0], rotate: [0, -1.5, 0] }} transition={{ duration: 3, repeat: Infinity }}>
                <Fish color="#c9a27a" scale={1} />
              </motion.div>
              <Fire reduced={reduced} />
            </div>
          </div>
        </section>
        <CatchRail />
        <Menu />
        <Book />
      </main>
      <footer className="foot">
        <div className="wrap">
          <p className="logo">Ember &amp; Brine</p>
          <p>Ember &amp; Brine is an invented restaurant made for a demo. Dishes, prices and times are sample content.</p>
        </div>
      </footer>
    </>
  );
}
