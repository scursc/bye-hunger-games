// The default tributes, and the saved roster (localStorage, per browser).
// Tribute: {name, d: district, g: "m"|"f", str, wit, luck, acc?}  stats 1-10, 5 = average. acc: an ACC key, or none = picked from the name.
window.CAST = (() => {
  const DEF = [["Archie",1,"f"],["Zayd",1,"m"],["Jazlaan",2,"m"],["Ryan",2,"m"],["Sairam",3,"m"],["Michael",3,"m"],["Paul",4,"m"],["Jen",4,"f"],["Cristian",5,"m"],["Arth",5,"m"],["Laya",6,"f"],["Amir",6,"m"],["Hrishi",7,"m"],["Alvie",7,"m"],["Richard",8,"m"],["Saikrishna",8,"m"],["Thienson",9,"m"],["Eric",9,"m"],["Arko",10,"m"],["Zuhayr",10,"m"],["Oliver",11,"m"],["Daniel",11,"m"],["Samahith",12,"m"],["Guillermo",12,"m"]]
    .map(([name, d, g]) => ({name, d, g, str:5, wit:5, luck:5}));
  const KEY = "bhg.cast.v1";
  // Accessories (drawn by scene.js ACC). Left on random, the name picks one, so the same tribute looks the same every game.
  const ACC = ["tophat", "cap", "partyhat", "propeller", "viking", "crown", "chef", "headphones", "antennae", "groucho", "mustache", "beard", "shades", "clownnose", "tie", "bowtie", "cape", "backpack", "wings", "floatie"];
  const accOf = c => { if (ACC.includes(c.acc)) return c.acc; let h = 2166136261; for (const ch of c.name) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);   // FNV-1a, then mixed so similar names spread out
    h ^= h >>> 15; h = Math.imul(h, 2246822507); h ^= h >>> 13; const a = ACC[(h >>> 0) % ACC.length], hair = /mustache|beard|groucho/;   // random, but no fake facial hair on the women (Jen's groucho looked wrong)
    const ok = ACC.filter(q => !hair.test(q)); return c.g === "f" && hair.test(a) ? ok[(h >>> 0) % ok.length] : a; };
  const clean = c => ({name:String(c.name || "").trim().slice(0, 14), d:Math.max(1, Math.min(99, c.d | 0 || 1)), g:c.g === "f" ? "f" : "m",
    str:Math.max(1, Math.min(10, c.str | 0 || 5)), wit:Math.max(1, Math.min(10, c.wit | 0 || 5)), luck:Math.max(1, Math.min(10, c.luck | 0 || 5)), ...(ACC.includes(c.acc) ? {acc:c.acc} : {})});
  function load(){
    try { const a = JSON.parse(localStorage.getItem(KEY)); if (Array.isArray(a)) return a.map(clean).filter(c => c.name); } catch (e) {}
    return [];   // fresh browsers start empty (N adds); DEF's real names are only for story mode
  }
  function save(list){ try { localStorage.setItem(KEY, JSON.stringify(list.map(clean))); } catch (e) {} }
  return {DEF, load, save, clean, ACC, accOf};
})();
