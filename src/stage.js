// Hand-written staging for event lines. Each arena's directions are in src/d/<id>.js:
//   STAGE.add("<arena id>", {"<the line as written in src/s>": "<direction>"})
// (a deadly line's key leaves off its |B<A ending). act.js plays a line's direction when it has one, else it reads the line (RULES).
//
// A direction is steps separated by " > ". A step after the first starts with how much of the line is typed (0..1) when it begins,
// and holds clauses separated by "; ". Anyone a step doesn't mention keeps doing what they were doing.
//   A,B tug rice ~bang     A and B play the tug pose, the first holding rice (scene.js GEAR), with the bang pop-up (act.js EMOTE).
//                          The item goes to every slot listed: "A,B lift plank" puts one in each hand; "A lift plank; B lift" shares one.
//   A cry -                "-" = empty-handed.
//   set cap@A+12 back      a set piece (scene.js SETS) on the ground at A's spot, 12 forward (the way A faces); back = behind people.
//   at toaster             the scene plays at that zone of the arena (scene.js / arenas.js zones).
//   face r                 everyone in it faces right (l, r).
//   close                  they stand close together (as for a hug).
//   fall collapse          how the fallen go down: fall, collapse, kneel.
//   A run to mug           A goes somewhere, and is seen getting there: run, walk, carry <item>, ride <item>, push <piece>,
//                          climb. The place: a zone, a person (B: stops beside them), +N / -N (that far the way they face),
//                          off (out of the shot), vac (onto the robot vacuum), up150 (that high, up the thing they're at).
//                          fly: a flung arc (the rubber band). The step's pose for them starts when they arrive.
//   A drag B to +200      A runs with B behind, joined at the hand.
//   B chase A              B runs after A (A needs a move of their own in the same step).
//   A throw orb at B       aimed: the thing flies to B (throw, shoot). Any strike lands on its target (else the line's victims):
//                          a victim goes down then, not when the line ends; anyone else flinches.
//   kill B                 B goes down at this step (a fall, a crush, a bite).
//   haz paw@A              an arena hazard acts here (arenas.js live, L.haz): paw, toast [bread], burner, vac@A, cat@A
//                          (come at A), vacgo / catgo (on their way again), coat@A (frosting all over A).
//   face B l               one person faces left (face l|r alone turns everyone).
//   into B corn lid        from this step B goes into something and out of sight: a zone's opening (arenas.js zone "in": the sugar
//                          bowl, the mug), "set" (the line's first set piece), "down" (a ditch at their feet) or a zone with "in.off"
//                          (off the counter). lid = a lid goes on after them. A victim tumbles, anyone else hops in.
// Example: "A,B tug rice > .65 A brandish rice ~star; B cry ~tear"
window.STAGE = (() => {
  const MOVE = new Set(["run", "walk", "sleepwalk", "sneak", "drag", "drift", "carry", "ride", "push", "climb", "fly"]);
  const D = new Map(), BY = {};   // template -> parsed; arena id -> its templates
  function parse(src){
    const out = {steps:[], sets:[], at:null, face:0, faceOf:{}, close:false, fall:null};
    src.split(" > ").forEach((part, k) => {
      let s = part.trim(), at = 0;
      const m = k ? s.match(/^(1|0?\.\d+)\s+/) : null;
      if (k && !m) throw new Error(`step ${k + 1} needs a start (0..1): ${src}`);
      if (m) { at = +m[1]; s = s.slice(m[0].length); }
      const step = {at, roles:{}, into:[], moves:[], kill:[], haz:[]};
      for (const c of s.split(";").map(x => x.trim()).filter(Boolean)) {
        const w = c.split(/\s+/);
        if (w[0] === "set") { const q = w[1].match(/^(\w+)@([A-D])([+-]\d+)?$/); if (!q) throw new Error(`bad set "${c}": ${src}`);
          out.sets.push({piece:q[1], slot:q[2], dx:+(q[3] || 0), back:w[2] === "back"}); continue; }
        if (w[0] === "at") { out.at = w[1]; if (/^[+-]\d+$/.test(w[2] || "")) out.atDx = +w[2]; continue; }
        if (w[0] === "into") { if (!/^[A-D]$/.test(w[1]) || !w[2]) throw new Error(`bad into "${c}": ${src}`); step.into.push({slot:w[1], to:w[2], lid:w[3] === "lid"}); continue; }
        if (w[0] === "face" && /^[A-D]$/.test(w[1])) { out.faceOf[w[1]] = w[2] === "l" ? -1 : 1; continue; }
        if (w[0] === "face") { out.face = w[1] === "l" ? -1 : 1; continue; }
        if (w[0] === "kill") { if (!/^[A-D]$/.test(w[1])) throw new Error(`bad kill "${c}": ${src}`); step.kill.push(w[1]); continue; }
        if (w[0] === "haz") { const q = (w[1] || "").match(/^(\w+)(?:@([A-D]))?$/); if (!q) throw new Error(`bad haz "${c}": ${src}`);
          step.haz.push({kind:q[1], slot:q[2] || "", bread:w[2] === "bread"}); continue; }
        if (/^[A-D](,[A-D])*$/.test(w[0]) && w[1] === "chase") { if (!/^[A-D]$/.test(w[2] || "")) throw new Error(`bad chase "${c}": ${src}`); step.moves.push({slots:w[0].split(","), how:"chase", to:w[2], emote:""}); continue; }
        const ti = w.indexOf("to");
        if (/^[A-D](,[A-D])*$/.test(w[0]) && MOVE.has(w[1]) && ti > 1) { if (!w[ti + 1]) throw new Error(`bad move "${c}": ${src}`);
          step.moves.push({slots:w[0].split(","), how:w[1], item:ti === 3 ? w[2] : "", to:w[ti + 1], emote:(w.find(x => x[0] === "~") || "").slice(1)}); continue; }
        if (w[0] === "close") { out.close = true; continue; }
        if (w[0] === "fall") { out.fall = w[1]; continue; }
        if (!/^[A-D](,[A-D])*$/.test(w[0]) || !w[1]) throw new Error(`bad clause "${c}": ${src}`);
        const emote = (w.find(x => x[0] === "~") || "").slice(1), item = w[2] && w[2][0] !== "~" && w[2] !== "at" ? (w[2] === "-" ? "" : w[2]) : undefined;
        const ai = w.indexOf("at"), aim = ai > 1 && /^[A-D]$/.test(w[ai + 1] || "") ? w[ai + 1] : "";
        for (const sl of w[0].split(",")) step.roles[sl] = {pose:w[1], emote, item, at:aim};
      }
      out.steps.push(step);
    });
    return out;
  }
  function add(id, o){ BY[id] = BY[id] || []; for (const [k, v] of Object.entries(o)) { D.set(k, Object.assign(parse(v), {src:v})); BY[id].push(k); } }   // src: the raw direction, for debugging
  return {add, parse, get:k => (k && D.get(k)) || null, keys:id => BY[id] || [], all:() => D};
})();
