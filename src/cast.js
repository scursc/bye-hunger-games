// The default tributes, and the saved roster (localStorage, per browser).
// Tribute: {name, d: district, g: "m"|"f", str, wit, luck}  stats 1-10, 5 = average.
window.CAST = (() => {
  const DEF = [["Archie",1,"f"],["Zayd",1,"m"],["Jazlaan",2,"m"],["Ryan",2,"m"],["Sairam",3,"m"],["Michael",3,"m"],["Paul",4,"m"],["Jen",4,"f"],["Cristian",5,"m"],["Arth",5,"m"],["Laya",6,"f"],["Amir",6,"m"],["Hrishi",7,"m"],["Alvie",7,"m"],["Richard",8,"m"],["Saikrishna",8,"m"],["Thienson",9,"m"],["Eric",9,"m"],["Arko",10,"m"],["Zuhayr",10,"m"],["Oliver",11,"m"],["Daniel",11,"m"],["Samahith",12,"m"],["Guillermo",12,"m"]]
    .map(([name, d, g]) => ({name, d, g, str:5, wit:5, luck:5}));
  const KEY = "bhg.cast.v1";
  const clean = c => ({name:String(c.name || "").trim().slice(0, 14), d:Math.max(1, Math.min(99, c.d | 0 || 1)), g:c.g === "f" ? "f" : "m",
    str:Math.max(1, Math.min(10, c.str | 0 || 5)), wit:Math.max(1, Math.min(10, c.wit | 0 || 5)), luck:Math.max(1, Math.min(10, c.luck | 0 || 5))});
  function load(){
    try { const a = JSON.parse(localStorage.getItem(KEY)); if (Array.isArray(a) && a.length >= 2) return a.map(clean).filter(c => c.name); } catch (e) {}
    return DEF.map(c => ({...c}));
  }
  function save(list){ try { localStorage.setItem(KEY, JSON.stringify(list.map(clean))); } catch (e) {} }
  return {DEF, load, save, clean, reset:() => { try { localStorage.removeItem(KEY); } catch (e) {} return DEF.map(c => ({...c})); }};
})();
