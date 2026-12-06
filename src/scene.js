// Arena scenes: painted in code in grayscale, then read back as ASCII on the fine grid.
// SCENE.view(id) -> {render(g, area, cam, t, L, figs) -> [{id, c, r}] head points in fine cells, zones, w, h}
//   area: {c, r, w, h} in fine cells. cam: {x, y, z} world centre + zoom (1 = full height).
//   L: lighting {amb 0..1, sky "day"|"night"|"dusk", lamp 0..1, rise 0..1, alert 0..1}
//   figs: [{id, x, y, pose, ph, dir, hair, tone 0..1, armed}]  (y = feet)
window.SCENE = (() => {
const H = 400, PS = 1.5;
const RAMP = " .:;+ox*%#@", LCOL = ["f0","f1","f2","f3","f4","f5","f6"], LV = [.045,.12,.22,.34,.5,.68,.86];
const BAYER = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v => v / 16 - .5);
const gy = v => { const c = Math.max(0, Math.min(255, Math.round(v * 255))); return `rgb(${c},${c},${c})`; };
// a stage hazard (hot stove, toaster, the cat): painted with its green channel knocked out, which ascii() reads as "draw this in C.hz"
const hz = v => { const c = Math.max(48, Math.min(255, Math.round(v * 255))); return `rgb(${c},0,${c})`; };
const hash = n => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };
const wave = (x, t) => Math.sin(x * .031 + t * .9) * .5 + Math.sin(x * .077 - t * 1.3 + 1.7) * .3 + Math.sin(x * .013 + t * .4) * .2;

/* ---------- people: proportioned silhouettes, not stick figures ---------- */
// A pose is a function of time: {lean, hipY, rise, rot, slide, shake, br, head:[dx,dy], legs:[[a,k],[a,k]], arms:[[a,k,len],[a,k,len]]}.
// Angles: 0 hangs straight down, + swings the way they face, PI points up. k bends the knee or elbow. Arm 2 is the front hand.
const S = Math.sin, AB = v => Math.abs(S(v)), cl01 = v => Math.max(0, Math.min(1, v)), fr = v => v - Math.floor(v);
const lerp1 = (a, b, u) => a + (b - a) * u, ss = v => v * v * (3 - 2 * v), STANCE = [[.45, .15], [-.35, 0]];
const POSE = {
  stand:   (t, p) => ({br:S(t * 2 + p) * .7}),
  walk:    (t, p) => { const a = S(p) * .5; return {lean:.06, legs:[[a, Math.max(0, a) * .6], [-a, Math.max(0, -a) * .6]], arms:[[-a, -.3], [a, -.3]]}; },
  sleepwalk:(t, p) => { const a = S(p) * .32; return {lean:-.03, head:[1, 2], legs:[[a, Math.max(0, a) * .35], [-a, Math.max(0, -a) * .35]], arms:[[1.45, -.05], [1.62, -.05]]}; },   // arms out in front, short shuffling steps
  jump:    () => ({hipY:-30, legs:[[.9, 1.9], [.5, 1.6]], arms:[[-2.2, .4], [2.0, -.4]]}),
  // looks around, now and then a hand over the eyes
  look:    (t, p) => { const w = S(t * .8 + p); return {br:S(t * 2 + p) * .7, lean:w * .04, head:[w * 1.6, 0], arms:[[-.4, .3], w > .35 ? [2.4, 1.4] : [.5, -.25]]}; },
  talk:    (t, p) => ({lean:.04, head:[0, S(t * 7 + p) * .7], arms:[[-.4, .2], [.95 + .45 * S(t * 5 + p), 1.0 + .45 * S(t * 3.3 + p)]]}),
  yell:    (t, p) => { const g = AB(t * 9 + p); return {lean:.14 + .07 * g, shake:.3, head:[1.6, -.5], legs:[[.38, .05], [-.32, 0]], arms:[[1.25 + .25 * g, .5], [1.6 + .35 * g, .15]]}; },
  laugh:   (t, p) => { const g = AB(t * 11 + p); return {lean:-.16, rise:g * 1.4, head:[-1.6, -1 - g], arms:[[.8, 1.9], [.6, 2.1]]}; },
  cry:     (t, p) => ({hipY:-26, lean:.42, shake:S(t * 3 + p) > 0 ? .3 : .1, head:[1, 3], legs:[[1.45, 1.45], [0, 1.5]], arms:[[2.3, 2.2], [2.0, 2.4]]}),
  sleep:   (t, p) => ({rot:-Math.PI / 2, slide:4, br:S(t * 1.6 + p) * 1.3, legs:[[.35, .7], [.15, .4]], arms:[[-.3, .4], [.25, .5]]}),
  sit:     (t, p) => ({hipY:-9, lean:-.05, br:S(t * 2 + p) * .6, head:[S(t * .7 + p) * 1.3, 0], legs:[[1.5, .1], [2.0, 1.45]], arms:[[-.5, 0], [1.0, .3]]}),
  think:   (t, p) => ({lean:S(t * .9 + p) * .04, head:[0, .6], arms:[[.9, 1.5], [.5, 2.9 + S(t * 4 + p) * .1]]}),
  eat:     (t, p) => { const g = (S(t * 3.5 + p) + 1) / 2; return {prop:"food", br:S(t * 2 + p) * .5, head:[0, .6 * g], arms:[[-.3, .3], [.5, 1.4 + 1.4 * g]]}; },
  phone:   (t, p) => { const j = S(t * 13 + p) * .08; return {prop:"phone", lean:.05, head:[1, 2.2], arms:[[.6, 2.0 + j], [.7, 1.9 - j]]}; },
  // tiptoe: low, slow, knees high, hands up for balance (app.js "sneak" move)
  sneak:   (t, p) => { const a = S(p) * .55; return {hipY:-12, lean:.32, head:[.6, 0], legs:[[a, .7 + Math.max(0, a) * 1.1], [-a, .7 + Math.max(0, -a) * 1.1]], arms:[[1.5, 1.7], [1.2, 2.0]]}; },
  crouch:  (t, p) => ({hipY:-22, lean:.55 + S(t * 1.3 + p) * .09, head:[1, 0], legs:[[1.1, 2.0], [.7, 1.9]], arms:[[1.2, 1.0], [.9, 1.3]]}),
  climb:   (t, p) => { const s = S(t * 4 + p); return {rise:9 + s * 5, lean:.05, legs:[[.7 + .5 * s, 1.5 + .4 * s], [.7 - .5 * s, 1.5 - .4 * s]], arms:[[2.9 + .25 * s, -.2], [2.9 - .25 * s, -.2]]}; },
  scared:  () => ({hipY:-37, lean:-.12, shake:.55, head:[-1, 1], legs:[[.3, .4], [-.2, .3]], arms:[[2.3, 2.3], [2.5, 2.2]]}),
  search:  (t, p) => { const g = S(t * 6 + p); return {hipY:-34, lean:.9, head:[2, 2], legs:[[.3, .4], [-.35, .2]], arms:[[1.0 + .35 * g, .3], [1.0 - .35 * g, .3]]}; },
  run:     (t, p) => { const u = t * 10 + p, a = S(u) * .75; return {lean:.28, rise:AB(u) * 3, legs:[[a, Math.max(0, a) * 1.3 + .2], [-a, Math.max(0, -a) * 1.3 + .2]], arms:[[-a * 1.1, 1.5], [a * 1.1, 1.5]]}; },
  // running somewhere: like run, but the stride follows the ground covered (p grows with distance), so feet don't skate
  dash:    (t, p) => { const a = S(p) * .8; return {lean:.3, rise:AB(p) * 3, legs:[[a, Math.max(0, a) * 1.4 + .2], [-a, Math.max(0, -a) * 1.4 + .2]], arms:[[-a * 1.1, 1.5], [a * 1.1, 1.5]]}; },
  leap:    (t, p) => { const u = fr(t * 1.1 + p / 6), air = u < .55 ? S(u / .55 * Math.PI) : 0;
    return {rise:air * 22, hipY:air ? -40 : -40 + 4 * S((u - .55) / .45 * Math.PI), legs:[[.2 + .8 * air, 1.7 * air], [-.2 + .7 * air, 1.5 * air]], arms:[[-.4 - 1.8 * air, .4], [.5 + 1.5 * air, -.4]]}; },
  wave:    (t, p) => ({br:S(t * 2 + p) * .6, head:[.5, 0], arms:[[-.4, .3], [2.6, -.55 + .5 * S(t * 9 + p)]]}),
  give:    () => ({prop:"box", lean:.1, arms:[[-.3, .3], [1.5, -.05]]}),
  // holding up something they've just got
  brandish:(t, p) => { const b = S(t * 3 + p); return {lean:-.06, rise:AB(t * 3 + p) * 1.2, head:[.6, -.6], aim:2.75 + .1 * b, arms:[[-.45, .5], [2.35 + .12 * b, -.35]]}; },
  // a drink: up to the mouth, a long sip, back down
  sip:     (t, p) => { const u = fr(t * .45 + p / 6), g = u < .3 ? ss(u / .3) : u < .65 ? 1 : 1 - ss((u - .65) / .35);
    return {prop:"drink", aim:Math.PI + 1.15 * g, head:[-.8 * g, -.8 * g], lean:-.05 * g, br:S(t * 2 + p) * .5, arms:[[-.3, .3], [lerp1(.4, 1.6, g), lerp1(1.2, 2.1, g)]]}; },
  // patching themselves up: on one knee, the kit on the floor, one hand wrapping the other arm
  heal:    (t, p) => { const w = t * 6 + p; return {prop:"", ground:"kit", hipY:-26, lean:.3, head:[1, 2], legs:[[1.45, 1.45], [0, 1.5]], arms:[[1.25, .35], [.9 + .3 * S(w), 1 + .45 * Math.cos(w)]]}; },
  take:    () => ({lean:.08, arms:[[1.4, .2], [1.5, .05]]}),
  hug:     (t, p) => ({lean:.18 + S(t * 2 + p) * .04, head:[2, 1], arms:[[1.45, .5], [1.3, .7]]}),
  kiss:    (t, p) => ({lean:.28, rise:1.5, head:[3, 0], legs:[[.2, 0], [-.3, .9 + .2 * S(t * 3 + p)]], arms:[[1.45, .5], [1.3, .7]]}),
  shy:     (t, p) => ({lean:S(t * 2.4 + p) * .06, head:[0, 2.4], legs:[[.1, 0], [-.25, .6 + .3 * S(t * 5 + p)]], arms:[[-.3, -.6], [-.25, -.7]]}),
  highfive:(t, p) => { const u = fr(t * 1.4 + p / 6); return {lean:.1, rise:u > .3 && u < .45 ? 3 : 0, arms:[[-.4, .3], [2.4 - (u < .3 ? .9 * (1 - u / .3) : 0), -.2]]}; },
  dance:   (t, p) => { const s = S(t * 6 + p); return {rise:AB(t * 6 + p) * 4, lean:s * .12, legs:[[.35 + .25 * s, s > 0 ? .3 : 0], [-.35 + .25 * s, s < 0 ? .3 : 0]], arms:[[-2.4 + .6 * s, .6], [2.4 + .6 * s, -.6]]}; },
  cheer:   (t, p) => { const s = S(t * 7 + p), g = Math.abs(s); return {rise:g * 7, legs:[[.14 + .4 * g, .8 * g], [-.14 + .3 * g, .6 * g]], arms:[[-2.7 + .25 * s, .2], [2.7 - .25 * s, -.2]]}; },
  // fights
  guard:   (t, p) => ({rise:AB(t * 7 + p) * 1.5, lean:.1, legs:STANCE, arms:[[1.3, 1.9], [1.0, 2.2]]}),
  punch:   (t, p) => { const u = fr(t * 2.2 + p / 6), e = u < .25 ? u / .25 : u < .5 ? 1 : 1 - (u - .5) / .5;
    return {lean:.15 + .12 * e, legs:STANCE, arms:[[1.1, 2.1], [1.55 - .2 * (1 - e), 2.2 * (1 - e)]]}; },
  // With a weapon. use: what the move needs if they hold nothing that fits (see GEAR kind); aim: which way it points, in arm angles.
  stab:    (t, p) => { const u = fr(t * 1.8 + p / 6), e = u < .35 ? u / .35 : 1 - (u - .35) / .65, a = 2.7 - 1.6 * e, k = .4 * (1 - e);
    return {use:"knife", aim:a + k - .25, lean:.05 + .25 * e, legs:STANCE, arms:[[1.0, 1.5], [a, k]]}; },
  // a blade raised behind the head, brought down hard
  slash:   (t, p) => { const u = fr(t * 1.4 + p / 6), a = u < .45 ? lerp1(1.2, 3.4, ss(u / .45)) : u < .57 ? lerp1(3.4, .55, (u - .45) / .12) : lerp1(.55, 1.2, ss((u - .57) / .43));
    return {use:"sword", aim:a + .35, lean:u < .45 ? -.1 * ss(u / .45) : u < .57 ? lerp1(-.1, .32, (u - .45) / .12) : .32 * (1 - ss((u - .57) / .43)), legs:STANCE, arms:[[.9, 1.6], [a, -.2]]}; },
  // a spear in both hands: pull back, lunge, hold, draw back in
  thrust:  (t, p) => { const u = fr(t * 1.5 + p / 6), e = u < .42 ? -.25 * ss(u / .42) : u < .54 ? -.25 + 1.25 * (u - .42) / .12 : u < .78 ? 1 : 1 - ss((u - .78) / .22);
    return {use:"spear", aim:1.5, lean:-.05 + .41 * e, legs:[[.5 + .3 * e, .15 * (1 - e)], [-.4 - .15 * e, 0]], arms:[[lerp1(-.9, .3, e), lerp1(2.3, 1.9, e)], [lerp1(-.2, 1.45, e), lerp1(1.7, .1, e)]]}; },
  // something heavy, two-handed, over the head and down (bonk), with a bounce
  swing:   (t, p) => { const u = fr(t * 1.1 + p / 6), v = (u - .6) / .4,
      a = u < .5 ? lerp1(1, 3.5, ss(u / .5)) : u < .6 ? lerp1(3.5, .85, (u - .5) / .1) : .85 + .3 * S(v * Math.PI) * (1 - v) + .15 * ss(cl01((u - .8) / .2));
    return {use:"club", aim:a + .3, lean:u < .5 ? -.12 * ss(u / .5) : u < .6 ? lerp1(-.12, .3, (u - .5) / .1) : .3 * (1 - ss(v)), legs:STANCE, arms:[[a - .3, .25], [a, -.1]]}; },
  // a bow: draw to the cheek, hold, loose; the arrow flies off flat (shot:"arrow", fly 0..1)
  shoot:   (t, p) => { const u = fr(t * .9 + p / 6), loose = u >= .68, d = ss(cl01((u - .08) / .4)), back = (u - .76) / .24;
    return {use:"bow", aim:Math.PI, drawn:u > .05 && !loose, shot:"arrow", fly:loose ? (u - .68) / .32 : -1, lean:-.04, legs:[[.42, .08], [-.32, 0]],
      arms:[u < .76 ? (loose ? [1.8, 2.9] : [lerp1(1.55, 1.9, d), lerp1(.05, 2.6, d)]) : [lerp1(1.8, 1.55, ss(back)), lerp1(2.9, .05, ss(back))], [1.57, 0]]}; },
  // wind up with the thing in hand, let go, and it flies off the way they face (fly: 0..1 along its arc)
  throw:   (t, p, f) => { const u = fr(t * 1.1 + p / 6), a = u < .55 ? lerp1(.5, -2.5, u / .55) : u < .7 ? lerp1(-2.5, -4.6, (u - .55) / .15) : -4.6 + (u - .7) / .3 * 1.3, it = f && GEAR[f.strike] && GEAR[f.strike].prop ? f.strike : "ball";
    return {prop:u < .62 ? it : "", shot:it, fly:u < .62 ? -1 : (u - .62) / .38, lean:u < .55 ? -.15 * u / .55 : .3 * (1 - (u - .55)), legs:STANCE, arms:[[1.2, .3], [a, -.2]]}; },
  shove:   (t, p) => { const u = fr(t * 2 + p / 6), e = u < .2 ? u / .2 : u < .45 ? 1 : 1 - (u - .45) / .55;
    return {lean:.1 + .3 * e, legs:[[.5, .2], [-.4, 0]], arms:[[1.45, .9 * (1 - e)], [1.6, .9 * (1 - e)]]}; },
  smother: (t, p, f) => f && f.low ? {hipY:-12, lean:.6, shake:.15, head:[2, 5], legs:[[.93, 2.5], [.8, 2.35]], arms:[[.25, .1], [.3, .05]]}   // kneeling over someone lying down, pressing down
    : {hipY:-34, lean:.55, shake:.2, legs:STANCE, arms:[[1.1, .3], [1.2, .2]]},
  // for hand-directed lines (stage.js): a thing held out in front as a shield, braced
  shield:  (t, p) => { const b = S(t * 3 + p) * .05; return {hipY:-34, lean:.12 + b, head:[1, 1.4], legs:[[.5, .55], [-.4, .3]], aim:Math.PI / 2, arms:[[1.1, 1.3], [1.5, .15]]}; },
  // both hands on something, leaning back and pulling (the other one does the same, facing them)
  tug:     (t, p) => { const g = S(t * 4.5 + p); return {lean:-.22 + .12 * g, shake:.15, legs:[[.55, .25], [-.45 + .1 * g, .1]], aim:Math.PI / 2, arms:[[1.45, .15], [1.55, .05]]}; },
  // something big held up overhead, wobbling under it
  lift:    (t, p) => { const g = S(t * 5 + p); return {lean:.04 * g, legs:[[.3, .2], [-.3, .2]], head:[0, 1], arms:[[2.75 + .08 * g, -.3], [2.9 + .08 * g, -.35]]}; },
  // walking with something held up overhead (app.js move "carry"): the stride follows the ground covered
  // piggyback (app.js: "A carry B to ..."): the carrier bent forward, hands back under the rider's knees; the rider sits up on their back
  piggy:   (t, p) => { const a = S(p) * .38; return {lean:.42, legs:[[a, .25 + Math.max(0, a) * .6], [-a, .25 + Math.max(0, -a) * .6]], head:[1.2, 0], arms:[[-.7, 1.1], [-.5, 1.2]]}; },
  rider:   (t, p) => ({hipY:-9, lean:.18, head:[.8, 0], legs:[[1.35, .9], [1.15, 1.1]], arms:[[1.5, .8], [1.3, 1.0]]}),
  carry:   (t, p) => { const a = S(p) * .4; return {lean:.04, legs:[[a, Math.max(0, a) * .6], [-a, Math.max(0, -a) * .6]], head:[0, 1], arms:[[2.75, -.3], [2.9, -.35]]}; },
  // lying flat and very still, eyes shut (no breathing)
  playdead:() => ({rot:-Math.PI / 2, slide:4, legs:[[.15, 0], [-.1, 0]], arms:[[.2, 0], [-.2, 0]]}),
  // tipping over backwards, arms flailing (someone behind them catches: catch)
  fallback:(t, p) => ({rot:-.85, slide:-3, hipY:-34, shake:.2, legs:[[.5, .4], [.1, .2]], head:[-1, 0], arms:[[2.6 + .3 * S(t * 9 + p), .4], [2.2 - .3 * S(t * 9 + p), .5]]}),
  // braced, arms out low in front, to take someone's weight
  catch:   () => ({hipY:-34, lean:.3, legs:[[.6, .7], [-.45, .3]], head:[1, 1], arms:[[1.35, .9], [1.45, .7]]}),
  // leaning into something heavy and pushing it along
  push:    (t, p) => { const g = S(t * 3 + p); return {lean:.6, hipY:-37, legs:[[.55 + .25 * g, .45], [-.5 + .25 * g, .25]], head:[2, 0], aim:Math.PI / 2, arms:[[1.65, .1], [1.55, .1]]}; },
  // sitting low in a tub (a set piece in front hides the legs), arms out on the rim
  soak:    (t, p) => ({hipY:-17, lean:-.3, br:S(t * 1.5 + p) * .4, head:[-1.2, -.6], legs:[[1.6, .3], [1.5, .4]], arms:[[-1.3, .5], [1.9, -.5]]}),
  // riding the thing in hand (it's drawn under their feet): knees bent, arms out
  ride:    (t, p) => { const g = S(t * 2.2 + p); return {under:1, hipY:-31, lean:.18 + .06 * g, rise:3 + AB(t * 4 + p) * 1.5, legs:[[.7, 1.0], [-.55, .7]], head:[1.4, 0], arms:[[-1.9 + .2 * g, .4], [1.9 - .2 * g, -.3]]}; },
  flinch:  (t, p) => ({lean:-.18, shake:.4, arms:[[2.6, .9], [2.2, 1.1]]}),
  // knocked flying (app.js sets f.spin as they go)
  row:(t, p) => ({...POSE.sit(t, p), lean:.18 + .15 * S(p), aim:.45 + .65 * S(p), arms:[[.85,.55],[1.35 + .32 * S(p),.2]]}),
  dragrun:(t, p) => ({...POSE.dash(t, p), prop:"", arms:[[-1.3,-.28,1.15],[.8,1.25]]}),
  dragged:(t, p) => ({lean:-.26, hipY:-33, prop:"", legs:[[-.52,.32],[-.15 + .22 * S(p),.65]], arms:[[-1,.6],[1.8,-.2,1.55]]}),
  snag:(t, p, f) => ({...POSE.catch(), incoming:Math.max(0, 1 - t / .5), prop:t >= .5 ? f.strike : ""}),
  pocket:(t) => ({...POSE.stand(t, 0), prop:"", incoming:Math.max(0, 1 - t / .5), pocket:1}),
  pushup: (t) => {
    const dip = (1 - Math.cos(t * Math.PI * 4)) / 2;
    return {prop:"", joints:{
      hip:[-8, -16 + 8 * dip], shoulder:[20 - 5 * dip, -28 + 19 * dip],
      head:[32 - 5 * dip, -30 + 19 * dip],
      legs:[[[ -24, -9 + 4 * dip], [-43, -3]], [[-22, -7 + 3 * dip], [-39, -3]]],
      arms:[[[3,-40 + 14 * dip],[-8,-23 + 8 * dip]], [[20 - 15 * dip,-15 + 4 * dip],[22,-3]]]
    }};
  },
  flipland:(t) => {
    const u = Math.min(1, 1.45 * t);
    return {rot:-2 * Math.PI * u, rise:Math.sin(Math.PI * u) * 72, hipY:-40, legs:[[.75,1.3],[.7,1.25]], arms:[[2.4,.65],[-2.4,.65]]};
  },
  sketch: (t) => ({hipY:-23, lean:.63, head:[3,4], legs:[[1.4,1.2],[0,1.5]], arms:[[1.15,.9],[.7 + .2 * S(t * 11),1.15]]}),
  // a backflip that comes round only halfway: up, upside down onto the head, then flat. Turns about the hip (dx/rise place it), not the feet,
  // so the body never sinks through the floor. app.js goDown keeps the last frame (fall kind "flip") instead of standing them up to fall.
  backflip:(t) => { const u = Math.min(1, 1.45 * t), k = Math.min(1, u / .5), w = cl01((u - .62) / .38), sq = cl01((u - .5) / .12);
    const th = u < .5 ? -Math.PI * Math.pow(k, .9) : -Math.PI - .45 * Math.PI * w * w;
    const hx = -30 * k + 22 * w, hy = u < .5 ? lerp1(-39, -38, k) - 72 * Math.sin(Math.PI * k) : lerp1(lerp1(-38, -31, sq), -8, w);
    const air = u < .5, slack = [[.35, .3], [-.1, .5]];
    return {rot:th, dx:hx - 39 * Math.sin(th), rise:-hy - 39 * Math.cos(th), hipY:-39, shake:u >= .5 && u < .62 ? 1.5 : 0,
      legs:air ? [[.8, 1.4], [.7, 1.3]] : w > 0 ? slack : [[.2, .4], [-.2, .5]], arms:air ? [[2.4, .7], [-2.4, .7]] : [[2.9, .3], [-2.6, .5]]}; },
  trip:(t) => { const u = Math.min(1, t * 2); return {rot:1.48*u, hipY:-36, legs:[[.45,1.45],[-.45,.9]], arms:[[1.55*u,.2],[1.8*u,.3]]}; },
  tumble:  (t, p, f) => ({rot:(f && f.spin) || 0, legs:[[.9, 1.1], [-.7, .8]], head:[0, 1], arms:[[2.7, .5], [-2.5, .6]]}),
  // out: knocked backwards (fall), folding to the knees and forward (collapse), or sinking to the knees and staying there (kneel).
  // f.fall = {t0, dur, kind} times it.
  down:    (t, p, f) => { const F = f.fall, u = F ? cl01((t - F.t0) / F.dur) : 1, slack = {legs:[[.35, .3], [-.1, .5]], arms:[[.9, .4], [-.5, .6]]};
    if (F && F.kind === "flip") return POSE.backflip(1);   // stays how the failed backflip left them
    if (F && F.kind === "kneel") { const k = u * (2 - u); return {hipY:lerp1(-40, -26, k), lean:.42 * k, head:[1, 3 * k], legs:[[1.45 * k, 1.45 * k], [0, 1.5 * k]], arms:[[.2, .1], [.1, .2]]}; }
    if (F && F.kind === "collapse") { const k = cl01(u * 2), v = cl01(u * 2 - 1);
      return {...slack, hipY:lerp1(-40, -26, k), legs:k < 1 ? [[1.45 * k, 1.45 * k], [0, 1.5 * k]] : slack.legs, rot:Math.PI / 2 * v * v, slide:-4 * v}; }
    return {...slack, rot:-Math.PI / 2 * u * u, slide:4 * u, rise:u >= 1 && F && t - F.t0 - F.dur < .25 ? S((t - F.t0 - F.dur) / .25 * Math.PI) * 3 : 0}; },
};
POSE.attack = POSE.punch;
const LEGS = [[.2, 0], [-.2, 0]], ARMS = [[-.5, .25], [.5, -.25]];
// strikes that play once in a scene (cycles a second): app.js times the hit from these (IMPACT)
const ONCE = {trip:2,backflip:1.45, flipland:1.45, pushup:1, snag:1, pocket:1, punch:2.2, stab:1.8, slash:1.4, thrust:1.5, swing:1.1, shoot:.9, throw:1.1, shove:2, highfive:1.4};
const ITEM = "#00ff00", DARK = "#3010c0", WRAP = "#ff2020";   // DARK/WRAP: injury marks on the figure layer (blue-led / red-led), painted by ascii() in the shiner and bandage colours   // marks what someone holds on the figure layer: ascii() draws it in the item colour

/* ---------- what people hold ---------- */
// Each look is drawn from the hand outward: pt(u, v) = u along it from the grip, v across it (v > 0 faces forward when it points up).
// Oversized and blunt on purpose: it has to survive being turned into text. Keys match ACT.USE (the move each weapon makes).
// kind: weapons of a kind stand in for each other in a move (a sword can stab). carry: its angle to the forearm when just held,
// "up" = stands upright beside them. prop: a thing, not a weapon: it's held upright, and a weapon moves to the other hand.
const gl = (x, w, ...p) => { x.lineWidth = w; x.beginPath(); x.moveTo(...p[0]); for (let i = 1; i < p.length; i++) x.lineTo(...p[i]); x.stroke(); };
const gp = (x, ...p) => { x.beginPath(); x.moveTo(...p[0]); for (let i = 1; i < p.length; i++) x.lineTo(...p[i]); x.closePath(); x.fill(); };
const ge = (x, c, ru, rv, rot) => { x.beginPath(); x.ellipse(c[0], c[1], ru, rv, rot, 0, Math.PI * 2); x.fill(); };
const gr = (x, pt, u0, v0, u1, v1) => gp(x, pt(u0, v0), pt(u1, v0), pt(u1, v1), pt(u0, v1));
const GEAR = {
  remote:{prop:1, draw:(x, pt) => { gr(x, pt, -3, -3, 13, 3); ge(x, pt(10, 0), 2, 2, 0); }},
  sock:{prop:1, draw:(x, pt) => gp(x, pt(0,-3), pt(10,-3), pt(10,6), pt(16,6), pt(16,11), pt(5,11), pt(5,3), pt(0,3))},
  knife:  {kind:"blade", carry:.9, draw:(x, pt) => { gl(x, 3.4, pt(-5, 0), pt(1, 0)); gl(x, 2.2, pt(1.5, -4), pt(1.5, 4)); gp(x, pt(2, -2.6), pt(14, -2.4), pt(21, 0), pt(2, 2.4)); }},
  sword:  {kind:"blade", carry:.5, draw:(x, pt) => { gl(x, 3.2, pt(-5, 0), pt(1, 0)); gl(x, 2.6, pt(1.5, -5.5), pt(1.5, 5.5)); gp(x, pt(2, -1.8), pt(28, -1.4), pt(33, 0), pt(28, 1.4), pt(2, 1.8)); }},
  axe:    {kind:"blade", carry:.4, draw:(x, pt) => { gl(x, 2.8, pt(-4, 0), pt(27, 0)); gp(x, pt(18, 0), pt(15, 10), pt(28, 11.5), pt(26, 0)); gp(x, pt(20, 0), pt(21, -3.5), pt(24, -3.5), pt(25, 0)); }},
  spear:  {kind:"pole", carry:"up", draw:(x, pt) => { gl(x, 2.4, pt(-20, 0), pt(32, 0)); gp(x, pt(30, -3.8), pt(44, 0), pt(30, 3.8)); }},
  // a bat with nails through it: a plain bat reads as a drumstick once it's text
  club:   {kind:"blunt", carry:.3, draw:(x, pt) => { gp(x, pt(-3, -1.7), pt(28, -4.2), pt(32, -2.5), pt(32, 2.5), pt(28, 4.2), pt(-3, 1.7)); ge(x, pt(-4, 0), 2.6, 2.6, 0);
    for (const u of [16, 22, 28]) { gl(x, 1.5, pt(u, -3), pt(u + 1, -7.5)); gl(x, 1.5, pt(u, 3), pt(u + 1, 7.5)); } }},
  pan:    {kind:"blunt", carry:.5, draw:(x, pt, r) => { gl(x, 2.8, pt(-2, 0), pt(11, 0)); ge(x, pt(19, 0), 8.5, 7.5, r); }},
  tray:   {kind:"blunt", carry:0, draw:(x, pt, r) => { const c = pt(12, 0); x.lineWidth = 3.4; x.beginPath(); x.ellipse(c[0], c[1], 11, 11, r, 0, Math.PI * 2); x.stroke(); }},
  paddle: {kind:"blunt", carry:"up", draw:(x, pt, r) => { gl(x, 2.4, pt(-12, 0), pt(24, 0)); ge(x, pt(31, 0), 9, 5, r); }},
  bag:    {kind:"blunt", carry:0, draw:(x, pt) => { gl(x, 1.6, pt(0, 0), pt(6, -5.5)); gl(x, 1.6, pt(0, 0), pt(6, 5.5)); gr(x, pt, 6, -7, 19, 7); }},
  // the string runs to the drawing hand while it's pulled back, with an arrow on it
  bow:    {kind:"bow", carry:"up", draw:(x, pt, r, q, back) => { const t1 = pt(23, -7), t2 = pt(-23, -7), nock = q.drawn ? back : pt(0, -7);
    x.lineWidth = 2.8; x.beginPath(); x.moveTo(...t1); x.quadraticCurveTo(...pt(0, 10), ...t2); x.stroke(); gl(x, 1.2, t1, nock, t2);
    if (q.drawn) { gl(x, 1.6, back, pt(0, 12)); gp(x, pt(-2.4, 11), pt(0, 16), pt(2.4, 11)); } }},
  phone:  {prop:1, draw:(x, pt) => gr(x, pt, -1, -2.8, 8, 2.8)},
  food:   {prop:1, draw:(x, pt) => { ge(x, pt(4, 0), 4.6, 4.6, 0); gl(x, 1.4, pt(8.4, 0), pt(10.5, .8)); ge(x, pt(10, -1.8), 1.6, 2.6, .6); }},   // an apple: stalk and leaf
  ball:   {prop:1, draw:(x, pt) => ge(x, pt(2, 1), 3.9, 3.9, 0)},
  box:    {prop:1, draw:(x, pt) => { gr(x, pt, -3, -1, 6, 9); ge(x, pt(7.6, 2.6), 2, 2, 0); ge(x, pt(7.6, 5.4), 2, 2, 0); }},   // a present, bow on top
  kit:    {prop:1, draw:(x, pt, r, q, back, body) => { gr(x, pt, -3, -2, 8, 11); x.fillStyle = body; gr(x, pt, 1.2, 1.5, 3.8, 7.5); gr(x, pt, -.5, 3.2, 5.5, 5.8); }},   // a cross in their own colour
  drink:  {prop:1, draw:(x, pt) => { gr(x, pt, -4, -2.7, 6, 2.7); gr(x, pt, 6, -1.3, 10, 1.3); }},
  pillow: {prop:1, draw:(x, pt, r) => ge(x, pt(1, 3), 5.5, 9.5, r)},
  // the things hand-directed lines name (stage.js). flat: held level (carried overhead, ridden); else upright like a prop.
  cube:   {prop:1, draw:(x, pt) => gr(x, pt, -1, -6.5, 12, 6.5)},                                   // a sugar cube
  rice:   {prop:1, draw:(x, pt, r) => ge(x, pt(7, 0), 8, 3.6, r)},                                  // a grain of rice, a sprinkle
  disc:   {prop:1, draw:(x, pt) => { gr(x, pt, -1, -10, 3.4, 10); for (const v of [-8, -3.4, 1.2, 5.8]) gr(x, pt, 3.4, v, 5.2, v + 2.2); }},   // a bottle cap side on, ridged
  orb:    {prop:1, draw:(x, pt) => ge(x, pt(7, 0), 7.5, 7.5, 0)},                                  // a grape, a pea, a blueberry, a rock
  plank:  {prop:1, flat:1, draw:(x, pt) => gr(x, pt, -30, -2.8, 30, 2.8)},                        // a cracker, a french fry: long enough for two
  board:  {prop:1, flat:1, draw:(x, pt) => gp(x, pt(-17, -1.5), pt(17, -1.5), pt(14, 2.5), pt(-14, 2.5))},   // a crumb sled, a cornflake, a magnet
  clip:   {prop:1, draw:(x, pt) => { x.lineWidth = 2.2; x.beginPath(); x.moveTo(...pt(0, -2.5)); x.lineTo(...pt(16, -2.5)); x.lineTo(...pt(16, 2.5)); x.lineTo(...pt(2, 2.5)); x.lineTo(...pt(2, -.5)); x.lineTo(...pt(13, -.5)); x.stroke(); }},
  cloth:  {prop:1, flat:1, draw:(x, pt) => gp(x, pt(-14, -2), pt(14, -3), pt(17, 5), pt(4, 8), pt(-15, 5))},   // a tarp, a hoodie, a napkin
  card:   {prop:1, draw:(x, pt) => gr(x, pt, 0, -4.5, 11, 4.5)},                                   // stickers, a receipt, a note
  bar:    {prop:1, draw:(x, pt) => gr(x, pt, -1, -2.4, 12, 2.4)},                                  // a granola bar, a sandwich
  bottle: {prop:1, draw:(x, pt) => { gr(x, pt, -2, -3, 10, 3); gr(x, pt, 10, -1.6, 13.5, 1.6); }},
  spoon:  {prop:1, draw:(x, pt, r) => { gl(x, 2.2, pt(-3, 0), pt(9, 0)); ge(x, pt(13.5, 0), 4.8, 3.2, r); }},
  candle: {kind:"pole", carry:"up", draw:(x, pt, r) => { gr(x, pt, -12, -2.6, 22, 2.6); ge(x, pt(27, 0), 4, 2.2, r); }},       // a birthday candle, lit
  cutter: {kind:"blade", carry:.5, draw:(x, pt) => { gl(x, 3, pt(-5, 0), pt(7, 0)); ge(x, pt(14, 0), 7.5, 7.5, 0); }},          // a pizza cutter
};
const STOW = new Set(["sleep", "down", "cry", "hug", "kiss", "climb", "heal", "backflip", "flipland"]);   // poses where nothing's in hand (both hands busy, or lying down)
// Draw look k with its grip at h, pointing at angle ang (arm angles: 0 down, PI/2 the way they face, PI up).
// Bigger than life (SIZE), so it survives the trip to text.
const SIZE = 1.35;
function hold(x, k, h, ang, q, back, body){
  const g = GEAR[k]; if (!g) return;
  const d = [S(ang), Math.cos(ang)], pt = (u, v) => [d[0] * u - d[1] * v, d[1] * u + d[0] * v];
  x.save(); x.translate(h[0], h[1]); x.scale(SIZE, SIZE);
  x.fillStyle = x.strokeStyle = ITEM; g.draw(x, pt, Math.atan2(d[1], d[0]), q, back && [(back[0] - h[0]) / SIZE, (back[1] - h[1]) / SIZE], body);
  x.restore();
}
// Something lying about (f.item, a GEAR key): Cornucopia loot, or what someone dropped when they fell (f.owner).
// Loot leans up on end so it reads as what it is (flat on the floor it's a red stripe); a drop lies flat beside the body.
function loot(x, f){
  const g = GEAR[f.item], d = f.dir || 1; if (!g) return;
  if (g.prop) hold(x, f.item, [f.x, f.y - 3], Math.PI, {}, null, "#000");
  else if (f.owner) hold(x, f.item, [f.x - 14 * d, f.y - 4], Math.PI / 2 * d + (f.tilt || 0), {}, null, "#000");
  else { const a = .45 + (f.tilt || 0), butt = {spear:20, paddle:12}[f.item] || 5;   // the grip sits high enough that the end behind it stays above the floor
    hold(x, f.item, [f.x, f.y - 2 - butt * SIZE * Math.cos(a)], Math.PI - a * d, {}, null, "#000"); }
}
/* ---------- accessories ---------- */
// One per tribute (cast.js CAST.ACC / accOf). Drawn in a shade off their body tone so they read inside the silhouette, and oversized.
// H = head centre, sh = shoulders, hip; facing +x. back: drawn behind the body.
const rr = (x, x0, y0, x1, y1) => x.fillRect(x0, y0, x1 - x0, y1 - y0);
const ACC = {
  // hats: big shapes that stick out of the head's outline, so each reads by its silhouette
  tophat:    {draw:(x, H) => { rr(x, H[0] - 11, H[1] - 7.5, H[0] + 11, H[1] - 4.5); rr(x, H[0] - 6.8, H[1] - 26, H[0] + 6.8, H[1] - 6); }},
  cap:       {draw:(x, H) => { ge(x, [H[0] - .4, H[1] - 4.2], 7.8, 5, 0); gp(x, [H[0] + 2, H[1] - 5.4], [H[0] + 11.5, H[1] - 4.4], [H[0] + 11, H[1] - 2.6], [H[0] + 2, H[1] - 2.8]); }},
  partyhat:  {draw:(x, H) => { gp(x, [H[0] - 7.5, H[1] - 4], [H[0] + 3, H[1] - 27], [H[0] + 7.5, H[1] - 4]); ge(x, [H[0] + 3.4, H[1] - 28.5], 3.8, 3.8, 0); }},
  propeller: {draw:(x, H, sh, hip, t) => { ge(x, [H[0], H[1] - 3.6], 7.8, 6.2, 0); gl(x, 1.8, [H[0], H[1] - 9], [H[0], H[1] - 16]);
    const c = Math.cos(t * 13); gp(x, [H[0], H[1] - 16], [H[0] + 13 * c, H[1] - 18.5], [H[0] + 13 * c, H[1] - 14.5]); gp(x, [H[0], H[1] - 16], [H[0] - 13 * c, H[1] - 18.5], [H[0] - 13 * c, H[1] - 14.5]); }},
  viking:    {draw:(x, H) => { ge(x, [H[0], H[1] - 3.4], 8, 6.4, 0); for (const s of [-1, 1]) gp(x, [H[0] + 5 * s, H[1] - 5], [H[0] + 14 * s, H[1] - 8], [H[0] + 15 * s, H[1] - 20], [H[0] + 10 * s, H[1] - 10], [H[0] + 4 * s, H[1] - 8.5]); }},
  crown:     {draw:(x, H) => gp(x, [H[0] - 7.5, H[1] - 3], [H[0] - 8, H[1] - 16], [H[0] - 3.5, H[1] - 9], [H[0], H[1] - 17.5], [H[0] + 3.5, H[1] - 9], [H[0] + 8, H[1] - 16], [H[0] + 7.5, H[1] - 3])},
  chef:      {draw:(x, H) => { rr(x, H[0] - 7, H[1] - 11, H[0] + 7, H[1] - 3.5); ge(x, [H[0] - 4.5, H[1] - 14], 6, 5.6, 0); ge(x, [H[0] + 4.5, H[1] - 14], 6, 5.6, 0); ge(x, [H[0], H[1] - 19], 6.6, 6, 0); }},
  headphones:{draw:(x, H) => { x.lineWidth = 3.2; x.beginPath(); x.ellipse(H[0] - .6, H[1] - 1, 9.4, 10.8, 0, Math.PI * 1.02, Math.PI * 1.98); x.stroke(); ge(x, [H[0] - 1.4, H[1] + 1], 5, 6.8, 0); }},
  antennae:  {draw:(x, H, sh, hip, t) => { const w = S(t * 6) * 2; x.lineWidth = 1.8; for (const s of [-1, 1]) { gl(x, 1.8, [H[0] + 2.5 * s, H[1] - 6], [H[0] + 7 * s + w, H[1] - 21]); ge(x, [H[0] + 7 * s + w, H[1] - 22], 3.6, 3.6, 0); } }},
  // faces: things that stick out in front of the face
  groucho:   {draw:(x, H) => { rr(x, H[0] - 1, H[1] - 8, H[0] + 16, H[1] - 5.8); ge(x, [H[0] + 5, H[1] - 2.6], 4.4, 4, 0); ge(x, [H[0] + 13.5, H[1] - 2.6], 4.4, 4, 0);
    ge(x, [H[0] + 14, H[1] + 2.4], 4, 3.6, 0); gp(x, [H[0] + 3, H[1] + 4.4], [H[0] + 19, H[1] + 3.6], [H[0] + 20, H[1] + 9], [H[0] + 11, H[1] + 7.4], [H[0] + 3, H[1] + 9]); }},
  mustache:  {draw:(x, H) => gp(x, [H[0] + 2, H[1] + 2.6], [H[0] + 13, H[1] + 2.4], [H[0] + 17, H[1] - 1.6], [H[0] + 16, H[1] + 5.6], [H[0] + 9, H[1] + 6], [H[0] + 2, H[1] + 6])},
  beard:     {draw:(x, H) => gp(x, [H[0] - 5, H[1] - 1], [H[0] + 8, H[1] + 1.5], [H[0] + 9.5, H[1] + 9], [H[0] + 3, H[1] + 19], [H[0] - 3, H[1] + 10])},
  shades:    {draw:(x, H) => { gp(x, [H[0] - 3, H[1] - 4.4], [H[0] + 12, H[1] - 4.4], [H[0] + 11.5, H[1] + 1.8], [H[0] + 1, H[1] + 1.8]); gl(x, 2.2, [H[0] - 2, H[1] - 3], [H[0] - 7, H[1] - 3.4]); }},
  clownnose: {draw:(x, H) => ge(x, [H[0] + 10.5, H[1] + .5], 4.8, 4.8, 0)},
  // body
  tie:       {draw:(x, H, sh, hip, t) => { const m = (k, dx) => [lerp1(sh[0], hip[0], k) + dx, lerp1(sh[1], hip[1], k)], sw = S(t * 3) * 1.2;
    gp(x, m(.02, -1), m(.02, 7), m(.12, 6), m(.12, 0)); gp(x, m(.1, 0), m(.1, 6.5), m(.75, 8 + sw), m(.85, 4 + sw), m(.72, 1 + sw)); }},
  bowtie:    {draw:(x, H, sh) => { gp(x, [sh[0] + 4, sh[1] - .5], [sh[0] + 13, sh[1] - 6], [sh[0] + 13, sh[1] + 5]); gp(x, [sh[0] + 4, sh[1] - .5], [sh[0] - 3, sh[1] - 5], [sh[0] - 3, sh[1] + 4]); ge(x, [sh[0] + 4.5, sh[1] - .5], 2.8, 2.8, 0); }},
  cape:      {back:1, draw:(x, H, sh, hip, t) => { const w = S(t * 3.4 + hip[1]) * 3; gp(x, [sh[0] - 5, sh[1] - 2], [sh[0] + 3, sh[1] - 2], [hip[0] - 7 + w, hip[1] + 18], [hip[0] - 24 + w * 1.8, hip[1] + 12]); }},
  backpack:  {back:1, draw:(x, H, sh, hip) => { const m = [(sh[0] * 2 + hip[0]) / 3, (sh[1] * 2 + hip[1]) / 3]; rr(x, m[0] - 18, m[1] - 11, m[0] - 3, m[1] + 11); rr(x, m[0] - 20, m[1] + 1, m[0] - 16, m[1] + 9); }},
  wings:     {back:1, draw:(x, H, sh, hip, t) => { const fl = S(t * 7) * 5; gp(x, [sh[0] - 3, sh[1] + 3], [sh[0] - 14, sh[1] - 15 + fl], [sh[0] - 27, sh[1] - 19 + fl], [sh[0] - 24, sh[1] - 4 + fl * .5], [sh[0] - 13, sh[1] + 13]); }},
  floatie:   {draw:(x, H, sh, hip) => { x.lineWidth = 6; x.beginPath(); x.ellipse(hip[0] + 1, hip[1] - 7, 15, 5.5, 0, 0, Math.PI * 2); x.stroke(); }},
};
// focused people (tone 1) get a lit accessory, so it reads as part of the highlight and not as a dark injury mark (Jaz)
const accTone = f => { const tn = f.tone == null ? 1 : f.tone, v = Math.round(255 * (tn >= .95 ? .64 : tn >= .8 ? .42 : .26)); return `rgb(${v},${v},${v})`; };
function person(x, f, t){
  const s = (f.h || 80) / 80, ph = f.ph || 0;
  // a strike in a scene plays once from when it started (f.pt0), then holds its last frame instead of looping
  const rate = f.once && f.pt0 != null && ONCE[f.pose], tt = rate ? Math.min(t - f.pt0, .985 / rate) : t;
  const q = {lean:0, hipY:-40, rise:0, rot:0, slide:0, shake:0, br:0, head:[0, 0], legs:LEGS, arms:ARMS, ...(POSE[f.pose] || POSE.stand)(tt, rate ? 0 : ph, f)};
  if ((f.injury === "leg" || f.hurt >= 2) && (f.pose === "walk" || f.pose === "dash" || f.pose === "stand")) { q.lean += f.hurt >= 3 ? .24 : .14; q.legs = [q.legs[0], [q.legs[1][0] * .35, q.legs[1][1] * .5]]; }   // badly hurt: hunched, dragging a leg
  x.save(); x.translate(f.x + (q.shake ? S(t * 47 + ph) * q.shake : 0), f.y - q.rise); x.scale((f.dir || 1) * s, s); if (q.dx) x.translate(q.dx, 0);
  if (q.rot) { x.rotate(q.rot); x.translate(q.slide, 0); }
  x.lineCap = "round"; x.lineJoin = "round"; x.strokeStyle = x.fillStyle;
  const j = q.joints, hip = j?.hip || [0, q.hipY], sh = j?.shoulder || [S(q.lean) * 24, q.hipY - 23 + q.br];
  const head = j?.head || [sh[0] + S(q.lean) * 8 + q.head[0], sh[1] - 12.5 + q.head[1]];
  // the top of the head in world coordinates, so name tags ride on the head whatever the pose (sitting, mid-leap, lying down)
  const rs = S(q.rot), rc = Math.cos(q.rot), hb = [head[0] + q.slide, head[1] - 7];
  f.hx = f.x + (f.dir || 1) * s * ((q.dx || 0) + hb[0] * rc - hb[1] * rs); f.hy = f.y - q.rise + s * (hb[0] * rs + hb[1] * rc);
  const leg = ([a, k], i) => {
    const kn = [hip[0] + S(a) * 20, hip[1] + Math.cos(a) * 20], ft = [kn[0] + S(a - k) * 20, kn[1] + Math.cos(a - k) * 20];
    x.beginPath(); x.moveTo(...hip); x.lineTo(...(j?.legs[i][0] || kn)); x.lineTo(...(j?.legs[i][1] || ft)); x.stroke();
  };
  const arm = ([a, k, len = 1], i) => {
    const el = [sh[0] + S(a) * 12 * len, sh[1] + Math.cos(a) * 12 * len], hd = [el[0] + S(a + k) * 12 * len, el[1] + Math.cos(a + k) * 12 * len];
    x.beginPath(); x.moveTo(...sh); x.lineTo(...(j?.arms[i][0] || el)); x.lineTo(...(j?.arms[i][1] || hd)); x.stroke();
    return j?.arms[i][1] || hd;
  };
  const acc = ACC[f.acc], body0 = x.fillStyle;
  if (f.pack && f.acc !== "backpack") { x.fillStyle = x.strokeStyle = accTone(f); ACC.backpack.draw(x,head,sh,hip,t); x.fillStyle = x.strokeStyle = body0; }
  if (acc && acc.back) { x.fillStyle = x.strokeStyle = accTone(f); acc.draw(x, head, sh, hip, t + ph); x.fillStyle = x.strokeStyle = body0; }
  x.lineWidth = 7.5; q.legs.forEach(leg);
  x.lineWidth = 13; x.beginPath(); x.moveTo(hip[0], hip[1] - 3); x.lineTo(sh[0], sh[1] + 2); x.stroke();
  // shoulders wider than the head: at small sizes a figure standing still otherwise reads as a post
  x.lineWidth = 8; x.beginPath(); x.moveTo(sh[0] - 5.5, sh[1] + 3); x.lineTo(sh[0] + 5.5, sh[1] + 3); x.stroke();
  x.lineWidth = 5; const back = arm(q.arms[0], 0), hand = arm(q.arms[1], 1);
  // In the front hand: the pose's own thing (phone, food), else the thing of the moment (f.strike), else their weapon (f.gear),
  // or for a weapon move, their weapon if it's the right kind, else what the move needs (q.use).
  const body = x.fillStyle, wpn = f.armed && !j && !STOW.has(f.pose) ? f.gear || "knife" : "", fits = GEAR[wpn] && GEAR[q.use] && GEAR[wpn].kind === GEAR[q.use].kind;
  const held = q.prop !== undefined ? q.prop : STOW.has(f.pose) && !(f.pose === "climb" && GEAR[f.strike] && GEAR[f.strike].prop) ? "" :   // a small thing goes up the climb with them
    f.strike || (q.use ? (fits ? wpn : q.use) : wpn);
  const aimOf = (k, a) => { const g = GEAR[k]; return !g ? Math.PI : g.flat ? Math.PI / 2 : g.prop ? Math.PI : g.carry === "up" ? Math.PI - .12 : a[0] + a[1] + g.carry; };
  if (held && q.under) hold(x, held, [-6, 1], Math.PI / 2, q, back, body);   // ridden: under their feet
  else if (held) hold(x, held, hand, q.aim ?? aimOf(held, q.arms[1]), q, back, body);
  if (wpn && held !== wpn && (!GEAR[held] || GEAR[held].prop)) hold(x, wpn, back, aimOf(wpn, q.arms[0]), q, back, body);   // a prop in the front hand: the weapon's in the other
  if (q.incoming > 0) {
    const target = q.pocket ? [hip[0] - 4, hip[1] + 4] : hand;
    const u = q.incoming;
    hold(x, f.strike || "food", [target[0] - (q.pocket ? 19 * u : 0), target[1] - 90 * u], Math.PI, q, back, body);
  }
  if (q.ground) hold(x, q.ground, [10, -3], Math.PI, q, back, body);
  if (q.fly >= 0) { const v = q.fly;
    if (q.shot === "arrow") { const ax = hand[0] + 14 + v * (f.reach || 130), ay = hand[1] + v * v * 8; x.fillStyle = x.strokeStyle = ITEM; gl(x, 1.8, [ax - 15, ay], [ax, ay]); gp(x, [ax + 5, ay], [ax - 1, ay - 2.6], [ax - 1, ay + 2.6]); }
    else hold(x, q.shot || "ball", [sh[0] + 12 + v * (f.reach || 95), sh[1] - 14 - S(v * Math.PI) * 26 + v * v * (40 + (f.drop || 0))]   /* thrown down from up high: it falls the whole way to them */, Math.PI, q, back, body); }
  x.fillStyle = x.strokeStyle = body;
  // head + hair
  x.beginPath(); x.arc(head[0], head[1], 6.6, 0, Math.PI * 2); x.fill();
  if (f.hair === "long") { x.beginPath(); x.ellipse(head[0] - 4.6, head[1] + 5, 5.8, 12.5, .2, 0, Math.PI * 2); x.fill(); x.beginPath(); x.ellipse(head[0] - .6, head[1] - 4, 7.4, 4.4, 0, 0, Math.PI * 2); x.fill(); }
  else { x.beginPath(); x.ellipse(head[0] - .8, head[1] - 3.6, 7, 4, 0, 0, Math.PI * 2); x.fill(); }
  if (acc && !acc.back) { x.fillStyle = x.strokeStyle = accTone(f); acc.draw(x, head, sh, hip, t + ph); }
  // what's happened to them (app.js: f.hurt 1-3 from their HP, f.band after a first-aid kit, f.coat = frosting or flour)
  if (f.coat) { x.fillStyle = x.strokeStyle = body; for (const [dx, dy, r] of [[-4, -7, 4.6], [3, -8, 4], [-7, 0, 3.4], [sh[0] - head[0] - 7, sh[1] - head[1] + 1, 4], [sh[0] - head[0] + 7, sh[1] - head[1] + 2, 3.6]]) ge(x, [head[0] + dx, head[1] + dy], r, r, 0);
    gl(x, 3, [sh[0] + 6, sh[1] + 2], [sh[0] + 7, sh[1] + 12]); }
  if (f.injury || f.hurt || f.band) {   // a shiner, dark scuffs that add up as HP drops, a white wrap after a kit
    const [a, , l = 1] = q.arms[1], el = j?.arms[1][0] || [sh[0] + S(a) * 12 * l, sh[1] + Math.cos(a) * 12 * l];
    const kn = i => j?.legs[i][0] || [hip[0] + S(q.legs[i][0]) * 20, hip[1] + Math.cos(q.legs[i][0]) * 20], dark = (c, r) => ge(x, c, r, r * .9, 0);
    x.fillStyle = DARK;
    if (f.injury === "eye") dark([head[0] + 3.3, head[1] - .3], 2.6);
    if (f.hurt >= 1) dark(el, 2.3);
    if (f.hurt >= 2) dark(kn(0), 2.6);
    if (f.hurt >= 3) dark([sh[0] + 2, sh[1] + 9], 2.8);
    if (f.injury === "leg") dark(kn(1), 2.6);   // the twisted knee (the dragged leg)
    if (f.band) { x.strokeStyle = WRAP; gl(x, 6.5, [el[0] + (hand[0] - el[0]) * .2, el[1] + (hand[1] - el[1]) * .2], [el[0] + (hand[0] - el[0]) * .75, el[1] + (hand[1] - el[1]) * .75]); }
  }
  x.restore();
}

/* ---------- set pieces ---------- */
// Things a hand-directed line puts in the scene (stage.js "set"), drawn in the figure's tone at f.x, f.y (the ground), facing f.dir.
const tub = (x, X, Y, w, h) => { x.beginPath(); x.ellipse(X, Y - h, w, h, 0, 0, Math.PI); x.fill(); };   // a bowl's lower half
const SETS = {
  heavybag:(x, X, Y, d, t, w, f) => {
    const lifting = f.liftAt == null ? 0 : cl01((t - f.liftAt) / .65);
    const drop = f.dropAt == null ? 0 : cl01((t - f.dropAt) / .32);
    const base = Y - 77 * lifting * (1 - drop * drop), px = X - d * 17 * drop;
    rr(x, px - 23, base - 28, px + 23, base);
    const tone = x.fillStyle;
    x.strokeStyle = "rgb(35,35,35)";
    gl(x, 3, [px - 16, base - 20], [px + 16, base - 20]);
    x.strokeStyle = tone;
    gl(x, 3, [px - 7, base - 28], [px - 5, base - 35], [px + 5, base - 35], [px + 7, base - 28]);
  },
  birds:   (x, X, Y, d, t) => {
    for (let i = 0; i < 3; i++) {
      const bx = X + (i - 1) * 35 + Math.sin(t * 1.8 + i) * 10, by = Y - 113 - i * 12;
      const wing = 5 + Math.sin(t * 11 + i) * 5;
      gl(x, 3, [bx - 10, by - wing], [bx, by], [bx + 10, by - wing]);
    }
  },
  cap:     (x, X, Y) => { rr(x, X - 24, Y - 10, X + 24, Y); for (let i = -22; i < 22; i += 6) rr(x, X + i, Y - 13, X + i + 3, Y - 10); },   // a bottle cap, ridged
  thimble: (x, X, Y) => gp(x, [X - 21, Y], [X - 17, Y - 34], [X + 17, Y - 34], [X + 21, Y]),
  eggshell:(x, X, Y) => { tub(x, X, Y, 24, 18); gp(x, [X - 24, Y - 18], [X - 14, Y - 26], [X - 6, Y - 18], [X + 4, Y - 27], [X + 12, Y - 18], [X + 24, Y - 18]); },
  spoon:   (x, X, Y, d) => { tub(x, X, Y, 26, 12); gl(x, 4, [X - 24 * d, Y - 10], [X - 70 * d, Y - 22]); },
  teabag:  (x, X, Y) => { rr(x, X - 17, Y - 34, X + 17, Y); gl(x, 1.4, [X, Y - 34], [X + 6, Y - 70]); rr(x, X + 2, Y - 80, X + 12, Y - 68); },
  saltcover:(x) => {
    // Reveal the painted shaker in front of the crouching group.
    x.save(); x.globalCompositeOperation = "destination-out";
    x.beginPath(); x.roundRect(4690,160,90,178,12); x.fill();   // down past their feet: they're behind its base too
    x.beginPath(); x.roundRect(4686,140,98,30,10); x.fill(); x.restore();
  },
  shaker:  (x, X, Y) => { rr(x, X - 16, Y - 74, X + 16, Y); ge(x, [X, Y - 74], 16, 8, 0); },
  cup:     (x, X, Y, d) => { gp(x, [X - 30, Y], [X - 22, Y - 42], [X + 22, Y - 42], [X + 30, Y]); gl(x, 5, [X + 26 * d, Y - 30], [X + 46 * d, Y - 26]); },   // upside down, over them
  raft:(x, X, Y) => {
    rr(x, X - 66, Y - 4, X + 66, Y + 9);
    const tone = x.fillStyle; x.fillStyle = "rgb(40,40,40)";
    for (let i = -55; i <= 55; i += 11) ge(x, [X + i, Y + 3], 2.5, 1.7, 0);
    x.fillStyle = tone;
  },
  capraft:(x, X, Y) => {
    rr(x, X - 51, Y - 4, X + 51, Y + 8);
    for (let i = -45; i <= 45; i += 9) rr(x, X + i, Y - 8, X + i + 3, Y - 4);
  },
  sponge:  (x, X, Y) => rr(x, X - 44, Y - 9, X + 44, Y + 3),
  blanket: (x, X, Y) => gp(x, [X - 34, Y], [X - 30, Y - 13], [X + 26, Y - 15], [X + 34, Y]),   // a paper towel, a napkin, over someone asleep
  tent:    (x, X, Y) => gp(x, [X - 38, Y], [X, Y - 48], [X + 38, Y]),
  box:     (x, X, Y) => rr(x, X - 34, Y - 16, X + 34, Y),   // a matchbox, a slipper, a crate seen low
  shell:   (x, X, Y) => tub(x, X, Y, 36, 17),               // a pasta shell, a muffin-tin cup, a teacup
  mitt:    (x, X, Y) => { gp(x, [X - 40, Y], [X - 40, Y - 20], [X + 10, Y - 22], [X + 34, Y - 12], [X + 36, Y]); gp(x, [X + 6, Y - 20], [X + 14, Y - 34], [X + 22, Y - 20]); },
  candle:  (x, X, Y, d, t) => { rr(x, X - 5, Y - 66, X + 5, Y); const c = x.fillStyle; x.fillStyle = "#fff"; ge(x, [X + S(t * 9) * 1.2, Y - 75], 4.5, 8, 0); x.fillStyle = c; },
  fire:    (x, X, Y, d, t) => { gl(x, 5, [X - 18, Y - 2], [X + 18, Y - 8]); gl(x, 5, [X - 18, Y - 8], [X + 18, Y - 2]); const c = x.fillStyle; x.fillStyle = "#fff";
    gp(x, [X - 10, Y - 8], [X + S(t * 7) * 3, Y - 34 - AB(t * 5) * 6], [X + 10, Y - 8]);
    for (let i = 0; i < 4; i++) { const u = (t * .45 + i / 4) % 1; x.fillStyle = gy(.55 - u * .35); x.beginPath(); x.arc(X + S(t + i * 2) * 8 + u * 14, Y - 44 - u * 110, 7 + u * 13, 0, 7); x.fill(); }   // smoke rising off it
    x.fillStyle = c; },
  coaster: (x, X, Y) => rr(x, X - 50, Y - 4, X + 50, Y + 2),
  jar:     (x, X, Y) => { rr(x, X - 24, Y - 60, X + 24, Y); rr(x, X - 28, Y - 68, X + 28, Y - 60); },
  trap:    (x, X, Y, d, t, w, f) => {
    rr(x, X - 40, Y - 4, X + 40, Y + 2);
    const a = f.snap == null ? 0 : Math.PI * Math.min(1, (t - f.snap) / .18);
    const tx = X - 30 * Math.cos(a), ty = Y - 5 - 30 * Math.sin(a);
    gl(x, 4, [X, Y - 5], [tx, ty], [tx + 18, ty], [X + 18, Y - 5]);
  },
  crate:   (x, X, Y) => rr(x, X - 24, Y - 40, X + 24, Y),
  drop:    (x, X, Y) => { x.beginPath(); x.ellipse(X, Y, 22, 18, 0, Math.PI, 0); x.fill(); },   // a drop of honey or water
  puddle:  (x, X, Y) => { x.beginPath(); x.ellipse(X, Y, 60, 4, 0, 0, Math.PI * 2); x.fill(); },
  packet:  (x, X, Y) => rr(x, X - 26, Y - 18, X + 26, Y),
  card:    (x, X, Y) => gp(x, [X - 40, Y - 70], [X + 40, Y - 76], [X + 42, Y - 20], [X - 38, Y - 16]),   // a big card on the wall: a recipe, a nutrition label
};
// a grape, a pea, a blueberry, a meatball on the ground, rolling (f.spin: app.js turns it as it's pushed)
SETS.grape = (x, X, Y, d, t, w, f) => { ge(x, [X, Y - 22], 22, 22, 0); const a = (f && f.spin) || 0, c = x.fillStyle; x.fillStyle = x.strokeStyle = "rgb(40,40,40)";
  gl(x, 3, [X + Math.cos(a) * 16, Y - 22 + S(a) * 16], [X - Math.cos(a) * 16, Y - 22 - S(a) * 16]); x.fillStyle = x.strokeStyle = c; };
// a lid dropped on whatever someone went into (app.js: f.w = the opening's half width)
SETS.lid = (x, X, Y, d, t, w = 30) => { x.beginPath(); x.ellipse(X, Y, w + 4, Math.max(7, w * .2), 0, Math.PI, 0); x.fill(); rr(x, X - 7, Y - Math.max(7, w * .2) - 9, X + 7, Y - Math.max(7, w * .2) + 1); };
// how tall each set piece stands, for going into it (app.js "into ... set")
const SETTOP = {cap:12, thimble:34, eggshell:22, spoon:14, teabag:34, shaker:74, cup:42, sponge:10, blanket:14, tent:46, box:16, shell:17, mitt:22, jar:66, crate:40, drop:18, packet:18, coaster:4, puddle:0, trap:4};
function setPiece(x, f, t){ const d = SETS[f.piece]; if (d) d(x, f.x, f.y, f.dir || 1, t, f.w, f); }

// A sponsor's parachute: canopy, lines, crate. f.y = bottom of the crate.
function chute(x, f){
  x.save(); x.translate(f.x, f.y);
  x.beginPath(); x.ellipse(0, -66, 30, 20, 0, Math.PI, 0); x.lineTo(30, -64); x.quadraticCurveTo(0, -56, -30, -64); x.fill();
  x.strokeStyle = x.fillStyle; x.lineWidth = 1.6; x.beginPath();
  for (const k of [-28, -10, 10, 28]) { x.moveTo(k, -62); x.lineTo(k * .2, -14); } x.stroke();
  x.fillRect(-8, -14, 16, 14);
  x.restore();
}

/* ---------- arenas ---------- */
const A = {};
const box = (x, l, x0, y0, x1, y1) => { x.fillStyle = gy(l); x.fillRect(x0, y0, x1 - x0, y1 - y0); };
const vgrad = (x, x0, y0, x1, y1, a, b) => { const g = x.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, gy(a)); g.addColorStop(1, gy(b)); x.fillStyle = g; x.fillRect(x0, y0, x1 - x0, y1 - y0); };
function windowPane(x, X, Y, w, h, L){
  const day = L.sky === "day", dusk = L.sky === "dusk";
  box(x, .05, X - 8, Y - 8, X + w + 8, Y + h + 8);            // frame
  vgrad(x, X, Y, X + w, Y + h, day ? .66 : dusk ? .5 : .07, day ? .52 : dusk ? .3 : .13);
  if (!day) { x.fillStyle = gy(dusk ? .9 : .95); x.beginPath(); x.arc(X + w * .68, Y + h * .3, dusk ? 14 : 9, 0, 7); x.fill();
    if (!dusk) for (let i = 0; i < 9; i++) box(x, .7, X + hash(i + X) * w, Y + hash(i * 3 + Y) * h * .8, X + hash(i + X) * w + 2, Y + hash(i * 3 + Y) * h * .8 + 2); }
  box(x, .05, X + w / 2 - 3, Y, X + w / 2 + 3, Y + h); box(x, .05, X, Y + h / 2 - 3, X + w, Y + h / 2 + 3); // mullions
}
// Shaded furniture block: dark body, light top edge, lava-lit bottom edge.
function slab(x, x0, y0, x1, y1, a, top = .2){
  vgrad(x, x0, y0, x1, y1, (.24 + top) * a + .04, .1 * a + .1);
  box(x, (.42 + top) * a + .08, x0, y0, x1, y0 + 3);
}
A.lava = {
  w:6220, floor:340, name:"LIVING ROOM", hop:true,
  lavaLevel:L => 340 - ((L.rise || 0) + (L.ev === 0 ? Math.min(.3, (L.et || 0) * .05) : 0)) * 230,
  zones:[
    {id:"armchair", name:"ARMCHAIR", x0:90, x1:300, y:300},
    {id:"couch", name:"COUCH", x0:410, x1:830, y:300},
    {id:"corn", name:"COFFEE TABLE", x0:950, x1:1250, y:306},
    {id:"ottoman", name:"OTTOMAN", x0:1350, x1:1470, y:312},
    {id:"recliner", name:"RECLINER", x0:1570, x1:1780, y:294},
    {id:"shelf", name:"BOOKSHELF", x0:1890, x1:2050, y:108},
    {id:"sill", name:"WINDOWSILL", x0:2160, x1:2340, y:214},
    {id:"cabinet", name:"RECORD CABINET", x0:2450, x1:2750, y:246},
    {id:"bench", name:"PIANO BENCH", x0:2850, x1:3060, y:292},
    {id:"piano", name:"UPRIGHT PIANO", x0:3120, x1:3400, y:172},
    {id:"boxes", name:"MOVING BOXES", x0:3600, x1:3880, y:250},
    {id:"island", name:"KITCHEN ISLAND", x0:3990, x1:4410, y:256},
    {id:"fridge", name:"FRIDGE", x0:4520, x1:4760, y:96},
    {id:"counter", name:"COUNTER", x0:4860, x1:5320, y:226},
    {id:"tank", name:"FISH TANK", x0:5420, x1:5740, y:210},
    {id:"chest", name:"TOY CHEST", x0:5840, x1:6080, y:280}
  ],
  paint(x, L){
    const a = L.amb, W = this.w, day = L.sky === "day";
    vgrad(x, 0, 0, W, 340, .05 + .05 * a, .1 + .08 * a);       // back wall, darker high up
    for (let wx = 0; wx < W; wx += 44) for (let wy = 46; wy < 316; wy += 54) {   // faint wallpaper diamonds
      x.fillStyle = gy(.1 + .06 * a); x.beginPath(); x.moveTo(wx + 22, wy); x.lineTo(wx + 32, wy + 14); x.lineTo(wx + 22, wy + 28); x.lineTo(wx + 12, wy + 14); x.fill(); }
    box(x, .025, 0, 0, W, 26);                                // ceiling
    box(x, .16 + .1 * a, 0, 26, W, 31);                       // crown moulding
    box(x, .07, 0, 316, W, 340);                              // skirting
    // windows: bright panes in dark frames, wide curtain folds
    windowPane(x, 534, 96, 170, 118, L);
    windowPane(x, 2186, 92, 128, 104, L);
    box(x, .3 + .12 * a, 2148, 206, 2352, 216);               // sill ledge (people stand here)
    for (const [cx, cw] of [[494, 36], [710, 36], [2146, 32], [2320, 30]]) for (let i = 0; i < cw; i += 12) box(x, (.12 + (i / 12 % 2) * .06) * (.6 + .4 * a), cx + i, 80, cx + i + 12, 296);
    box(x, .05, 484, 72, 758, 80); box(x, .05, 2138, 72, 2356, 80);
    // picture frames
    for (const [fx, fy, fw, fh] of [[140, 112, 108, 80], [1290, 104, 120, 84], [2560, 120, 96, 70]]) { box(x, .03, fx, fy, fx + fw, fy + fh); vgrad(x, fx + 7, fy + 7, fx + fw - 7, fy + fh - 7, .22 + .14 * a, .1 + .08 * a); box(x, .05, fx + 7, fy + fh * .6, fx + fw - 7, fy + fh - 7); }
    // armchair: back, arms, wide seat
    piece(x, 78, 244, 312, 340, 18, .3); piece(x, 70, 282, 110, 340, 10, .36); piece(x, 280, 282, 320, 340, 10, .36); piece(x, 108, 300, 282, 324, 6, .44);
    // couch: back, arms, four cushions with seams
    piece(x, 390, 252, 850, 340, 20, .3);
    piece(x, 378, 278, 420, 340, 12, .37); piece(x, 820, 278, 862, 340, 12, .37);
    for (let i = 0; i < 4; i++) piece(x, 422 + i * 99, 300, 420 + (i + 1) * 99, 326, 7, .46);
    // end table + lamp
    piece(x, 870, 296, 930, 340, 4, .26);
    box(x, .14, 896, 256, 904, 296);
    x.fillStyle = gy(.3 + .62 * L.lamp); x.beginPath(); x.moveTo(872, 258); x.lineTo(928, 258); x.lineTo(914, 220); x.lineTo(886, 220); x.fill();
    // coffee table (the Cornucopia): slab, legs, the pile of pillows and snacks
    box(x, .12, 958, 316, 968, 340); box(x, .12, 1232, 316, 1242, 340); box(x, .12, 1095, 316, 1105, 340);
    piece(x, 940, 304, 1260, 318, 3, .55);
    const pile = [[1052, 34, 26, .62], [1086, 30, 34, .5], [1116, 36, 24, .7], [1146, 26, 30, .44], [1074, 22, 18, .78], [1108, 20, 22, .58]];
    for (const [px, pw, ph, l] of pile) { x.fillStyle = gy(l); x.beginPath(); x.ellipse(px, 304 - ph / 2, pw / 2, ph / 2, 0, 0, 7); x.fill(); }
    // ottoman, recliner (back tipped, footrest out)
    piece(x, 1344, 310, 1476, 340, 10, .42);
    piece(x, 1562, 292, 1788, 340, 12, .38);
    x.fillStyle = gy(.3); x.beginPath(); x.moveTo(1760, 296); x.lineTo(1792, 296); x.lineTo(1818, 218); x.lineTo(1784, 212); x.fill();
    // wall TV
    box(x, .02, 1600, 120, 1740, 204);
    // bookshelf: frame, shelves, fewer and wider books
    piece(x, 1878, 104, 2062, 340, 2, .34);
    for (let k = 0; k < 5; k++) { const sy = 116 + k * 44; box(x, .04, 1890, sy, 2050, sy + 36);
      let bx = 1892; for (let i = 0; bx < 2044; i++) { const bw = 9 + Math.floor(hash(k * 31 + i) * 9), bh = 22 + hash(k * 17 + i) * 12; if (hash(k * 5 + i * 11) > .2) box(x, .18 + hash(k * 7 + i * 3) * .34, bx, sy + 36 - bh, Math.min(2048, bx + bw - 2), sy + 36); bx += bw; } }
    box(x, .5, 1930, 86, 1946, 104);                          // vase on top
    piece(x, 2438, 246, 2762, 328, 4, .42);
    for (let i = 0; i < 19; i++) box(x, .12 + hash(i) * .25, 2452 + i * 16, 260, 2462 + i * 16, 312);
    piece(x, 2840, 292, 3070, 307, 5, .49);
    box(x, .24, 2852, 307, 2863, 340); box(x, .24, 3047, 307, 3058, 340);
    piece(x, 3107, 172, 3413, 330, 7, .32);
    piece(x, 3100, 251, 3420, 275, 4, .45);
    for (let i = 0; i < 30; i++) box(x, i % 5 < 2 ? .28 : .66, 3110 + i * 10, 247, 3117 + i * 10, 254);
    x.save(); x.translate(900, 0);   // the kitchen was drawn before the living room was stretched; it sits 900 further right
    // through the archway: the kitchen. Plain wall, tiled backsplash, no wallpaper
    vgrad(x, 2668, 31, W, 316, .08 + .04 * a, .12 + .06 * a);
    for (let ty = 150; ty < 226; ty += 19) { box(x, .06, 2668, ty, W, ty + 2); for (let tx = 2668 + (ty / 19 % 2) * 20; tx < W; tx += 40) box(x, .06, tx, ty, tx + 2, ty + 19); }
    box(x, .3 + .1 * a, 2596, 31, 2612, 316); box(x, .3 + .1 * a, 2652, 31, 2668, 316); box(x, .3 + .1 * a, 2596, 31, 2668, 44);   // archway trim
    box(x, .04, 2612, 44, 2652, 316);
    // moving boxes: two below, one wide on top, tape down the middle
    for (const [bx0, by0, bx1, l] of [[2694, 296, 2836, .44], [2840, 290, 2986, .5], [2698, 250, 2982, .54]]) { piece(x, bx0, by0, bx1, by0 === 250 ? 288 : 340, 2, l); box(x, l - .16, (bx0 + bx1) / 2 - 5, by0, (bx0 + bx1) / 2 + 5, by0 + 14); }
    // kitchen island with two stools, pendant lamps over it
    piece(x, 3100, 270, 3500, 340, 3, .38);
    for (let i = 1; i < 5; i++) box(x, .24, 3100 + i * 80, 278, 3102 + i * 80, 332);
    piece(x, 3084, 256, 3516, 270, 3, .56);
    for (const sx of [3036, 3564]) { piece(x, sx - 18, 282, sx + 18, 292, 4, .5); box(x, .36, sx - 14, 292, sx - 10, 340); box(x, .36, sx + 10, 292, sx + 14, 340); box(x, .36, sx - 14, 318, sx + 14, 321); }
    for (const px of [3200, 3300, 3400]) { box(x, .12, px - 1, 31, px + 1, 146); x.fillStyle = gy(.38 + .54 * L.lamp); x.beginPath(); x.moveTo(px - 8, 146); x.lineTo(px + 8, 146); x.lineTo(px + 20, 170); x.lineTo(px - 20, 170); x.fill(); }
    // side-by-side fridge: centre seam, two handles, a couple of magnets
    piece(x, 3614, 96, 3866, 340, 6, .5);
    box(x, .3, 3738, 98, 3742, 338); box(x, .62, 3722, 150, 3728, 250); box(x, .62, 3752, 150, 3758, 250);
    box(x, .34, 3650, 196, 3672, 214); box(x, .64, 3800, 204, 3812, 216);
    // counter: upper cabinets, window over the sink, lower cabinets, faucet
    piece(x, 3970, 64, 4080, 140, 3, .36); piece(x, 4300, 64, 4410, 140, 3, .36);
    box(x, .22, 4024, 68, 4026, 136); box(x, .22, 4354, 68, 4356, 136);
    windowPane(x, 4130, 92, 120, 90, L);
    piece(x, 3956, 236, 4424, 340, 3, .4);
    for (let i = 1; i < 7; i++) box(x, .24, 3956 + i * 66, 244, 3958 + i * 66, 332);
    piece(x, 3952, 226, 4428, 238, 2, .55);
    box(x, .5, 4186, 196, 4192, 226); box(x, .5, 4186, 194, 4210, 200); box(x, .5, 4204, 194, 4210, 206);
    // long fish tank on a low stand: lid, water, gravel, weeds (the fish swim in live)
    piece(x, 4516, 290, 4844, 340, 3, .36);
    vgrad(x, 4522, 218, 4838, 290, .26, .18);
    box(x, .42, 4522, 280, 4838, 290);
    for (const wx of [4548, 4566, 4700, 4790, 4808]) { x.strokeStyle = gy(.38); x.lineWidth = 4; x.beginPath(); x.moveTo(wx, 282); x.quadraticCurveTo(wx + 12, 256, wx - 2, 232); x.stroke(); }
    box(x, .5, 4518, 218, 4522, 290); box(x, .5, 4838, 218, 4842, 290);
    piece(x, 4514, 210, 4846, 220, 2, .52);
    // toy chest with a latch
    piece(x, 4936, 280, 5184, 340, 8, .44);
    piece(x, 4932, 280, 5188, 294, 6, .54);
    box(x, .64, 5052, 294, 5066, 306);
    // stairs going up out of the room
    for (let i = 0; i < 6; i++) { const sx = 5218 + i * 18; box(x, .38, sx, 316 - i * 30, W, 340); box(x, .5, sx, 316 - i * 30, W, 319 - i * 30); }
    box(x, .34, 5216, 236, 5220, 316); x.strokeStyle = gy(.34); x.lineWidth = 4; x.beginPath(); x.moveTo(5218, 236); x.lineTo(W, 70); x.stroke();
    x.restore();
    grain(x, W, .03);
  },
  live(x, t, L, v){
    const W = this.w, lv = this.lavaLevel(L);
    if (L.ev === 1) { // Mom, home early, in the doorway. She is not bothered by the lava.
      x.fillStyle = gy(.4); person(x, {x:44, y:340, h:132, dir:1, hair:"long", pose:"stand"}, t); }   // light enough to read
    // lava light climbing the wall and the furniture
    const g = x.createLinearGradient(0, lv - 150, 0, lv); g.addColorStop(0, "rgba(255,255,255,0)"); g.addColorStop(1, `rgba(255,255,255,${.2 + (L.alert ? .15 : 0)})`);
    x.fillStyle = g; x.fillRect(0, lv - 150, W, 150);
    // ceiling fan, blades seen edge-on
    box(x, .1, 1097, 31, 1103, 48); box(x, .22, 1083, 46, 1117, 58);
    for (let k = 0; k < 4; k++) { const c = Math.cos(t * 6 + k * Math.PI / 2), l = c * 78; x.fillStyle = gy(.14 + Math.abs(c) * .2); x.fillRect(Math.min(1100, 1100 + l), 54, Math.abs(l), 5); }
    // TV static
    const fr = Math.floor(t * 12);
    for (let i = 0; i < 46; i++) { const tx = 1606 + hash(i + fr * 46) * 122, ty = 126 + hash(i * 7 + fr) * 70; box(x, .25 + hash(i + fr) * .45, tx, ty, tx + 10, ty + 3); }
    if (L.lamp > .2) { const lg = x.createRadialGradient(900, 246, 6, 900, 246, 110); lg.addColorStop(0, `rgba(255,255,255,${.26 * L.lamp})`); lg.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = lg; x.fillRect(784, 130, 230, 210); }
    // fish in the tank, back and forth
    for (let i = 0; i < 5; i++) { const p = (t * (.05 + i * .02) + hash(i * 5)) % 2, u = p < 1 ? p : 2 - p, d = p < 1 ? 1 : -1, fx = 5440 + u * 280, fy = 236 + (i % 3) * 14 + (i > 2 ? 6 : 0);
      x.fillStyle = gy(.6); x.beginPath(); x.ellipse(fx, fy, 9, 5, 0, 0, 7); x.fill(); x.beginPath(); x.moveTo(fx - d * 7, fy); x.lineTo(fx - d * 15, fy - 6); x.lineTo(fx - d * 15, fy + 6); x.fill(); }
    // lava: bright and moving, cooler crust drifting across it
    for (let y = lv; y < H; y += 4) {
      const d = (y - lv) / (H - lv + 1), sc = .7 + d * 1.6;
      for (let xx = Math.max(0, Math.floor(v.x0 / 6) * 6); xx < Math.min(W, v.x0 + v.vw + 6); xx += 6) {
        let v = .73 + .12 * wave(xx / sc + y * 2, t) + .07 * Math.sin(xx * .045 / sc - t * 1.6 + y * .21);
        const crust = Math.sin(xx * .017 / sc - t * .5 + Math.sin(y * .07 + t * .2) * 2.2) * Math.sin(y * .1 + xx * .005 + t * .35);
        if (crust > .5) v = .3 + (crust - .5) * .2; else if (crust > .38) v *= .82;
        x.fillStyle = gy(Math.min(1, v)); x.fillRect(xx, y, 6, 4);
      }
    }
    box(x, 1, 0, lv - 1, W, lv + 2);
    for (const h of L.haz || []) {
      const u = (t - h.t0) / .6;
      if (h.kind !== "lavaSplash" || u < 0 || u > 1) continue;
      x.fillStyle = hz(.93 - .35 * u);
      for (let i = -2; i <= 2; i++) {
        const dx = i * (8 + u * 30), dy = (35 - Math.abs(i) * 6) * Math.sin(Math.PI * u);
        ge(x, [h.x + dx, lv - dy], 3.5, 5, i * .4);
      }
    }
    for (let i = 0; i < 7; i++) { const k = (t * .4 + hash(i)) % 1, bx = hash(i * 13 + Math.floor(t * .4 + hash(i))) * W; x.strokeStyle = gy(.3); x.lineWidth = 2.5; x.beginPath(); x.arc(bx, lv + 6 - k * 8, 3 + k * 8, Math.PI, 0); x.stroke(); }
    // the cat walks across the lava like it's nothing
    const cx = ((t * 26) % (W + 200)) - 100, cy = lv - 1, st = Math.sin(t * 9) * 3;
    x.fillStyle = gy(.05); x.strokeStyle = gy(.05);
    x.beginPath(); x.ellipse(cx, cy - 13, 16, 7, 0, 0, 7); x.fill();
    x.beginPath(); x.arc(cx + 16, cy - 20, 6, 0, 7); x.fill();
    x.beginPath(); x.moveTo(cx + 12, cy - 24); x.lineTo(cx + 14, cy - 31); x.lineTo(cx + 17, cy - 24); x.moveTo(cx + 16, cy - 24); x.lineTo(cx + 20, cy - 31); x.lineTo(cx + 22, cy - 23); x.fill();
    x.lineWidth = 3.5; x.beginPath(); x.moveTo(cx - 15, cy - 15); x.quadraticCurveTo(cx - 28, cy - 32, cx - 21, cy - 37 + st); x.stroke();
    for (const [lx, o] of [[-9, 0], [-4, 1], [7, 1], [12, 0]]) { x.beginPath(); x.moveTo(cx + lx, cy - 8); x.lineTo(cx + lx + (o ? st : -st) * .6, cy); x.stroke(); }
  }
};
// Cell-sized grain so flat areas read as varied letters instead of stripes. Drawn once per arena and scale, then stamped:
// as ~49k separate fills it was half of every repaint.
let grainC = null, grainK = "";
function grain(x, W, amp){
  const s = x.getTransform().a, k = [W, amp, s].join();
  if (k !== grainK) { grainK = k; grainC = document.createElement("canvas"); grainC.width = Math.ceil(W * s); grainC.height = Math.ceil(H * s);
    const g = grainC.getContext("2d", {willReadFrequently:true}); g.setTransform(s, 0, 0, s, 0, 0);
    for (let gx = 0; gx < W; gx += 6) for (let gy2 = 0; gy2 < H; gy2 += 8) { const v = hash(gx * 7.1 + gy2 * 13.3) - .5;
      g.fillStyle = v > 0 ? `rgba(255,255,255,${v * amp * 2})` : `rgba(0,0,0,${-v * amp * 2.4})`; g.fillRect(gx, gy2, 6, 8); } }
  x.drawImage(grainC, 0, 0, grainC.width / s, grainC.height / s);
}
// Upholstered piece: rounded body, light top edge, dark seam at the bottom.
function piece(x, x0, y0, x1, y1, r, l){
  x.fillStyle = gy(l); x.beginPath(); x.roundRect(x0, y0, x1 - x0, y1 - y0, r); x.fill();
  x.fillStyle = gy(Math.min(1, l + .2)); x.beginPath(); x.roundRect(x0 + 2, y0, x1 - x0 - 4, Math.min(5, y1 - y0), [r, r, 0, 0]); x.fill();
  x.fillStyle = gy(l * .5); x.fillRect(x0 + 2, y0 - 0 + (y1 - y0) - 3, x1 - x0 - 4, 3);
}
// Plain stand-in until an arena gets its own painting.
const GEN = id => ({
  w:1600, floor:330, name:"ARENA",
  zones:[{id:"w", name:"WEST", x0:120, x1:420, y:330}, {id:"corn", name:"CORNUCOPIA", x0:640, x1:960, y:330}, {id:"e", name:"EAST", x0:1180, x1:1480, y:330}],
  paint(x, L){ vgrad(x, 0, 0, this.w, 330, L.sky === "day" ? .55 : .08, L.sky === "day" ? .3 : .14); box(x, .2 * L.amb + .08, 0, 330, this.w, H);
    x.fillStyle = gy(.35 * L.amb + .1); x.beginPath(); x.moveTo(700, 330); x.lineTo(800, 250); x.lineTo(900, 330); x.fill(); },
  live(){}
});

/* ---------- ASCII readout ---------- */
function view(id){
  const AR = A[id] || GEN(id);
  let stat = document.createElement("canvas"), spare = document.createElement("canvas"), fade = null;   // fade: the old lighting's picture, fading out
  const samp = document.createElement("canvas"), figc = document.createElement("canvas");
  const sx = samp.getContext("2d", {willReadFrequently:true}), fx = figc.getContext("2d", {willReadFrequently:true});
  let statKey = "";
  function paintStatic(L){
    // Painted once, at the lighting it's heading to (ambT), and faded into from the old picture (render). Each repaint is ~30 ms of
    // drawing once the picture is used, so repainting per step of a dimming made every frame of it slow.
    const amb = L.ambT ?? L.amb, key = [L.sky, amb.toFixed(2), (L.lamp || 0).toFixed(2)].join();
    if (key === statKey) return;
    fade = statKey && Math.abs(L.amb - amb) > .01 ? {from:stat, a0:L.amb, a1:amb} : null; if (fade) [stat, spare] = [spare, stat];
    statKey = key;
    const w = Math.ceil(AR.w * PS), x = stat.getContext("2d", {willReadFrequently:true});
    if (stat.width !== w) { stat.width = w; stat.height = H * PS; } else x.reset();   // same size: reset, don't reallocate the ~21 MB bitmap (~30 ms a repaint)
    x.setTransform(PS, 0, 0, PS, 0, 0); x.fillStyle = "#000"; x.fillRect(0, 0, AR.w, H);   // on the CPU like samp: a GPU canvas here was read back every frame (2/3 of all CPU time)
    AR.paint(x, {...L, amb});
  }
  function frame(area, cam){
    const vh = H / Math.max(1, cam.z), vw = vh * (area.w * 2) / (area.h * 4) * 1; // samples are square: cell = 2x4 samples
    let x0 = cam.x - vw / 2, y0 = cam.y - vh / 2;
    x0 = vw >= AR.w ? (AR.w - vw) / 2 : Math.max(0, Math.min(AR.w - vw, x0));
    y0 = Math.max(0, Math.min(H - vh, y0));
    return {x0, y0, vw, vh};
  }
  function render(g, area, cam, t, L, figs = []){
    paintStatic(L);
    const sw = area.w * 2, sh = area.h * 4;
    if (samp.width !== sw || samp.height !== sh) { samp.width = figc.width = sw; samp.height = figc.height = sh; }
    const v = frame(area, cam), k = sw / v.vw;
    sx.setTransform(1, 0, 0, 1, 0, 0); sx.imageSmoothingEnabled = true; sx.imageSmoothingQuality = "high";
    sx.fillStyle = "#000"; sx.fillRect(0, 0, sw, sh);
    const fk = fade ? Math.min(1, Math.max(0, (L.amb - fade.a0) / (fade.a1 - fade.a0))) : 1;
    if (fk < .99) { sx.drawImage(fade.from, v.x0 * PS, v.y0 * PS, v.vw * PS, v.vh * PS, 0, 0, sw, sh); sx.globalAlpha = fk; } else if (fade) { fade = null; spare.width = spare.height = 0; }
    sx.drawImage(stat, v.x0 * PS, v.y0 * PS, v.vw * PS, v.vh * PS, 0, 0, sw, sh); sx.globalAlpha = 1;
    sx.setTransform(k, 0, 0, k, -v.x0 * k, -v.y0 * k);
    AR.live(sx, t, L, v);
    if (L.feast) { const z = AR.zones.find(z => z.id === "cake") || AR.zones.find(z => z.id === "corn"), cx = (z.x0 + z.x1) / 2, g = sx.createRadialGradient(cx, z.y - 60, 8, cx, z.y - 60, 190);
      g.addColorStop(0, "rgba(255,255,255,.34)"); g.addColorStop(1, "rgba(255,255,255,0)"); sx.fillStyle = g; sx.fillRect(cx - 190, z.y - 250, 380, 380); }
    fx.setTransform(1, 0, 0, 1, 0, 0); fx.clearRect(0, 0, sw, sh);
    fx.setTransform(k, 0, 0, k, -v.x0 * k, -v.y0 * k);
    for (const f of figs) { if (f.x < v.x0 - 200 || f.x > v.x0 + v.vw + 200) continue; const tn = Math.round(255 * (f.tone == null ? 1 : f.tone)); fx.fillStyle = `rgb(${tn},${tn},${tn})`; const basin = id === "tiny" && !f.kind && f.y >= 368 && f.x >= 4960 && f.x <= 5420 && !["row","sit"].includes(f.pose);
      const clip = f.clipY ?? (basin ? 360 : null);
      if (clip != null) { fx.save(); fx.beginPath(); fx.rect(-1e4, -1e4, 2e4, clip + 1e4); fx.clip(); }   // sinking into something: only what's above its rim shows
      (f.kind === "chute" ? chute : f.kind === "loot" ? loot : f.kind === "set" ? setPiece : person)(fx, f, t); if (clip != null) fx.restore();
      if (basin) { fx.fillStyle = gy(.48); fx.fillRect(f.x - 17,360,34,2); } }
    // each tinted person's middle (feet to head, so lying and flipping bodies too) in samples: ascii() gives a body cell to the nearest one
    const who = figs.filter(f => f.hue && !f.kind && f.x > v.x0 - 120 && f.x < v.x0 + v.vw + 120).map(f => ({cx:((f.x + (f.hx ?? f.x)) / 2 - v.x0) * k, cy:((f.y + (f.hy ?? f.y - 80)) / 2 - v.y0) * k, r:60 * k * ((f.h || 80) / 80), hue:f.hue}));
    ascii(g, area, sx.getImageData(0, 0, sw, sh).data, fx.getImageData(0, 0, sw, sh).data, sw, who);
    return {v, at:(wx, wy) => ({c:area.c + (wx - v.x0) / v.vw * area.w, r:area.r + (wy - v.y0) / v.vh * area.h})};
  }
  return {render, frame, arena:AR, zones:AR.zones, w:AR.w, h:H};
}

// District tint (app.js gives each person f.hue): a colour leans toward its district's hue, golden-angle apart so neighbours differ.
function hueOf(d){ const h = (((d || 1) - 1) * 137.5) % 360 / 360, a = s => (n => n - Math.floor(n))(h + s);
  return [a(0), a(-1 / 3), a(1 / 3)].map(t => 255 * Math.max(0, Math.min(1, Math.abs(t * 6 - 3) - 1)) * .8 + 40); }
function tintMix(hex, hue, k){ const b = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)), top = Math.max(...b) / 255;
  return "#" + b.map((v, i) => Math.max(0, Math.min(255, Math.round(v + (hue[i] * top - v) * k))).toString(16).padStart(2, "0")).join(""); }
const BODYTINT = .2;
// Read the painting back as text. style: "ascii" (letter ramp), "half" (half-block image), "mix" (blocks for lit shapes, letters in the shadows)
let STYLE = "mix";
const RAMP70 = " .'`^\",:;Il!i><~+_-?][}{1)(|\/tfjrxnuvczXYUJCLQ0OZmwqpdbkhao*#MW&8%B@$";
const lvlOf = v => { if (v < LV[0]) return -1; let k = 0; while (k < 6 && v >= LV[k + 1]) k++; return k; };
function ascii(g, area, d, fd, sw, who = []){
  const w = area.w, h = area.h, n = w * h;
  const Lm = new Float32Array(n), Tp = new Float32Array(n), Bt = new Float32Array(n), F = new Float32Array(n), FT = new Float32Array(n), Q = new Uint8Array(n), IQ = new Uint8Array(n), BQ = new Uint8Array(n), HZ = new Uint8Array(n);
  for (let cy = 0; cy < h; cy++) for (let cx = 0; cx < w; cx++) {
    let s = 0, tp = 0, f = 0, ft = 0, fw = 0, q = 0, iq = 0, bq = 0, hc = 0;
    for (let yy = 0; yy < 4; yy++) { const o = ((cy * 4 + yy) * sw + cx * 2) * 4;
      for (let xx = 0; xx < 2; xx++) { const j = o + xx * 4, v = d[j]; s += v; if (yy < 2) tp += v; if (d[j + 1] < v - 30) hc++;
        const fa = fd[j + 3], held = fd[j + 1] > fd[j] + 80, bit = 1 << ((yy >> 1) * 2 + xx); f += fa;   // held: ITEM green
        if (!held) { ft += fd[j] * fa; fw += fa; }
        if (fa > 100) { q |= bit; if (held) iq |= bit; else if (fd[j + 2] > fd[j] + 55) bq |= bit; else if (fd[j] > fd[j + 2] + 55) bq |= bit << 4; } } }
    const i = cy * w + cx; Lm[i] = s / 2040; Tp[i] = tp / 1020; Bt[i] = (s - tp) / 1020; F[i] = f / 2040; FT[i] = fw ? ft / fw / 255 : 0; Q[i] = q; IQ[i] = iq; BQ[i] = bq; HZ[i] = hc >= 3;
  }
  const ctx = g.ctx, cw = g.cw, ch = g.ch, X0 = area.c * cw, Y0 = area.r * ch;
  const rows = LCOL.map(() => new Array(h));
  const rows0 = rows, rowsH = LCOL.map(() => new Array(h)), rects0 = LCOL.map(() => []), rectsH = LCOL.map(() => []), items = [], bruises = [], bandages = [];
  let rects = rects0;   // [x, y, w, h] in px
  const at = (A, x, y) => A[Math.max(0, Math.min(h - 1, y)) * w + Math.max(0, Math.min(w - 1, x))];
  const edge = (A, x, y) => {
    const gx = at(A, x + 1, y - 1) + 2 * at(A, x + 1, y) + at(A, x + 1, y + 1) - at(A, x - 1, y - 1) - 2 * at(A, x - 1, y) - at(A, x - 1, y + 1);
    const gyy = at(A, x - 1, y + 1) + 2 * at(A, x, y + 1) + at(A, x + 1, y + 1) - at(A, x - 1, y - 1) - 2 * at(A, x, y - 1) - at(A, x + 1, y - 1);
    return [Math.hypot(gx, gyy), gx, gyy];
  };
  const dirCh = (gx, gyy) => { let a = Math.atan2(-gyy, gx) * 180 / Math.PI + 90; a = ((a % 180) + 180) % 180; return a < 22.5 || a >= 157.5 ? "-" : a < 67.5 ? "/" : a < 112.5 ? "|" : "\\"; };
  const hw = cw / 2, hh = ch / 2, gap = Math.max(1, Math.round(cw * .1));
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x, px = X0 + x * cw, py = Y0 + y * ch;
    if (Q[i]) { // a person: solid quadrant blocks, the tracker's segmentation; what they hold in the item colour
      const lvl = FT[i] > .9 ? 6 : FT[i] > .72 ? 5 : FT[i] > .5 ? 4 : 3, q = Q[i], iq = IQ[i], bq = BQ[i];
      let o = null, best = Infinity;   // whose body this is: the nearest person's middle, within reach
      for (const p of who) { const dx = (x + .5) * 2 - p.cx, dy = (y + .5) * 4 - p.cy, dd = dx * dx + dy * dy; if (dd < best && dd < p.r * p.r) { best = dd; o = p; } }
      const RB = o ? (o.rects ||= LCOL.map(() => [])) : rects0;
      if (q === 15 && !(iq | bq)) RB[lvl].push([px, py, cw, ch]);
      else for (let k = 0; k < 4; k++) if (q & (1 << k)) (iq & (1 << k) ? items : bq & (1 << k) ? bruises : bq & (16 << k) ? bandages : RB[lvl]).push([px + (k & 1) * hw, py + (k >> 1) * hh, hw, hh]);
      continue;
    }
    rects = HZ[i] ? rectsH : rects0; const rows = HZ[i] ? rowsH : rows0;
    if (at(F, x - 1, y) > .3 || at(F, x + 1, y) > .3 || at(F, x, y - 1) > .3 || at(F, x, y + 1) > .3) continue; // dark halo keeps people legible
    const v = Lm[i], lvl = lvlOf(v);
    if (HZ[i] && lvl >= 2) { rectsH[lvl].push([px, py, cw, ch]); continue; }   // hazards are solid, so they stand out from the scenery
    if (STYLE === "ascii") {
      if (lvl < 0) continue;
      const [m, gx, gyy] = edge(Lm, x, y);
      let c;
      if (Math.abs(Tp[i] - Bt[i]) > .28) c = Bt[i] > Tp[i] ? "_" : "^";
      else if (m > 1.1) c = dirCh(gx, gyy);
      else c = RAMP70[Math.max(1, Math.min(RAMP70.length - 1, Math.round(v * (RAMP70.length - 1))))];
      (rows[lvl][y] ||= new Array(w).fill(" "))[x] = c; continue;
    }
    const lt = lvlOf(Tp[i]), lb = lvlOf(Bt[i]);
    if (STYLE === "half" || lt >= 5 || lb >= 5) {      // light sources (lava, lamps): solid half blocks
      if (lt >= 0) rects[lt].push([px, py, cw, hh + (lt === lb ? hh : 0)]);
      if (lb >= 0 && lb !== lt) rects[lb].push([px, py + hh, cw, hh]);
      continue;
    }
    if (lvl < 0) continue;                              // everything else: letters, dense only where it's lit
    const [m, gx, gyy] = edge(Lm, x, y);
    const tv = Math.pow(Math.min(1, v / .72), 1.5);
    if (Math.abs(Tp[i] - Bt[i]) > .22 && Math.max(Tp[i], Bt[i]) > .25) (rows[Math.min(6, lvl + 1)][y] ||= new Array(w).fill(" "))[x] = Bt[i] > Tp[i] ? "_" : "^";
    else if (m > .7 && v > .14) (rows[Math.min(6, lvl + 1)][y] ||= new Array(w).fill(" "))[x] = dirCh(gx, gyy);
    else { const q = Math.round(tv * (RAMP.length - 1)); if (q > 0) (rows[lvl][y] ||= new Array(w).fill(" "))[x] = RAMP[Math.min(RAMP.length - 1, q)]; }
  }
  for (const [R, col] of [[rects0, k => g.C[LCOL[k]]], [rectsH, k => g.C.hz[Math.min(6, k + 1)]]]) for (let k = 0; k < 7; k++) { if (!R[k].length) continue; ctx.fillStyle = col(k); for (const [rx, ry, rw, rh] of R[k]) ctx.fillRect(rx, ry, rw, rh); }
  for (const p of who) if (p.rects) for (let k = 0; k < 7; k++) { if (!p.rects[k].length) continue; ctx.fillStyle = tintMix(g.C[LCOL[k]], p.hue, BODYTINT); for (const [rx, ry, rw, rh] of p.rects[k]) ctx.fillRect(rx, ry, rw, rh); }
  ctx.fillStyle = "#1c1008"; for (const [rx, ry, rw, rh] of bruises) ctx.fillRect(rx, ry, rw, rh);   // shiners and scuffs: the screen's own near-black
  ctx.fillStyle = "#e4ecf4"; for (const [rx, ry, rw, rh] of bandages) ctx.fillRect(rx, ry, rw, rh);
  ctx.fillStyle = g.C.it; for (const [rx, ry, rw, rh] of items) ctx.fillRect(rx, ry, rw, rh);
  ctx.font = g.font; ctx.textBaseline = "alphabetic";
  const base = Math.round(ch * .8);
  for (const [RW, col] of [[rows0, k => g.C[LCOL[k]]], [rowsH, k => g.C.hz[Math.min(6, k + 1)]]]) for (let k = 0; k < 7; k++) { ctx.fillStyle = col(k);
    for (let y = 0; y < h; y++) { if (!RW[k][y]) continue; const s = RW[k][y].join(""); if (s.trim()) ctx.fillText(s, X0, Y0 + y * ch + base); } }
}

return {view, person, H, style:v => STYLE = v, add:(id, def) => { A[id] = def; },
  kit:{hueOf, tintMix, box, vgrad, piece, grain, gy, hz, hash, wave, windowPane, person, GEAR, ACC, SETS, SETTOP, POSES:Object.keys(POSE)}};
})();
