# Writing rules for the mission pages

Who reads this: a busy professional in a live class, on a second monitor, clicking in Copilot Studio while reading. They skim. Every sentence must earn its place.

## Voice
- Plain, direct, specific. Short sentences (aim under 22 words). One idea per paragraph.
- No filler or chat-style asides: no "Yes, really", "Here's the thing", "That's the skill that…", "At work, this is…", "Remember this rule", "Let's", "Simply". No rhetorical questions in body text.
- No hype adjectives (powerful, seamless, robust, smart). Say what it does.
- Don't stack parentheses or em-dash asides. If it matters, make it a sentence; if not, cut it.
- Cross-references only when the reader must go there now. Never "see the table above" or "the bubbles below": put the thing where it is used.

## Steps
- Each step reads on its own: what to click, in order, then what you should see.
- Recipe items start with a verb. UI labels in `<span class="ui">`. Values to type in `<code>`.
- **You should see** at most once per recipe, in bold, naming the exact text or screen element.
- Test scripts are written out in full: **Send:** (a `.prompt` bubble with Copy), **Answer with:** (buttons and typed text in order), **You should see:** (a `.reply` bubble). Use `h5.test-h` per test.
- One `p.why` per step, two sentences at most: what this builds and why it matters at work.
- At most one callout per step besides the why-line and the concept box. Don't nest asides inside asides.

## Concepts
- Explain a term once, the first time it appears on screen, inside a `.concept` box (under 120 words), with one concrete example from the lab (a register row, a playbook line, an actual reply).
- The briefing is an overview, not a lecture: what you'll build, how you'll prove it, and the chip list of concepts.

## Figures
- A figure only where the click is hard to find or the result is hard to recognise. Every caption says what is boxed, in one or two sentences. No decorative screenshots.

## Facts
- Dry-run notes only when they change what the learner should do. Dates only on evidence captions.
- Never claim a step was verified when it wasn't. Say "not verified in our dry run" where that is true.
- No client names. Contoso Credit Union, fictional people only.

## Quick check (quiz)
- Four questions per lab. Each tests a decision the learner will face at work, not recall of a label.
- Distractors must be plausible mistakes. Feedback (`data-ok` / `data-no`) explains why in two sentences, and points back to the step that teaches it.

## Challenges
- Two per lab at the end of the last step: **A · Think** (a question answered from the lab's own evidence) and **B · Build** (a small extension with exact clicks).
- Progressive hints: hint 1 points at the step to reuse; hint 2 narrows further. The solution gives exact clicks and values and the expected result.
- Tie every challenge to the Mission Control scenario (Priya, the register rows DSI-1041..1047, the playbook).

## Don't break
- ids and anchors (`c-*`, `step-NN`, `#bigpic`, `#matrix`, …), `<!-- LAB-STEPS:mXX:BEGIN/END -->` markers, step-min chip sums (must equal the timer; `python3 tools/check.py`), asset version strings, the `.overview` chip list.
