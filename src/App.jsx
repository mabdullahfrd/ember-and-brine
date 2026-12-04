import { useMemo, useRef, useState } from "react";

const W = "https://upload.wikimedia.org/wikipedia/commons/thumb";
const PHOTOS = {
  hero: {
    file: "9/98/Un_pecheur_pr%C3%A9pare_son_filet_%C3%A0_kerkennah_-_tunisie.jpg",
    name: "Un_pecheur_pr%C3%A9pare_son_filet_%C3%A0_kerkennah_-_tunisie.jpg",
    w: 4118, h: 2745, pos: "40% 55%",
    alt: "A fisherman standing in a small wooden boat, pulling nets out of a calm sea",
  },
  oysters: {
    file: "0/0e/Oysters_for_sale_at_Mercat_de_la_Boqueria.jpg",
    name: "Oysters_for_sale_at_Mercat_de_la_Boqueria.jpg",
    w: 5360, h: 3545, pos: "50% 50%",
    alt: "Fresh oysters laid out on crushed ice",
  },
  catch: {
    file: "6/6e/Oweston_sting_fish_for_sale_at_Tsukiji_Fishmarket%2C_Tokyo-30.jpg",
    name: "Oweston_sting_fish_for_sale_at_Tsukiji_Fishmarket%2C_Tokyo-30.jpg",
    w: 2017, h: 3025, pos: "50% 40%",
    alt: "Red fish lined up on ice",
  },
};
const src = (p, px) => `${W}/${p.file}/${px}px-${p.name}`;
const srcset = (p) => [960, 1280, 1920].map((px) => `${src(p, px)} ${px}w`).join(", ");

function Photo({ p, slot, alt, sizes, priority, className }) {
  return (
    <figure className={"photo grained " + (className || "")} data-slot={slot} data-alt={alt}>
      <img src={src(p, 1280)} srcSet={srcset(p)} sizes={sizes} width={p.w} height={p.h} alt={p.alt}
        style={{ objectPosition: p.pos }} {...(priority ? { fetchpriority: "high" } : { loading: "lazy" })} />
    </figure>
  );
}

// Sample content: an invented restaurant, so every dish and price is a sample.
const CATCH = [
  ["Line-caught mackerel", "Charred skin, green chilli, lemon", 19],
  ["Whole sea bream", "Fennel, brown butter, capers", 31],
  ["Hake on the bone", "Smoked bacon, white beans, parsley", 27],
  ["Grilled sardines", "Sourdough, tomato, good olive oil", 14],
  ["Monkfish skewers", "Saffron, sweet peppers, aioli", 29],
];
const MENU = {
  "Raw bar": [
    ["Rock oysters, six", "Shallot vinegar, lemon, rye bread", 18, "Molluscs, gluten"],
    ["Scallop crudo", "Blood orange, chilli, sea herbs", 15, "Molluscs"],
    ["Cured trout", "Beetroot, horseradish cream, dill", 13, "Fish, milk"],
  ],
  "From the fire": [
    ["Half lobster", "Garlic butter from the embers, chips", 38, "Crustaceans, milk"],
    ["Squid a la plancha", "Romesco, burnt lemon", 16, "Molluscs, nuts"],
    ["Smoked mussels", "Cider, cream, grilled bread", 17, "Molluscs, milk, gluten"],
  ],
  Sides: [
    ["Fire-roasted potatoes", "Rosemary salt, aioli", 6, "Egg"],
    ["Charred hispi cabbage", "Anchovy dressing, crumbs", 7, "Fish, gluten"],
    ["Sea salad", "Samphire, cucumber, pickled shallot", 6, "None listed"],
  ],
  Sweet: [
    ["Burnt honey tart", "Crème fraîche", 9, "Gluten, milk, egg"],
    ["Ember-baked pear", "Ginger, salted caramel", 8, "Milk"],
  ],
};
const TIMES = ["17:30", "18:00", "18:30", "19:00", "19:30", "20:00", "20:30", "21:00", "21:30"];
const FULL = new Set(["19:00", "19:30"]); // sample availability

function Menu() {
  const tabs = Object.keys(MENU);
  const [tab, setTab] = useState(tabs[1]);
  const [allergens, setAllergens] = useState(false);
  const refs = useRef([]);
  const key = (e, i) => {
    const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!d) return;
    e.preventDefault();
    const n = (i + d + tabs.length) % tabs.length;
    setTab(tabs[n]);
    refs.current[n]?.focus();
  };
  return (
    <div className="menu">
      <div className="menu-bar">
        <div className="seg" role="tablist" aria-label="Menu">
          {tabs.map((t, i) => (
            <button key={t} type="button" role="tab" id={"tab-" + i} aria-controls={"panel-" + i} aria-selected={tab === t}
              tabIndex={tab === t ? 0 : -1} ref={(el) => (refs.current[i] = el)} onClick={() => setTab(t)} onKeyDown={(e) => key(e, i)}>
              {t}
            </button>
          ))}
        </div>
        <label className="check">
          <input type="checkbox" checked={allergens} onChange={(e) => setAllergens(e.target.checked)} />
          <span>Show allergens</span>
        </label>
      </div>
      {tabs.map((t, i) => (
        <div key={t} role="tabpanel" id={"panel-" + i} aria-labelledby={"tab-" + i} hidden={tab !== t}>
          <ul className="dishes">
            {MENU[t].map(([n, d, p, a]) => (
              <li key={n} className="dish">
                <h3>{n}</h3>
                <p className="dish-d">{d}{allergens && <span className="dish-a">Allergens: {a}</span>}</p>
                <p className="price num">£{p}</p>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

export default function App() {
  const days = useMemo(() => {
    const t = new Date();
    return Array.from({ length: 7 }, (_, i) => new Date(t.getFullYear(), t.getMonth(), t.getDate() + i))
      .map((d, i) => (i === 0 ? "Tonight" : d.toLocaleDateString(undefined, { weekday: "short", day: "numeric" })));
  }, []);
  const [party, setParty] = useState(2);
  const [day, setDay] = useState(0);
  const [time, setTime] = useState("18:30");
  const [name, setName] = useState("");
  const [done, setDone] = useState(null);
  const nameRef = useRef(null);

  const pickTonight = (t) => {
    setDay(0); setTime(t); setDone(null);
    document.getElementById("book")?.scrollIntoView({ behavior: "smooth", block: "start" });
    setTimeout(() => nameRef.current?.focus({ preventScroll: true }), 450);
  };
  const submit = (e) => {
    e.preventDefault();
    if (!name.trim()) { nameRef.current?.focus(); return; }
    setDone({ name: name.trim(), party, day: days[day], time, ref: "EB" + Math.floor(1000 + Math.random() * 9000) });
  };

  return (
    <>
      <a className="skip" href="#top">Skip to content</a>
      <header className="nav">
        <div className="container nav-in">
          <a href="#top" className="wordmark" aria-label="Ember and Brine, home">Ember &amp; Brine</a>
          <nav aria-label="Main">
            <a href="#catch">Today’s catch</a>
            <a href="#menu">Menu</a>
            <a className="btn btn--primary btn--small" href="#book">Book</a>
          </nav>
        </div>
      </header>

      <main id="top">
        <section className="hero">
          <Photo p={PHOTOS.hero} slot="hero" alt="The boats coming in to the quay at dawn, or the grill lit at dusk" sizes="100vw" priority className="hero-photo" />
          <div className="container hero-text">
            <h1>Fish from the quay, cooked over <span className="misreg" data-text="oak">oak</span>.</h1>
            <div className="hero-side">
              <p className="lead">A wood-fired grill on the harbour wall, Wednesday to Sunday.</p>
              <div className="actions">
                <a className="btn btn--primary" href="#book">Book a table</a>
                <a className="btn btn--secondary" href="#menu">Tonight’s menu</a>
              </div>
            </div>
          </div>
        </section>

        <section className="tonight" aria-labelledby="tonight-h">
          <div className="container grid12">
            <div className="tonight-head">
              <h2 id="tonight-h">Free tables tonight</h2>
              <p className="lead">Pick a time and we hold it while you add a name.</p>
            </div>
            <div className="times" role="group" aria-label="Free times tonight">
              {TIMES.filter((t) => !FULL.has(t)).map((t) => (
                <button key={t} type="button" className="time num" onClick={() => pickTonight(t)}>{t}</button>
              ))}
            </div>
          </div>
        </section>

        <section className="stage" id="catch" aria-labelledby="s1">
          <div className="container grid12">
            <div className="stage-head">
              <h2 id="s1">1. Boats in by six</h2>
              <p className="lead">Whatever the day boats land is what goes on the grill.</p>
            </div>
            <div className="catch-wrap grained">
              <table className="catch">
                <caption className="visually-hidden">Today’s catch, with how we cook it and the price</caption>
                <thead><tr><th scope="col">Fish</th><th scope="col">On the grill</th><th scope="col" className="num">Price</th></tr></thead>
                <tbody>
                  {CATCH.map(([f, d, p]) => (
                    <tr key={f}><th scope="row">{f}</th><td>{d}</td><td className="num">£{p}</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        <section className="bleed" aria-label="Oysters">
          <Photo p={PHOTOS.oysters} slot="oysters" alt="Oysters on ice at the raw bar" sizes="100vw" className="bleed-photo" />
          <p className="container caption">Rock oysters come from the next bay along.</p>
        </section>

        <section className="stage" id="menu" aria-labelledby="s2">
          <div className="container grid12">
            <div className="stage-head">
              <h2 id="s2">2. Oak lit at four</h2>
              <p className="lead">The coals take ninety minutes, so the menu is set by then.</p>
            </div>
            <Menu />
          </div>
        </section>

        <section className="stage book" id="book" aria-labelledby="s3">
          <div className="container grid12">
            <div className="book-main">
              <h2 id="s3">3. Tables from half five</h2>
              <dl className="hours">
                <div><dt>Wednesday to Sunday</dt><dd className="num">17:30 until late</dd></div>
                <div><dt>Monday and Tuesday</dt><dd>Closed</dd></div>
                <div><dt>The bar</dt><dd>Kept for walk-ins</dd></div>
              </dl>
              {!done ? (
                <form className="form" onSubmit={submit} noValidate>
                  <fieldset className="field">
                    <legend>Guests</legend>
                    <div className="stepper">
                      <button type="button" className="btn btn--secondary btn--square" onClick={() => setParty((p) => Math.max(1, p - 1))} aria-label="One fewer guest" disabled={party <= 1}>−</button>
                      <output className="num" aria-live="polite">{party}</output>
                      <button type="button" className="btn btn--secondary btn--square" onClick={() => setParty((p) => Math.min(8, p + 1))} aria-label="One more guest" disabled={party >= 8}>+</button>
                    </div>
                    {party === 8 && <p className="help">For nine or more, ask at the bar and we set up the long table.</p>}
                  </fieldset>
                  <fieldset className="field">
                    <legend>Day</legend>
                    <div className="chips">
                      {days.map((d, i) => (
                        <button type="button" key={d} className="chip" aria-pressed={day === i} onClick={() => setDay(i)}>{d}</button>
                      ))}
                    </div>
                  </fieldset>
                  <fieldset className="field">
                    <legend>Time</legend>
                    <div className="chips">
                      {TIMES.map((t) => (
                        <button type="button" key={t} className="chip num" aria-pressed={time === t} disabled={FULL.has(t)} onClick={() => setTime(t)}>
                          {t}{FULL.has(t) && <span className="visually-hidden">, full</span>}
                        </button>
                      ))}
                    </div>
                  </fieldset>
                  <div className="field">
                    <label htmlFor="bname">Name for the booking</label>
                    <input id="bname" name="name" ref={nameRef} value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" required />
                  </div>
                  <button type="submit" className="btn btn--primary">Hold this table</button>
                  <p className="help">This is a demo: nothing is sent, and no table is held.</p>
                </form>
              ) : (
                <div className="held" role="status">
                  <p className="held-h">Held for {done.name}</p>
                  <dl className="hours">
                    <div><dt>Guests</dt><dd className="num">{done.party}</dd></div>
                    <div><dt>When</dt><dd className="num">{done.day}, {done.time}</dd></div>
                    <div><dt>Reference</dt><dd className="num">{done.ref}</dd></div>
                  </dl>
                  <button type="button" className="btn btn--secondary" onClick={() => setDone(null)}>Change the booking</button>
                </div>
              )}
            </div>
            <div className="book-photo">
              <Photo p={PHOTOS.catch} slot="catch" alt="The day's catch on ice, or the grill with fish on it" sizes="(min-width: 60rem) 40vw, 100vw" />
              <p className="caption">The day’s catch, iced at the quay before it comes in.</p>
            </div>
          </div>
        </section>
      </main>

      <footer className="colophon">
        <div className="container">
          <p className="wordmark">Ember &amp; Brine</p>
          <p>
            On the harbour wall at <span className="fill" data-fill="address">address to be announced</span>. Ember &amp; Brine is an invented
            restaurant made for a demo, so dishes, prices and times are samples.
          </p>
          <p className="credits" data-credits>
            Photographs:{" "}
            <a href="https://commons.wikimedia.org/wiki/File:Un_pecheur_pr%C3%A9pare_son_filet_%C3%A0_kerkennah_-_tunisie.jpg">Skander zarrad</a> (CC BY-SA 4.0),{" "}
            <a href="https://commons.wikimedia.org/wiki/File:Oysters_for_sale_at_Mercat_de_la_Boqueria.jpg">Kritzolina</a> (CC BY-SA 4.0),{" "}
            <a href="https://commons.wikimedia.org/wiki/File:Oweston_sting_fish_for_sale_at_Tsukiji_Fishmarket,_Tokyo-30.jpg">MichaelMaggs</a> (CC BY-SA 3.0), Wikimedia Commons.
          </p>
        </div>
      </footer>
    </>
  );
}
