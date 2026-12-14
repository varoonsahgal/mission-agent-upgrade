# Lab-step components — Beyond Agent Builder: Unlocking Copilot Studio

All components are styled in `assets/css/style.css`, and their behavior is in `assets/js/main.js` (no build step). On mission pages, paths are relative to `missions/`, so images use `../assets/img/shots/NAME.png`.

Each mission page has a marker inside `<section class="lab" id="lab">`. Replace it with your steps:

```
<!-- LAB-STEPS:m02 -->   (m02, m03, m04, m05, m06, m07, m08, m09, m10)
```

The section's accent color comes from the `--accent` set on `<body>` or `.lab`. Step numbers, bezels, `.ui` dots, and callouts all pick it up automatically.

---

## Steps timeline (auto-numbered 01, 02, …)

```html
<ol class="steps">
  <li class="step">
    <h4>Create the agent</h4>
    <p>Select <span class="ui">Agents</span>, open the <span class="ui">New agent</span> menu, and choose <span class="ui">Agent (Standard)</span>.</p>
    <figure class="shot">
      <img src="../assets/img/shots/lab1-02-name-agent.png" alt="Name your agent dialog" loading="lazy">
      <figcaption>Name the agent <strong>Mission Control</strong>, then select Create.</figcaption>
    </figure>
  </li>
</ol>
```

- The JS automatically wraps each `<img>` in a dark "monitor" bezel with traffic-light dots. Clicking it opens a lightbox (Esc closes it).
- Optional: set `data-label="Overview tab"` on the `<figure>` to replace the bezel title (the default is `copilotstudio.microsoft.com`).
- `<figure class="shot small">` caps the width at 640px, which suits cropped dialogs.

## Callouts

```html
<div class="callout tip"><strong>Pro tip</strong> Text…</div>
<div class="callout warn"><strong>Heads up</strong> Text…</div>
<div class="callout anomaly"><strong>Anomaly detected</strong> Text…</div>
<div class="callout intel"><strong>Intel</strong> Text…</div>
```

## Copy block (adds a Copy button)

```html
<pre class="copy" data-lang="Agent instructions"><code>You are Mission Control…</code></pre>
```

`data-lang` is the small label in the top-left corner. It's optional.

## Prompt bubble (what learners type in the test pane, with a Copy button)

```html
<div class="prompt">Members say QuickPay transfers are stuck in Pending.</div>
<div class="reply">Shares the guidance and references DSI-1042. No new record.</div>   <!-- optional "expected" bubble -->
```

## Checkpoint (checkboxes saved in localStorage, with a progress meter)

```html
<div class="checkpoint">
  <h4>Telemetry check</h4>
  <label><input type="checkbox"> The agent cites the playbook</label>
  <label><input type="checkbox"> The workflow returns an Issue ID</label>
</div>
```

## Inline

```html
<kbd>Ctrl</kbd> + <kbd>S</kbd>      <span class="ui">Save</span>      <code>Topic.Service</code>
```

## Also available

- `<div class="table-wrap"><table>…</table></div>`: styled, scrollable table
- `<span class="sev s1|s2|s3|s4">Sev 1</span>`: severity pills
- `<details class="reveal"><summary>Hint</summary><div class="inner">…</div></details>`: collapsible hint or solution
- `<div class="challenge">…</div>`: hazard-striped challenge box (see m06 for its structure)
- `<h3 id="x" class="toc-include">`: makes an h3 appear in the right-hand TOC (h2s are always included)

---

## Narrative components (pass 2)

### Incoming transmission (opens every briefing)

```html
<div class="tx" role="note">
  <span class="tx-k">Incoming transmission</span>
  <p>“The agent told me to open a ticket. I was asking the agent so I wouldn't have to.”</p>
  <span class="tx-from">— Dana O. · Digital analyst · 09:41 ET</span>
</div>
```

Short, in-universe, one per mission. Facilitators read it aloud. Senders are fictional Contoso staff (Priya N., Dana O., Sam R., Marcus B.).

### Flight rule (closes every briefing)

```html
<aside class="frule" data-n="03" aria-label="Flight rule 03">
  <span class="frule-k">Flight rule 03</span>
  <p>Judgment in the model. Arithmetic in the flow.</p>
  <small>One-sentence elaboration.</small>
</aside>
```

`data-n` is the number shown in the chip. All ten are collected on `resources.html#flight-rules` (the `.frules` list), so update both places if you change one.

### Automatic (no markup needed)

- **Agent systems board**: inserted under `.mhero` on any page with `data-mission`. Edit `BOARD` in `main.js` to change which systems are online / this mission / offline.
- **Prev/next cards**: `.pn a.next` gets a teaser line from `HOOKS` in `main.js`; mission links get a mini patch.
- **Resume CTA**: once any mission is complete, the nav button becomes "Resume Mission 0X →", pointing at the first incomplete mission.
- **Reading bar**: a 3px progress line at the top of mission pages.
- **Lab timer**: the `.lab-head .timer` reads its starting value from the markup (e.g. `25:00`). Click to start or pause, double-click (or press R) to reset. Turns amber in the last 20%, red at zero.
- **Sidebar mission grid**: ten mini patches under the Mission log in the TOC; the current mission is ringed, completed ones glow green.
- **Scroll reveal**: `.tx`, `.frule`, `.analogy`, `.diagram`, `.flow`, `.tiles`, `.challenge`, `.lab`, `.debrief`, `.observer` and `.pn` fade in as they enter the viewport (disabled under prefers-reduced-motion).

## Time plan (2 × 2-hour sessions)

- `<span class="step-min">3 min</span>` inside a step's `<h4>`: the core minutes for that step. Core minutes in a lab add up to its timer.
- `<span class="step-min stretch">Stretch</span>`: optional, for fast finishers.
- `<span class="step-min demo">Instructor demo</span>`: the instructor shows it; learners watch.
- `<div class="pace"><b>Time plan</b><span>…</span><span class="cut">…</span></div>` sits right above `LAB-STEPS:BEGIN`; the `.cut` text is prefixed with "If you fall behind:".

## Red "click here" marks on screenshots

Originals stay in `assets/img/shots/`. `tools/annotate.py` draws red boxes, rings, arrows, numbered badges and labels onto a copy in `assets/img/marked/` (same file name), driven by `tools/marks/mXX.json`. Point the `<img>` at `../assets/img/marked/NAME.webp`; the JS then adds a "Red marks = where to click" tag to the bezel.

```
python3 tools/annotate.py grid NAME            # coordinate grid to find pixel positions
python3 tools/annotate.py zoom NAME x0 y0 x1 y1  # fine grid on a crop
python3 tools/annotate.py render tools/marks/m03.json
python3 tools/annotate.py preview NAME          # look at the result before using it
```

In text, `<span class="mk">1</span>` draws the same red numbered dot, so a step can say "select <span class="mk">1</span> the + then <span class="mk">2</span> Condition".

`python3 tools/check.py` checks tag balance, links and anchors, chip sums and leak words.

## "Where am I?" components (Dec 14)

- **Big-picture map** (automatic): `main.js` draws one report's journey through the finished agent (Report → Understand → Ask → Triage → Sev 1? → Approve → Record + email, or Check register → Log + reply; Shields, Test + monitor and Go live around it) right after the briefing's `p.lead`, with `id="bigpic"`. Boxes are coloured built / this mission / coming from `JOURNEY` and `HERE` in `main.js`. Mission 01 shows it as "the finish line". Anywhere else: `<figure class="bigpic" data-here="0"></figure>`.
- **Journey chip**: `<a class="jn" href="#bigpic">Triage</a>` names a map box in text.
- **Why this step**: right after a step's `<h4>`: `<p class="why"><b>Why this step</b> one or two sentences on where the step fits.</p>`
- **Route map + step tracker** (automatic): every lab with 2+ `li.step` gets a "Your route through this lab" strip above the steps (`id="route"`) and a bottom pill "Step 04/10 · title". Steps get ids `step-01`, `step-02`… (or a `.step-anchor` if the step already has an id), so `#step-03` links work.
- **Check-in** (every 2–3 steps, as the last child of the step that ends a group; not in the final step, which is followed by the `.checkpoint`):

```html
<div class="checkin">
  <p><b>Where you are:</b> …</p>
  <p><b>Check your screen:</b></p>
  <ul><li>…</li></ul>
  <p><b>Not there?</b> …</p>
  <p><b>Next:</b> …</p>
</div>
```

  The JS adds the "Check-in · after step 03 of 09" header, a progress bar and the "type ✅ in the meeting chat" line.
- **Finish-line demo box** (Mission 01): `<div class="finish"><span class="finish-k">…</span>…</div>`.

Preview tip: headless Chrome needs `--force-prefers-reduced-motion` (or the scroll-reveal leaves lower sections blank), and windows taller than about 16,000px capture blank, so hide the top of the page with injected CSS to see the bottom.

## Learn as you go (Dec 14b)

Briefings are short: the transmission, the lead (the map follows it), an **Overview**, at most one picture of what the learners build, and the flight rule. Each concept is explained in the step where learners first use it, and reference material sits in a collapsed **Go deeper** panel in the debrief.

- **Overview** (in the briefing, after the lead):

```html
<div class="overview">
  <span class="ov-k">Overview</span>
  <p>One to three sentences: what you'll build and how you'll prove it.</p>
  <p class="ov-learn"><b>New ideas, each explained in the step where you first use it:</b><a href="#c-topic">Topic and trigger</a><a href="#c-nodes">Nodes</a></p>
</div>
```

- **New idea** (inside a step, right where the concept first shows up on screen; 120 words at most):

```html
<div class="concept" id="c-nodes"><b class="ck">New idea · Nodes</b><p>…</p></div>
```

- **Go deeper** (in the debrief, just before `.complete-row`; for tables, patterns and extras nobody needs during the lab):

```html
<details class="deeper"><summary>Go deeper after class: reusable entities</summary><div class="inner">…</div></details>
```

## Challenges and quick checks (Dec 14c)

- **Challenge** (end of the last lab step, before its `</li>`; hints and the solution stay collapsed so learners think first):

```html
<details class="challenge"><summary><span class="ch-k">Challenge</span> Short title</summary><div class="inner">
  <p><strong>Challenge A · Think.</strong> The task.</p>
  <details class="hint"><summary>Hint</summary><p>…</p></details>
  <details class="solution"><summary>Solution</summary><p>…</p></details>
</div></details>
```

- **Quick check** (right after `<!-- LAB-STEPS:mXX:END -->`): one `fieldset.q` per question, one radio group per fieldset, `data-ok` on the right label, and `p.fb` with `data-ok` / `data-no` explanations. main.js scores it.

```html
<div class="quiz" id="quiz"><h3 class="qz-h">Quick check<span class="score"></span></h3><p>…</p>
  <fieldset class="q"><legend>1. Question?</legend>
    <label><input type="radio" name="mXXq1"> wrong</label>
    <label><input type="radio" name="mXXq1" data-ok> right</label>
    <p class="fb" data-ok="why right" data-no="why not"></p>
  </fieldset>
</div>
```

- `h5.test-h`: a dashed-rule heading for each scripted test inside a step (“Test 1 · A known issue (T1)”).
