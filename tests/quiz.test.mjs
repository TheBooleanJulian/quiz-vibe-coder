import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const require = createRequire(import.meta.url);
const Q = require("../quiz.js");

const ARCH_KEYS = Q.ARCH_ORDER;
const TOTAL_PATHS = Math.pow(3, Q.TOTAL_QUESTIONS);

function walkAllPaths(visit) {
  const picks = [];
  function rec() {
    const run = Q.evaluate(picks);
    if (run.complete) { visit(run, picks.slice()); return; }
    for (let i = 0; i < run.scene.choices.length; i++) {
      picks.push(i);
      rec();
      picks.pop();
    }
  }
  rec();
}

describe("quiz data", () => {
  it("has 28 scenes and 84 choices across the right levels", () => {
    const ids = Object.keys(Q.SCENES);
    assert.equal(ids.length, 28);
    const byLevel = {};
    for (const id of ids) {
      const scene = Q.SCENES[id];
      byLevel[scene.level] = (byLevel[scene.level] || 0) + 1;
      assert.equal(scene.choices.length, 3, `${id} has 3 choices`);
    }
    assert.deepEqual(byLevel, { 1: 1, 2: 3, 3: 3, 4: 3, 5: 3, 6: 3, 7: 3, 8: 3, 9: 3, 10: 3 });
    assert.equal(ids.reduce((n, id) => n + Q.SCENES[id].choices.length, 0), 84);
  });

  it("wires every route variant for levels 2 to 10", () => {
    assert.equal(Q.SCENES[Q.START_SCENE].route, null);
    for (let level = 2; level <= Q.TOTAL_QUESTIONS; level++) {
      for (const route of ["plan", "ship", "ask"]) {
        const scene = Q.SCENES[`q${level}_${route}`];
        assert.ok(scene, `q${level}_${route} exists`);
        assert.equal(scene.level, level);
        assert.equal(scene.route, route);
      }
    }
  });

  it("gives every choice one 2-point pick, one 1-point pick and copy", () => {
    for (const [id, scene] of Object.entries(Q.SCENES)) {
      assert.match(scene.time, /^\d{2}:\d{2}$/, `${id} time`);
      assert.ok(scene.place.trim(), `${id} place`);
      assert.ok(scene.title.trim(), `${id} title`);
      assert.ok(scene.body.trim(), `${id} body`);
      scene.choices.forEach((choice, i) => {
        const where = `${id} choice ${i}`;
        const keys = Object.keys(choice.scores);
        assert.equal(keys.length, 2, `${where} scores two archetypes`);
        const values = keys.map((k) => choice.scores[k]).sort();
        assert.deepEqual(values, [1, 2], `${where} scores 2 + 1`);
        for (const key of keys) assert.ok(ARCH_KEYS.includes(key), `${where} valid archetype ${key}`);
        assert.ok(choice.label.trim(), `${where} label`);
        assert.ok(choice.sub.trim(), `${where} sub`);
        assert.ok(choice.beat.trim(), `${where} beat`);
        if (scene.level < Q.TOTAL_QUESTIONS) {
          assert.ok(choice.next in Q.ROUTES, `${where} next route`);
        } else {
          assert.equal(choice.next, null, `${where} ends the run`);
        }
      });
    }
  });

  it("has eight complete archetypes and three routes", () => {
    assert.equal(ARCH_KEYS.length, 8);
    assert.equal(new Set(ARCH_KEYS).size, 8);
    const codes = new Set();
    const dex = new Set();
    for (const key of ARCH_KEYS) {
      const a = Q.ARCHETYPES[key];
      assert.ok(a, `archetype ${key}`);
      for (const field of ["name", "short", "code", "dex", "tagline", "description", "superpower", "kryptonite", "habitat", "cry"]) {
        assert.equal(typeof a[field], "string", `${key}.${field}`);
        assert.ok(a[field].trim(), `${key}.${field} not empty`);
      }
      codes.add(a.code);
      dex.add(a.dex);
    }
    assert.equal(codes.size, 8);
    assert.equal(dex.size, 8);
    assert.deepEqual(Object.keys(Q.ROUTES), ["plan", "ship", "ask"]);
    for (const route of Object.values(Q.ROUTES)) {
      assert.equal(route.key, Object.keys(Q.ROUTES).find((k) => Q.ROUTES[k] === route));
      assert.ok(route.name.trim() && route.label.trim() && route.blurb.trim());
    }
  });

  it("keeps the clock monotonic and tied to the level", () => {
    const minutes = (hhmm) => {
      const [h, m] = hhmm.split(":").map(Number);
      return (h < 12 ? h + 24 : h) * 60 + m;
    };
    let previous = -1;
    for (let level = 1; level <= Q.TOTAL_QUESTIONS; level++) {
      const scenes = Object.values(Q.SCENES).filter((s) => s.level === level);
      const times = new Set(scenes.map((s) => s.time));
      assert.equal(times.size, 1, `level ${level} shares one time`);
      const now = minutes(scenes[0].time);
      assert.ok(now > previous, `level ${level} later than level ${level - 1}`);
      previous = now;
    }
  });
});

describe("evaluate", () => {
  it("starts a fresh run at q1", () => {
    const run = Q.evaluate([]);
    assert.equal(run.complete, false);
    assert.equal(run.step, 0);
    assert.equal(run.totalSteps, 10);
    assert.equal(run.sceneId, "q1");
    assert.equal(run.scene, Q.SCENES.q1);
    assert.deepEqual(run.history, []);
  });

  it("follows the route chosen by the previous answer", () => {
    const first = Q.evaluate([1]);
    assert.equal(first.complete, false);
    assert.equal(first.sceneId, "q2_ship");
    assert.equal(first.step, 1);
    assert.equal(first.history.length, 1);
    assert.equal(first.history[0].label, Q.SCENES.q1.choices[1].label);
    assert.equal(first.history[0].beat, Q.SCENES.q1.choices[1].beat);
    assert.equal(first.history[0].next, "ship");

    const second = Q.evaluate([1, 2]);
    assert.equal(second.sceneId, "q3_ask");
    assert.equal(second.history[1].sceneId, "q2_ship");

    const third = Q.evaluate([1, 2, 0]);
    assert.equal(third.sceneId, "q4_plan");
    assert.equal(third.history[2].sceneId, "q3_ask");
  });

  it("rejects malformed picks", () => {
    for (const bad of [null, undefined, "0", {}, 5, true]) {
      assert.throws(() => Q.evaluate(bad), TypeError);
    }
    assert.throws(() => Q.evaluate(new Array(11).fill(0)), RangeError);
    for (const pick of [-1, 3, 1.5, NaN, Infinity, "0", null, undefined, {}, [0]]) {
      assert.throws(() => Q.evaluate([pick]), RangeError, `pick ${String(pick)}`);
      assert.throws(() => Q.evaluate([0, 0, pick]), RangeError, `deep pick ${String(pick)}`);
    }
  });

  it("finishes at 10 picks and returns the scored result", () => {
    const run = Q.evaluate(new Array(10).fill(0));
    assert.equal(run.complete, true);
    assert.equal(run.step, 10);
    assert.equal(run.totalSteps, 10);
    assert.equal(run.history.length, 10);
    assert.equal(run.scene, null);
    assert.equal(run.sceneId, null);
    assert.equal(run.result, run.ranking[0].key);
    assert.equal(run.ranking[0].rank, 1);
    assert.equal(run.ranking.length, 8);
    assert.equal(run.result, "architect");
  });

  it("breaks a total tie with primaries and then the latest choice", () => {
    // All-first picks: architect 13 (4 primaries) vs guardian 13 (4 primaries).
    // The 2-point pick on the final scene (architect) settles it.
    const run = Q.evaluate(new Array(10).fill(0));
    const top = run.ranking.slice(0, 2);
    assert.equal(top[0].key, "architect");
    assert.equal(top[1].key, "guardian");
    assert.equal(top[0].score, top[1].score);
    assert.equal(top[0].primary, top[1].primary);

    const mirror = Q.evaluate(new Array(10).fill(1));
    assert.equal(mirror.result, "gremlin");
    const curious = Q.evaluate(new Array(10).fill(2));
    assert.equal(curious.result, "curious");
  });

  it("is deterministic for the same picks", () => {
    const picks = [2, 0, 1, 1, 2, 0, 2, 1, 0, 2];
    assert.deepEqual(Q.evaluate(picks), Q.evaluate(picks.slice()));
    assert.deepEqual(Q.evaluate(picks).ranking, Q.evaluate(picks.slice()).ranking);
  });
});

describe("full run space", () => {
  // One enumeration shared by every assertion in this block.
  const seenScenes = new Set();
  const winners = {};
  let runs = 0;
  let incomplete = 0;
  let badPercentTotal = 0;
  let badOrdering = 0;
  let badPath = 0;
  let badRanks = 0;

  function compareIndependent(a, b, totals, primaries, steps) {
    if (totals[a] !== totals[b]) return totals[b] - totals[a];
    if (primaries[a] !== primaries[b]) return primaries[b] - primaries[a];
    for (let i = steps.length - 1; i >= 0; i--) {
      const pa = steps[i][a] || 0;
      const pb = steps[i][b] || 0;
      if (pa !== pb) return pb - pa;
    }
    return ARCH_KEYS.indexOf(a) - ARCH_KEYS.indexOf(b);
  }

  walkAllPaths((run, picks) => {
    runs++;
    for (const entry of run.history) seenScenes.add(entry.sceneId);
    if (!run.complete || run.step !== 10 || run.history.length !== 10 || run.scene !== null) { incomplete++; return; }
    winners[run.result] = (winners[run.result] || 0) + 1;

    // Recompute scores straight from the scene data via the recorded history.
    const totals = Object.fromEntries(ARCH_KEYS.map((k) => [k, 0]));
    const primaries = Object.fromEntries(ARCH_KEYS.map((k) => [k, 0]));
    const steps = [];
    for (let i = 0; i < run.history.length; i++) {
      const entry = run.history[i];
      if (i === 0 && entry.sceneId !== "q1") { badPath++; break; }
      if (i > 0 && entry.sceneId !== `q${i + 1}_${run.history[i - 1].next}`) { badPath++; break; }
      if (entry.choiceIndex !== picks[i]) { badPath++; break; }
      const scene = Q.SCENES[entry.sceneId];
      if (!scene || scene.level !== i + 1) { badPath++; break; }
      const step = Object.fromEntries(ARCH_KEYS.map((k) => [k, 0]));
      for (const [key, points] of Object.entries(scene.choices[entry.choiceIndex].scores)) {
        totals[key] += points;
        step[key] = points;
        if (points === 2) primaries[key] += 1;
      }
      steps.push(step);
    }
    if (!run.history[9].sceneId.startsWith("q10_")) badPath++;

    const expectedOrder = ARCH_KEYS.slice().sort((a, b) => compareIndependent(a, b, totals, primaries, steps));
    const actualOrder = run.ranking.map((row) => row.key);
    if (expectedOrder.join() !== actualOrder.join()) badOrdering++;
    if (run.result !== actualOrder[0]) badOrdering++;
    for (const key of ARCH_KEYS) {
      if (run.scores[key] !== totals[key] || run.primaries[key] !== primaries[key]) badOrdering++;
    }
    if (run.ranking.reduce((sum, row) => sum + row.percent, 0) !== 100) badPercentTotal++;
    if (run.ranking.some((row, i) => row.rank !== i + 1)) badRanks++;
    for (let i = 1; i < run.ranking.length; i++) {
      if (run.ranking[i - 1].score < run.ranking[i].score) badRanks++;
    }
  });

  it("completes every one of the 59,049 runs", () => {
    assert.equal(runs, TOTAL_PATHS);
    assert.equal(runs, 59049);
    assert.equal(incomplete, 0);
    assert.equal(badPath, 0);
  });

  it("reaches all 28 scenes", () => {
    assert.equal(seenScenes.size, 28);
    for (const id of Object.keys(Q.SCENES)) assert.ok(seenScenes.has(id), `${id} is reachable`);
  });

  it("lets every archetype win at least once", () => {
    for (const key of ARCH_KEYS) assert.ok((winners[key] || 0) > 0, `${key} can win`);
    assert.equal(Object.values(winners).reduce((a, b) => a + b, 0), TOTAL_PATHS);
    assert.deepEqual(Object.keys(winners).sort(), ARCH_KEYS.slice().sort());
  });

  it("agrees with an independent implementation of the ranking rules", () => {
    assert.equal(badOrdering, 0);
    assert.equal(badRanks, 0);
  });

  it("reports whole-number vibe shares that add up to 100", () => {
    assert.equal(badPercentTotal, 0);
    const zero = Q.sharePercentages(Object.fromEntries(ARCH_KEYS.map((k) => [k, 0])));
    assert.ok(ARCH_KEYS.every((k) => zero[k] === 0));
    const thirds = Q.sharePercentages({ architect: 1, whisperer: 1, gremlin: 1 });
    assert.equal(thirds.architect, 34);
    assert.equal(thirds.whisperer, 33);
    assert.equal(thirds.gremlin, 33);
    assert.equal(thirds.curious, 0);
    assert.equal(ARCH_KEYS.reduce((sum, k) => sum + thirds[k], 0), 100);
  });
});

describe("run codes", () => {
  const sample = [0, 1, 2, 0, 1, 2, 0, 1, 2, 0];

  it("encodes a complete run as ten digits", () => {
    assert.equal(Q.encodePicks(sample), "0120120120");
    assert.equal(Q.encodePicks(new Array(10).fill(2)), "2222222222");
  });

  it("rejects incomplete or out-of-range runs when encoding", () => {
    for (const bad of [null, "0120120120", [], new Array(9).fill(0), new Array(11).fill(0)]) {
      assert.throws(() => Q.encodePicks(bad), RangeError);
    }
    for (const pick of [-1, 3, 1.5, "1", NaN, undefined]) {
      assert.throws(() => Q.encodePicks([0, 0, 0, 0, 0, 0, 0, 0, 0, pick]), RangeError);
    }
  });

  it("decodes valid codes and rejects everything else", () => {
    assert.deepEqual(Q.decodeRun("0120120120"), sample);
    assert.deepEqual(Q.decodeRun("0000000000"), new Array(10).fill(0));
    assert.equal(Q.encodePicks(Q.decodeRun("2222222222")), "2222222222");
    assert.equal(Q.encodePicks(Q.decodeRun("0120120120")), "0120120120");
    for (const bad of [
      null, undefined, 120120120, "012012012", "01201201200", "012012012a", "0120120123",
      " 0120120120", "0120120120 ", "#r=0120120120", "r=0120120120", [], {}, "０１２０１２０１２０"
    ]) {
      assert.equal(Q.decodeRun(bad), null, `rejects ${JSON.stringify(bad)}`);
    }
  });

  it("round-trips every run code to the same result", () => {
    const direct = Q.evaluate([2, 0, 1, 1, 0, 2, 2, 1, 0, 2]);
    const decoded = Q.decodeRun(Q.encodePicks([2, 0, 1, 1, 0, 2, 2, 1, 0, 2]));
    assert.deepEqual(Q.evaluate(decoded), direct);
    let checked = 0;
    for (let n = 0; n < 729; n += 1) {
      const picks = n.toString(3).padStart(10, "0").split("").map(Number);
      const code = Q.encodePicks(picks);
      assert.match(code, /^[0-2]{10}$/);
      assert.deepEqual(Q.decodeRun(code), picks);
      checked++;
    }
    assert.equal(checked, 729);
  });
});

describe("browser global", () => {
  it("attaches VibeQuiz to the global object when no module system exists", () => {
    const source = readFileSync(new URL("../quiz.js", import.meta.url), "utf8");
    const sandbox = {};
    vm.createContext(sandbox);
    vm.runInContext(source, sandbox);
    assert.ok(sandbox.VibeQuiz, "global VibeQuiz exists");
    assert.equal(typeof sandbox.VibeQuiz.evaluate, "function");
    assert.equal(sandbox.VibeQuiz.TOTAL_QUESTIONS, 10);
    assert.equal(sandbox.VibeQuiz.evaluate([0, 0, 0, 0, 0, 0, 0, 0, 0, 0]).result, "architect");
  });
});
