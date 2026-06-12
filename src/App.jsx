import React, { useState, useRef, useEffect } from "react";
import {
  Sprout, Scissors, CalendarDays, Users, Camera, Video, Home, ImagePlus,
  Droplets, Sun, Scan, ChevronRight, Star, MapPin, Bell, Clock, ArrowRight,
  Heart, AlertTriangle, Flame, Sparkles, RefreshCw, Check, ExternalLink,
  ThumbsUp, ThumbsDown, ScanLine, CalendarPlus, CalendarCheck, Plus
} from "lucide-react";

/* ------------------------------ Données démo ------------------------------ */
const HEALTH = {
  Vigoureux:      { c: "#2E9E5E", bg: "#E3F6E9" },
  "À surveiller": { c: "#E59A00", bg: "#FFF2D6" },
  Fragile:        { c: "#E5573D", bg: "#FFE7E1" },
};
const PLANTS = [
  { id: 1, nom: "Olivier", emoji: "🫒", type: "Arbre", x: 24, y: 30, age: "≈ 15 ans", stage: "Mature", sante: "Vigoureux", santePct: 88,
    taches: [{ t: "Taille d'entretien", when: "Mars", freq: "1×/an", perso: "Arbre mature : on aère le cœur" }] },
  { id: 2, nom: "Hortensia", emoji: "🌸", type: "Arbuste", x: 70, y: 26, age: "≈ 6 ans", stage: "Mature", sante: "À surveiller", santePct: 58,
    taches: [{ t: "Apport de fer", when: "Maintenant", freq: "ponctuel", urgent: true, perso: "Feuilles jaunissantes détectées" }] },
  { id: 3, nom: "Lavande", emoji: "💜", type: "Vivace", x: 42, y: 64, age: "≈ 3 ans", stage: "Jeune", sante: "Vigoureux", santePct: 92,
    taches: [{ t: "Taille après floraison", when: "Fin juin", freq: "1×/an", urgent: true, perso: "Taille légère sur jeune pied" }] },
  { id: 4, nom: "Rosier", emoji: "🌹", type: "Arbuste", x: 80, y: 60, age: "≈ 2 ans", stage: "Jeune", sante: "À surveiller", santePct: 54,
    taches: [{ t: "Traitement taches noires", when: "Maintenant", freq: "ponctuel", urgent: true, perso: "Maladie repérée, traitement doux" }] },
  { id: 5, nom: "Laurier-rose", emoji: "🌺", type: "Arbuste", x: 28, y: 76, age: "≈ 8 ans", stage: "Mature", sante: "Vigoureux", santePct: 85,
    taches: [{ t: "Taille légère", when: "Septembre", freq: "1×/an", perso: "Après floraison" }] },
  { id: 6, nom: "Buis", emoji: "🌿", type: "Arbuste", x: 82, y: 82, age: "≈ 10 ans", stage: "Mature", sante: "Fragile", santePct: 41,
    taches: [{ t: "Inspection pyrale", when: "Maintenant", freq: "hebdo", urgent: true, perso: "Signes de pyrale détectés" }] },
];
const PROS = [
  { nom: "Marie — Jardins doux", emoji: "👩‍🌾", spe: "Taille & entretien régulier", note: 5.0, avis: 64, dist: "4,1 km", prix: "45€/h", dispo: "Sous 3 j" },
  { nom: "Élagage Cévennes", emoji: "🪵", spe: "Grands arbres & élagage", note: 4.9, avis: 127, dist: "2,3 km", prix: "dès 180€", dispo: "Cette sem." },
  { nom: "VertPro Paysagiste", emoji: "🌳", spe: "Gros entretien & création", note: 4.7, avis: 212, dist: "6,8 km", prix: "sur devis", dispo: "Sous 2 sem." },
];
const TABS = [
  { id: 0, label: "Accueil", icon: Home }, { id: 1, label: "Carte", icon: MapPin },
  { id: 2, label: "Plan", icon: Scissors }, { id: 3, label: "Agenda", icon: CalendarDays },
  { id: 4, label: "Pros", icon: Users },
];
const SUBSCORES = [
  { label: "Vigueur des plantes", val: 72, c: "#2E9E5E" },
  { label: "Entretien à jour", val: 68, c: "#FFB300" },
  { label: "Soins de saison", val: 90, c: "#FF7A59" },
];

/* ------------------------------ Analyse réelle ------------------------------ */
function resizeImage(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const max = 1024; let { width: w, height: h } = img;
        if (w > max || h > max) { const r = Math.min(max / w, max / h); w = Math.round(w * r); h = Math.round(h * r); }
        const c = document.createElement("canvas"); c.width = w; c.height = h;
        c.getContext("2d").drawImage(img, 0, 0, w, h);
        resolve(c.toDataURL("image/jpeg", 0.85));
      };
      img.onerror = reject; img.src = e.target.result;
    };
    reader.onerror = reject; reader.readAsDataURL(file);
  });
}
const PROMPT = `Tu es l'expert botaniste de l'application "Pousse". Analyse la photo de plante fournie pour un jardinier amateur en France (climat tempéré, début juin).
Réponds UNIQUEMENT avec un objet JSON valide, sans texte ni balises Markdown. Structure EXACTE :
{
 "estPlante": true ou false,
 "nom": "nom commun en français",
 "nomLatin": "nom scientifique",
 "confiance": entier 0-100,
 "alternatives": ["autre espèce plausible"],
 "sante": {"etat": "Vigoureux" ou "À surveiller" ou "Fragile", "score": 0-100, "observations": "1 phrase"},
 "age": {"estimation": "ex: ≈ 5-8 ans", "stade": "Jeune" ou "Mature" ou "Âgé", "note": "1 phrase"},
 "plan": [ {"tache": "...", "quand": "ex: Fin juin", "frequence": "ex: 1×/an", "urgent": true ou false, "niveau": "essentiel" ou "regulier" ou "passionne", "pourquoi": "1 phrase"} ],
 "messageMascotte": "1 phrase chaleureuse et ludique"
}`;

/* --------------------------------- Styles --------------------------------- */
const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,600;9..144,700&family=Nunito:wght@500;600;700;800&display=swap');
.pp * { box-sizing:border-box; margin:0; padding:0; }
.pp { --ink:#1E3A2B; --green:#34A86A; --green-d:#2A8C57; --lime:#B6E25A; --sun:#FFC02E; --coral:#FF7A59;
  --berry:#9B7BD4; --mint:#EAF6EC; --paper:#FFFFFF; --muted:#6E8472; --line:#E3EFE2;
  font-family:'Nunito',system-ui,sans-serif; color:var(--ink); width:100%; min-height:100%;
  display:flex; justify-content:center; background:var(--mint); -webkit-font-smoothing:antialiased; }
.pp-frame { width:100%; max-width:440px; min-height:100dvh; position:relative; display:flex; flex-direction:column;
  overflow:hidden; background:radial-gradient(140% 55% at 50% -10%, #F4FBEF 0%, var(--mint) 55%); }
.pp-top { padding:16px 20px 8px; display:flex; align-items:center; justify-content:space-between; }
.pp-brand { display:flex; align-items:center; gap:9px; }
.pp-mark { width:32px; height:32px; border-radius:11px; background:linear-gradient(140deg,var(--green),var(--lime));
  display:grid; place-items:center; color:#fff; box-shadow:0 6px 14px -4px rgba(52,168,106,.6); }
.pp-name { font-family:'Fraunces',serif; font-weight:700; font-size:21px; letter-spacing:-.02em; }
.pp-name b { color:var(--green); }
.pp-streak { display:flex; align-items:center; gap:5px; font-size:12.5px; font-weight:800; color:#C2410C; background:#FFE9D6; padding:6px 11px; border-radius:30px; }
.pp-loc { font-size:12px; color:var(--muted); display:flex; align-items:center; gap:4px; font-weight:600; }
.pp-scroll { flex:1; overflow-y:auto; padding:4px 18px 116px; }
.pp-eyebrow { font-size:11px; font-weight:800; letter-spacing:.1em; text-transform:uppercase; color:var(--green-d); margin:8px 0 5px; display:flex; align-items:center; gap:6px; }
.pp-h1 { font-family:'Fraunces',serif; font-weight:600; font-size:27px; line-height:1.1; letter-spacing:-.02em; margin-bottom:7px; }
.pp-sub { font-size:14.5px; color:var(--muted); line-height:1.5; font-weight:600; }
.pp-mascot { display:inline-block; animation:bob 3s ease-in-out infinite; transform-origin:bottom center; }
@keyframes bob { 0%,100%{transform:translateY(0) rotate(-1.5deg)} 50%{transform:translateY(-5px) rotate(1.5deg)} }
.pp-bubble { background:var(--paper); border:1px solid var(--line); border-radius:16px 16px 16px 4px; padding:11px 14px; font-size:13.5px; font-weight:600; line-height:1.4; box-shadow:0 8px 20px -12px rgba(30,58,43,.4); }
.pp-hero { border-radius:26px; padding:26px 22px; margin-top:6px; color:#fff; position:relative; overflow:hidden;
  background:linear-gradient(150deg,#2A8C57 0%,#34A86A 50%,#7BC86E 100%); box-shadow:0 24px 40px -22px rgba(42,140,87,.7); }
.pp-hero::after { content:""; position:absolute; right:-30px; top:-30px; width:160px; height:160px; border-radius:50%; background:rgba(255,255,255,.12); }
.pp-hero h2 { font-family:'Fraunces',serif; font-weight:600; font-size:30px; line-height:1.08; letter-spacing:-.02em; position:relative; }
.pp-hero p { font-size:14.5px; font-weight:600; opacity:.95; margin-top:9px; line-height:1.5; position:relative; }
.pp-herobig { font-size:46px; line-height:1; margin-bottom:6px; }
.pp-values { display:flex; gap:10px; margin-top:16px; }
.pp-vcard { flex:1; background:var(--paper); border:1px solid var(--line); border-radius:18px; padding:14px 11px; text-align:center; box-shadow:0 10px 22px -18px rgba(30,58,43,.5); }
.pp-vcard .ico { width:42px; height:42px; border-radius:13px; display:grid; place-items:center; margin:0 auto 8px; }
.pp-vcard b { font-size:13px; display:block; } .pp-vcard span { font-size:11px; color:var(--muted); font-weight:600; }
.pp-teaser { display:flex; align-items:center; gap:13px; margin-top:16px; padding:15px 16px; background:linear-gradient(110deg,#FFF6DE,#FFEFC2); border:1px solid #F4E2A8; border-radius:20px; }
.pp-teaser b { font-family:'Fraunces',serif; font-size:16px; font-weight:600; } .pp-teaser span { font-size:12.5px; color:#946A00; font-weight:700; display:block; }
.pp-scorecard { background:var(--paper); border:1px solid var(--line); border-radius:26px; padding:22px; margin-top:8px; text-align:center; box-shadow:0 18px 34px -24px rgba(30,58,43,.55); }
.pp-scorelabel { font-family:'Fraunces',serif; font-size:19px; font-weight:600; margin-top:6px; }
.pp-scoresub { font-size:13px; color:var(--muted); font-weight:600; margin-top:2px; }
.pp-bars { margin-top:18px; text-align:left; display:flex; flex-direction:column; gap:11px; }
.pp-bar .lab { display:flex; justify-content:space-between; font-size:12.5px; font-weight:700; margin-bottom:5px; }
.pp-track { height:9px; border-radius:6px; background:#EDF3EB; overflow:hidden; }
.pp-fill { height:100%; border-radius:6px; transition:width 1.1s cubic-bezier(.4,1.3,.5,1); }
.pp-card { background:var(--paper); border:1px solid var(--line); border-radius:20px; padding:15px 16px; margin-top:12px; box-shadow:0 12px 26px -20px rgba(30,58,43,.45); animation:pop .4s cubic-bezier(.34,1.4,.6,1) both; }
@keyframes pop { from{opacity:0; transform:translateY(10px) scale(.98)} to{opacity:1; transform:none} }
.pp-row { display:flex; align-items:center; gap:12px; }
.pp-avatar { width:46px; height:46px; border-radius:50%; flex:none; display:grid; place-items:center; font-size:23px; background:#F1F8EE; border:2.5px solid var(--green); }
.pp-ttl { font-weight:800; font-size:15.5px; } .pp-meta { font-size:12.5px; color:var(--muted); font-weight:600; margin-top:1px; }
.pp-badge { font-size:11px; font-weight:800; padding:5px 10px; border-radius:30px; display:inline-flex; align-items:center; gap:4px; }
.pp-task { display:flex; gap:10px; padding:11px 0; border-top:1px dashed var(--line); }
.pp-task:first-of-type { border-top:none; }
.pp-dot { width:9px; height:9px; border-radius:50%; flex:none; margin-top:5px; }
.pp-task b { font-weight:800; font-size:14px; } .pp-when { font-size:12px; color:var(--muted); font-weight:700; margin-top:1px; }
.pp-why { font-size:12.5px; font-weight:600; margin-top:4px; opacity:.78; line-height:1.4; }
.pp-mini { font-size:10px; font-weight:800; padding:3px 8px; border-radius:20px; background:#FFE7E1; color:#C0392B; }
.pp-persobar { display:flex; align-items:center; gap:8px; margin-top:12px; padding:9px 12px; border-radius:13px; font-size:11.5px; font-weight:700; }
.pp-plot { position:relative; border-radius:24px; overflow:hidden; margin-top:14px; aspect-ratio:4/3;
  background:linear-gradient(160deg,#CDEAAC 0%,#AEDB8A 55%,#9AD076 100%);
  box-shadow:inset 0 2px 14px rgba(255,255,255,.45), 0 14px 28px -20px rgba(46,110,60,.5); }
.pp-bed { position:absolute; border-radius:50% 50% 48% 52%; background:rgba(86,142,78,.30); }
.pp-path { position:absolute; background:#ECDFBE; border-radius:40px; opacity:.95; }
.pp-terrasse { position:absolute; left:8%; bottom:9%; width:34%; height:24%; border-radius:14px; background:linear-gradient(150deg,#EFE2C0,#E4D2A6); }
.pp-sweep { position:absolute; left:0; right:0; height:40%; background:linear-gradient(180deg,transparent,rgba(255,255,255,.6),transparent); border-bottom:2px solid #fff; animation:sweep 1.6s ease-in-out infinite; }
@keyframes sweep { 0%{top:-40%}100%{top:100%} }
.pp-pin { position:absolute; transform:translate(-50%,-50%); display:flex; flex-direction:column; align-items:center; cursor:pointer; animation:dropb .5s cubic-bezier(.34,1.7,.5,1) both; }
@keyframes dropb { 0%{opacity:0; transform:translate(-50%,-120%) scale(.4)} 100%{opacity:1; transform:translate(-50%,-50%) scale(1)} }
.pp-pinav { width:32px; height:32px; border-radius:50%; background:#fff; display:grid; place-items:center; font-size:16px; border:3px solid var(--green); box-shadow:0 4px 9px rgba(40,80,40,.28); }
.pp-pin.active .pp-pinav { transform:scale(1.18); }
.pp-pintag { margin-top:4px; font-size:9.5px; font-weight:800; color:#2A4A2E; background:rgba(255,255,255,.85); padding:2px 7px; border-radius:20px; white-space:nowrap; }
.pp-scanchip { position:absolute; left:50%; bottom:14px; transform:translateX(-50%); background:#fff; color:var(--green-d); font-size:12.5px; font-weight:800; padding:8px 14px; border-radius:30px; display:flex; align-items:center; gap:7px; box-shadow:0 8px 18px -8px rgba(40,80,40,.5); white-space:nowrap; }
.pp-capture { display:flex; gap:11px; margin-top:16px; }
.pp-capcard { flex:1; background:var(--paper); border:1px solid var(--line); border-radius:20px; padding:18px 12px; text-align:center; cursor:pointer; box-shadow:0 10px 22px -18px rgba(30,58,43,.5); transition:transform .12s; }
.pp-capcard:active { transform:scale(.96); } .pp-capcard svg { color:var(--green); margin-bottom:8px; }
.pp-capcard b { display:block; font-size:14px; } .pp-capcard span { font-size:11px; color:var(--muted); font-weight:600; }
.pp-cta { width:100%; border:none; cursor:pointer; font-family:inherit; font-weight:800; font-size:15.5px; padding:16px; border-radius:18px; display:flex; align-items:center; justify-content:center; gap:8px; transition:transform .12s, filter .12s; box-shadow:0 12px 24px -12px rgba(0,0,0,.4); }
.pp-cta:active { transform:scale(.97); } .pp-cta:disabled { opacity:.5; }
.pp-cta.primary { background:linear-gradient(140deg,var(--green),var(--green-d)); color:#fff; }
.pp-cta.bloom { background:linear-gradient(140deg,#FF8A66,var(--coral)); color:#fff; }
.pp-cta.sun { background:linear-gradient(140deg,#FFCE52,var(--sun)); color:#5A3D00; }
.pp-cta.lime { background:linear-gradient(140deg,#CFEE7A,var(--lime)); color:#34501B; }
.pp-cta.ghost { background:var(--paper); color:var(--green-d); border:2px solid #CFE3C8; box-shadow:none; }
.pp-cta.sm { font-size:13.5px; padding:12px 14px; border-radius:14px; }
.pp-monthbar { display:flex; gap:8px; margin-top:14px; overflow-x:auto; padding-bottom:4px; }
.pp-month { flex:none; padding:9px 15px; border-radius:14px; border:1px solid var(--line); background:var(--paper); font-size:12.5px; font-weight:800; color:var(--muted); }
.pp-month.on { background:var(--green); color:#fff; border-color:var(--green); }
.pp-agitem { display:flex; gap:12px; align-items:center; background:var(--paper); border:1px solid var(--line); border-radius:18px; padding:13px 14px; margin-top:11px; box-shadow:0 10px 22px -20px rgba(30,58,43,.5); }
.pp-agday { text-align:center; flex:none; width:46px; } .pp-agday .d { font-family:'Fraunces',serif; font-size:21px; font-weight:600; line-height:1; }
.pp-agday .m { font-size:10px; color:var(--muted); text-transform:uppercase; letter-spacing:.05em; font-weight:800; }
.pp-pill { font-size:11px; font-weight:800; padding:5px 10px; border-radius:30px; background:#E3F6E9; color:var(--green-d); }
.pp-stars { display:flex; align-items:center; gap:4px; font-size:13px; font-weight:800; }
.pp-nav { position:absolute; left:0; right:0; bottom:0; background:rgba(255,255,255,.95); backdrop-filter:blur(12px); border-top:1px solid var(--line); display:flex; padding:9px 4px calc(9px + env(safe-area-inset-bottom)); z-index:10; }
.pp-navbtn { flex:1; background:none; border:none; cursor:pointer; font-family:inherit; display:flex; flex-direction:column; align-items:center; gap:3px; color:var(--muted); font-size:10px; font-weight:800; padding:4px 2px; transition:color .15s; }
.pp-navbtn.on { color:var(--green); } .pp-navbtn.on svg { transform:translateY(-1px) scale(1.06); }
.pp-confetti { position:absolute; inset:0; pointer-events:none; overflow:hidden; z-index:30; }
.pp-conf { position:absolute; top:-12px; width:9px; height:13px; border-radius:2px; animation:fall linear forwards; }
@keyframes fall { to { transform:translateY(120vh) rotate(540deg); opacity:.2; } }
.pp-overlay { position:absolute; inset:0; z-index:40; display:flex; flex-direction:column; background:radial-gradient(140% 55% at 50% -10%, #F4FBEF 0%, var(--mint) 55%); }
.pp-otop { padding:16px 18px 6px; display:flex; align-items:center; gap:10px; }
.pp-otop b { font-family:'Fraunces',serif; font-size:19px; font-weight:600; flex:1; }
.pp-x { width:34px; height:34px; border-radius:11px; border:1px solid var(--line); background:#fff; display:grid; place-items:center; cursor:pointer; color:var(--muted); }
.pp-oscroll { flex:1; overflow-y:auto; padding:6px 18px 30px; }
.pp-drop { margin-top:8px; border:2px dashed #CFE3C8; border-radius:24px; background:var(--paper); padding:24px 18px; text-align:center; }
.pp-drop b { display:block; font-family:'Fraunces',serif; font-size:18px; font-weight:600; margin-top:6px; } .pp-drop span { font-size:12.5px; color:var(--muted); font-weight:600; }
.pp-preview { margin-top:14px; border-radius:22px; overflow:hidden; position:relative; background:#000; }
.pp-preview img { width:100%; display:block; max-height:320px; object-fit:cover; }
.pp-analyzing { display:flex; align-items:center; gap:11px; margin-top:14px; padding:15px 16px; background:var(--paper); border:1px solid var(--line); border-radius:18px; }
.pp-spin { animation:spin 1s linear infinite; color:var(--green); } @keyframes spin { to { transform:rotate(360deg); } }
.pp-idname { font-family:'Fraunces',serif; font-size:21px; font-weight:600; line-height:1.1; }
.pp-idlatin { font-size:12.5px; color:var(--muted); font-style:italic; font-weight:600; margin-top:2px; }
.pp-confirm { display:flex; align-items:center; gap:10px; margin-top:14px; padding:12px 14px; background:#F2F8EF; border-radius:16px; }
.pp-confirm span { flex:1; font-size:13px; font-weight:700; }
.pp-iconbtn { width:38px; height:38px; border-radius:12px; border:1.5px solid var(--line); background:#fff; cursor:pointer; display:grid; place-items:center; }
.pp-lowconf { margin-top:14px; border-radius:16px; padding:14px; background:#FFF2D6; border:1px solid #F4E2A8; }
.pp-lowconf .t { font-weight:800; font-size:14px; display:flex; align-items:center; gap:7px; color:#9A6B12; }
.pp-lowconf p { font-size:12.5px; color:#8A6410; font-weight:600; margin:6px 0 12px; line-height:1.45; }
.pp-obs { font-size:13px; font-weight:600; margin-top:10px; line-height:1.5; opacity:.85; }
.pp-depthlabel { font-size:12.5px; font-weight:700; color:var(--muted); margin:13px 0 9px; }
.pp-depth { display:flex; gap:7px; background:#EDF3EB; padding:5px; border-radius:15px; }
.pp-depthbtn { flex:1; border:none; cursor:pointer; font-family:inherit; background:transparent; border-radius:11px; padding:8px 4px; display:flex; flex-direction:column; align-items:center; gap:1px; color:var(--muted); transition:all .15s; }
.pp-depthbtn b { font-size:13px; font-weight:800; } .pp-depthbtn span { font-size:9.5px; font-weight:700; opacity:.8; }
.pp-depthbtn.on { background:#fff; color:var(--green-d); box-shadow:0 4px 10px -4px rgba(30,58,43,.35); }
.pp-depthhint { font-size:11.5px; font-weight:700; color:var(--green-d); text-align:center; margin-top:12px; padding-top:11px; border-top:1px dashed var(--line); }
.pp-caltoggle { width:34px; height:34px; flex:none; align-self:center; border-radius:11px; border:1.5px solid var(--line); background:#fff; cursor:pointer; display:grid; place-items:center; color:var(--muted); transition:all .15s; }
.pp-caltoggle.on { background:var(--green); border-color:var(--green); color:#fff; }
.pp-synccount { display:flex; align-items:center; gap:8px; font-size:12.5px; font-weight:700; color:var(--green-d); margin:13px 0 12px; background:#E3F6E9; padding:10px 12px; border-radius:13px; }
.pp-note { font-size:11px; color:var(--muted); font-weight:600; text-align:center; margin-top:14px; line-height:1.5; }
.pp-hidden { display:none; }
@media (prefers-reduced-motion: reduce) { .pp-mascot,.pp-sweep,.pp-pin,.pp-card,.pp-conf,.pp-spin { animation:none !important; } }
`;

function Mascot({ size = 60 }) {
  return (
    <span className="pp-mascot" style={{ fontSize: size, lineHeight: 1 }} aria-hidden>
      <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
        <ellipse cx="32" cy="58" rx="16" ry="4" fill="#000" opacity=".08" />
        <path d="M22 38h20l-2 16a3 3 0 0 1-3 3H27a3 3 0 0 1-3-3l-2-16Z" fill="#FF8A66" />
        <rect x="20" y="34" width="24" height="7" rx="3.5" fill="#FF7A59" />
        <path d="M32 34c0-9 5-14 13-15-1 9-5 14-13 15Z" fill="#34A86A" />
        <path d="M32 36c0-7-4-11-11-12 1 7 4 11 11 12Z" fill="#2A8C57" />
        <rect x="30.5" y="20" width="3" height="16" rx="1.5" fill="#2A8C57" />
        <circle cx="28" cy="46" r="2" fill="#1E3A2B" /><circle cx="36" cy="46" r="2" fill="#1E3A2B" />
        <path d="M29 50c1.5 1.6 4.5 1.6 6 0" stroke="#1E3A2B" strokeWidth="1.8" strokeLinecap="round" fill="none" />
      </svg>
    </span>
  );
}

function Ring({ value, size = 150, stroke = 15 }) {
  const r = (size - stroke) / 2, c = 2 * Math.PI * r;
  const [n, setN] = useState(0);
  useEffect(() => {
    let raf, start; const dur = 1300;
    const step = (t) => { if (!start) start = t; const p = Math.min((t - start) / dur, 1); setN(Math.round(value * (1 - Math.pow(1 - p, 3)))); if (p < 1) raf = requestAnimationFrame(step); };
    raf = requestAnimationFrame(step); return () => cancelAnimationFrame(raf);
  }, [value]);
  return (
    <svg width={size} height={size} style={{ display: "block", margin: "0 auto" }}>
      <defs><linearGradient id="rg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor="#34A86A" /><stop offset="100%" stopColor="#B6E25A" /></linearGradient></defs>
      <circle cx={size/2} cy={size/2} r={r} stroke="#EDF3EB" strokeWidth={stroke} fill="none" />
      <circle cx={size/2} cy={size/2} r={r} stroke="url(#rg)" strokeWidth={stroke} fill="none" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c-(c*n)/100} transform={`rotate(-90 ${size/2} ${size/2})`} style={{ transition:"stroke-dashoffset .1s linear" }} />
      <text x="50%" y="48%" textAnchor="middle" dominantBaseline="middle" style={{ fontFamily:"Fraunces, serif", fontSize:42, fontWeight:600, fill:"#1E3A2B" }}>{n}</text>
      <text x="50%" y="65%" textAnchor="middle" style={{ fontSize:12, fontWeight:800, fill:"#6E8472" }}>/ 100</text>
    </svg>
  );
}

function MiniRing({ value, size = 52 }) {
  const r = (size - 8) / 2, c = 2 * Math.PI * r;
  return (
    <svg width={size} height={size}>
      <circle cx={size/2} cy={size/2} r={r} stroke="#fff" strokeOpacity=".5" strokeWidth="7" fill="none" />
      <circle cx={size/2} cy={size/2} r={r} stroke="#946A00" strokeWidth="7" fill="none" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c-(c*value)/100} transform={`rotate(-90 ${size/2} ${size/2})`} />
      <text x="50%" y="54%" textAnchor="middle" dominantBaseline="middle" style={{ fontFamily:"Fraunces, serif", fontSize:16, fontWeight:700, fill:"#946A00" }}>{value}</text>
    </svg>
  );
}

function ConfRing({ value, size = 76 }) {
  const stroke = 9, r = (size - stroke) / 2, c = 2 * Math.PI * r;
  const col = value >= 85 ? "#2E9E5E" : value >= 70 ? "#9DCB3B" : "#E59A00";
  return (
    <svg width={size} height={size}>
      <circle cx={size/2} cy={size/2} r={r} stroke="#EDF3EB" strokeWidth={stroke} fill="none" />
      <circle cx={size/2} cy={size/2} r={r} stroke={col} strokeWidth={stroke} fill="none" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c-(c*value)/100} transform={`rotate(-90 ${size/2} ${size/2})`} style={{ transition:"stroke-dashoffset 1s ease" }} />
      <text x="50%" y="44%" textAnchor="middle" dominantBaseline="middle" style={{ fontFamily:"Fraunces, serif", fontSize:21, fontWeight:700, fill:col }}>{value}</text>
      <text x="50%" y="64%" textAnchor="middle" style={{ fontSize:8.5, fontWeight:800, fill:"#6E8472" }}>CONFIANCE</text>
    </svg>
  );
}

function Confetti() {
  const cols = ["#34A86A","#B6E25A","#FFC02E","#FF7A59","#9B7BD4"];
  const bits = Array.from({ length: 26 }, (_, i) => ({ l: Math.random()*100, d: 1.6+Math.random()*1.6, delay: Math.random()*0.4, c: cols[i%cols.length], rot: Math.random()*360 }));
  return <div className="pp-confetti">{bits.map((b,i) => <span key={i} className="pp-conf" style={{ left:b.l+"%", background:b.c, animationDuration:b.d+"s", animationDelay:b.delay+"s", transform:`rotate(${b.rot}deg)` }} />)}</div>;
}

export default function Pousse() {
const [profileOpen, setProfileOpen] = useState(false);  const [tab, setTab] = useState(0);
  const [scan, setScan] = useState("idle");
  const [revealed, setRevealed] = useState(0);
  const [activePin, setActivePin] = useState(null);
  const [celebrate, setCelebrate] = useState(false);
  const [added, setAdded] = useState([]);
  const timers = useRef([]);
  const scanned = scan === "done";
  const [aOpen, setAOpen] = useState(false);
  const [image, setImage] = useState(null);
  const [aStatus, setAStatus] = useState("idle");
  const [result, setResult] = useState(null);
  const [aErr, setAErr] = useState("");
  const [confirmed, setConfirmed] = useState(null);
  const [depth, setDepth] = useState("regulier");
  const [syncDepth, setSyncDepth] = useState("essentiel");
  const [syncOverride, setSyncOverride] = useState({});
  const [syncDone, setSyncDone] = useState(false);
  const camRef = useRef(null), fileRef = useRef(null);

  const startScan = () => {
    setScan("scanning"); setRevealed(0); setActivePin(null);
    timers.current.forEach(clearTimeout); timers.current = [];
    PLANTS.forEach((_,i) => timers.current.push(setTimeout(() => setRevealed(i+1), 350+i*320)));
    timers.current.push(setTimeout(() => setScan("done"), 350+PLANTS.length*320+400));
  };
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const goScore = () => { setTab(0); setCelebrate(true); setTimeout(() => setCelebrate(false), 2600); };
  const openAnalyzer = () => { setAOpen(true); setImage(null); setResult(null); setAStatus("idle"); setConfirmed(null); setAErr(""); setSyncOverride({}); setSyncDone(false); };
  const resetAnalyzer = () => { setImage(null); setResult(null); setAStatus("idle"); setConfirmed(null); setAErr(""); setSyncOverride({}); setSyncDone(false); if (camRef.current) camRef.current.value=""; if (fileRef.current) fileRef.current.value=""; };
  const handleFile = async (e) => {
    const f = e.target.files && e.target.files[0]; if (!f) return;
    try { const url = await resizeImage(f); setImage(url); setResult(null); setAStatus("idle"); setConfirmed(null); setAErr(""); setSyncOverride({}); setSyncDone(false); }
    catch { setAErr("Impossible de lire cette image."); setAStatus("error"); }
  };
  const analyze = async () => {
    if (!image) return; setAStatus("analyzing"); setResult(null); setConfirmed(null);
    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ model: "claude-sonnet-4-6", max_tokens: 1000, messages: [{ role: "user", content: [{ type: "image", source: { type: "base64", media_type: "image/jpeg", data: image.split(",")[1] } }, { type: "text", text: PROMPT }] }] }),
      });
      if (!res.ok) throw new Error("http");
      const data = await res.json();
      const text = (data.content||[]).filter(b=>b.type==="text").map(b=>b.text).join("");
      const parsed = JSON.parse(text.replace(/```json/g,"").replace(/```/g,"").trim());
      if (!parsed.estPlante) { setResult(parsed); setAStatus("noplant"); return; }
      setResult(parsed); setAStatus("done");
    } catch { setAErr("L'analyse n'a pas abouti. Vérifie ta connexion et réessaie."); setAStatus("error"); }
  };
  const addToGarden = () => {
    if (!result) return;
    setAdded(a => [...a, { nom: result.nom, emoji: "🌿", x: 30+Math.random()*44, y: 28+Math.random()*40, sante: result.sante?.etat||"Vigoureux" }]);
    setScan("done"); setAOpen(false); setTab(1);
  };

  const lowConf = result && typeof result.confiance === "number" && result.confiance < 70;
  const showPlantNet = (aStatus === "done" && lowConf) || confirmed === false;
  const allPins = [...PLANTS, ...added.map((a,i) => ({ ...a, id:"a"+i, type:"Ajoutée", added:true }))];

  return (
    <div className="pp">
      <style>{CSS}</style>
      <div className="pp-frame">
        {celebrate && <Confetti />}
        <input ref={camRef} type="file" accept="image/*" capture="environment" className="pp-hidden" onChange={handleFile} />
        <input ref={fileRef} type="file" accept="image/*" className="pp-hidden" onChange={handleFile} />
        <div className="pp-top">
          <div className="pp-brand"><div className="pp-mark"><Sprout size={19} /></div><div className="pp-name">Pous<b>se</b></div></div>
          <div style={{ display:"flex", alignItems:"center", gap:8 }}>
  {scanned && <div className="pp-streak"><Flame size={14} /> 3 sem.</div>}
  <div style={{ position:"relative" }}>
    <button onClick={() => setProfileOpen(o => !o)} style={{ width:34, height:34, borderRadius:"50%", border:"2px solid var(--green)", background:"#F1F8EE", cursor:"pointer", display:"grid", placeItems:"center", color:"var(--green)" }}>
      <Users size={17} />
    </button>
    {profileOpen && (
      <div style={{ position:"absolute", right:0, top:42, background:"#fff", border:"1px solid var(--line)", borderRadius:14, padding:"6px 0", minWidth:160, boxShadow:"0 8px 24px -8px rgba(30,58,43,.3)", zIndex:50 }}>
        <div style={{ padding:"10px 14px", fontSize:13, fontWeight:700, color:"var(--muted)", borderBottom:"1px solid var(--line)" }}>Mon compte</div>
        <button style={{ width:"100%", padding:"10px 14px", background:"none", border:"none", cursor:"pointer", textAlign:"left", fontSize:13, fontWeight:700, color:"var(--ink)" }}>Se connecter</button>
        <button style={{ width:"100%", padding:"10px 14px", background:"none", border:"none", cursor:"pointer", textAlign:"left", fontSize:13, fontWeight:700, color:"var(--ink)" }}>Créer un compte</button>
      </div>
    )}
  </div>
</div>        </div>
        <div className="pp-scroll">
          {tab === 0 && !scanned && (
            <>
              <div className="pp-hero"><div className="pp-herobig">🌿</div><h2>Ton jardin,<br />en pleine forme.</h2><p>Pousse cartographie tes plantes, comprend leur âge et leur santé, et te dit quoi faire — au bon moment, sans prise de tête.</p></div>
              <div className="pp-values">
                <div className="pp-vcard"><div className="ico" style={{ background:"#E3F6E9", color:"var(--green)" }}><Scan size={20} /></div><b>Scanne</b><span>photo réelle</span></div>
                <div className="pp-vcard"><div className="ico" style={{ background:"#FFF2D6", color:"#E59A00" }}><Sparkles size={20} /></div><b>Plan perso</b><span>selon l'âge</span></div>
                <div className="pp-vcard"><div className="ico" style={{ background:"#FFE7E1", color:"var(--coral)" }}><Bell size={20} /></div><b>Rappels</b><span>au bon jour</span></div>
              </div>
              <div className="pp-teaser"><MiniRing value={78} /><div><b>Découvre ton Score Jardin</b><span>Un bilan de santé global</span></div></div>
              <div style={{ display:"flex", alignItems:"flex-end", gap:10, marginTop:18 }}><Mascot size={66} /><div className="pp-bubble" style={{ flex:1, marginBottom:6 }}>Salut ! Montre-moi une plante et je m'occupe du reste 🌱</div></div>
              <div style={{ marginTop:18 }}><button className="pp-cta primary" onClick={openAnalyzer}><Camera size={18} /> Identifier une plante</button></div>
              <div style={{ marginTop:11 }}><button className="pp-cta ghost" onClick={() => setTab(1)}><Scan size={18} /> Cartographier le jardin</button></div>
            </>
          )}
          {tab === 0 && scanned && (
            <>
              <div className="pp-eyebrow">Bilan du jardin</div>
              <div className="pp-scorecard"><Ring value={78} /><div className="pp-scorelabel">En pleine forme 🌿</div><div className="pp-scoresub">2 plantes à surveiller · 1 fragile</div>
                <div className="pp-bars">{SUBSCORES.map((s,i) => <div className="pp-bar" key={i}><div className="lab"><span>{s.label}</span><span style={{ color:s.c }}>{s.val}</span></div><div className="pp-track"><div className="pp-fill" style={{ width:s.val+"%", background:s.c }} /></div></div>)}</div>
              </div>
              <div style={{ display:"flex", alignItems:"flex-end", gap:10, marginTop:16 }}><Mascot size={56} /><div className="pp-bubble" style={{ flex:1, marginBottom:4 }}>Ton buis montre des signes de pyrale 🐛 — on s'en occupe cette semaine ?</div></div>
              <div style={{ display:"flex", gap:10, marginTop:16 }}>
                <button className="pp-cta primary sm" style={{ flex:1 }} onClick={openAnalyzer}><Camera size={16} /> Identifier</button>
                <button className="pp-cta ghost sm" style={{ flex:1 }} onClick={() => setTab(2)}>Mon plan</button>
              </div>
            </>
          )}
          {tab === 1 && (
            <>
              <div className="pp-eyebrow">Étape 1 — Cartographie</div>
              <div className="pp-h1">{scanned ? "Ton jardin cartographié." : "Cartographie ton jardin."}</div>
              <div className="pp-sub">{scanned ? "Touche une plante pour sa fiche." : "Filme ton jardin, ou identifie tes plantes une à une."}</div>
              <div className="pp-plot">
                <div className="pp-bed" style={{ left:"55%", top:"12%", width:"38%", height:"34%" }} />
                <div className="pp-bed" style={{ left:"14%", top:"34%", width:"30%", height:"30%" }} />
                <div className="pp-path" style={{ left:"47%", top:"8%", width:"8%", height:"60%" }} />
                <div className="pp-terrasse" />
                {scan === "scanning" && <div className="pp-sweep" />}
                {(scan !== "idle" || added.length > 0) && (scan === "scanning" ? PLANTS.slice(0, revealed) : allPins).map(p => (
                  <div key={p.id} className={"pp-pin"+(activePin===p.id?" active":"")} style={{ left:p.x+"%", top:p.y+"%" }} onClick={() => setActivePin(activePin===p.id?null:p.id)}>
                    <div className="pp-pinav" style={{ borderColor:HEALTH[p.sante]?.c||"#34A86A" }}>{p.emoji}</div>
                    <div className="pp-pintag">{p.nom}</div>
                  </div>
                ))}
                {scan === "scanning" && <div className="pp-scanchip"><Scan size={14} /> {revealed} plantes</div>}
              </div>
              {scan === "idle" && added.length === 0 && (
                <>
                  <div className="pp-capture">
                    <div className="pp-capcard" onClick={startScan}><Video size={22} /><b>Filmer</b><span>balade-toi</span></div>
                    <div className="pp-capcard" onClick={openAnalyzer}><Camera size={22} /><b>Photo</b><span>une plante</span></div>
                  </div>
                  <div style={{ marginTop:16 }}><button className="pp-cta primary" onClick={startScan}><Scan size={18} /> Lancer le scan</button></div>
                </>
              )}
              {(scanned || added.length > 0) && (
                <>
                  {activePin && (() => { const p = allPins.find(x=>x.id===activePin); if (!p) return null; const H = HEALTH[p.sante]||HEALTH.Vigoureux; return (
                    <div className="pp-card"><div className="pp-row"><div className="pp-avatar" style={{ borderColor:H.c }}>{p.emoji}</div><div style={{ flex:1 }}><div className="pp-ttl">{p.nom}</div><div className="pp-meta">{p.type}{p.age?` · ${p.age} · ${p.stage}`:""}</div></div><span className="pp-badge" style={{ background:H.bg, color:H.c }}>{p.sante}</span></div>{p.santePct?<div className="pp-bar" style={{ marginTop:12 }}><div className="lab"><span>Santé</span><span style={{ color:H.c }}>{p.santePct}</span></div><div className="pp-track"><div className="pp-fill" style={{ width:p.santePct+"%", background:H.c }} /></div></div>:null}</div>
                  ); })()}
                  <div style={{ marginTop:14 }}><button className="pp-cta primary" onClick={openAnalyzer}><Camera size={18} /> Identifier une plante</button></div>
                  <div style={{ marginTop:11 }}><button className="pp-cta sun" onClick={goScore}><Sparkles size={18} /> Voir mon Score Jardin</button></div>
                </>
              )}
            </>
          )}
          {tab === 2 && (
            <>
              <div className="pp-eyebrow">Étape 2 — Plan personnalisé</div>
              <div className="pp-h1">Chaque plante, son plan sur mesure.</div>
              <div className="pp-sub">Les soins sont calés sur l'<b>âge</b> et la <b>santé</b> détectés.</div>
              <div className="pp-persobar" style={{ background:"#FFF2D6", color:"#946A00" }}><AlertTriangle size={14} /> 3 plantes nécessitent une attention particulière</div>
              {PLANTS.map(p => { const H = HEALTH[p.sante]; return (
                <div className="pp-card" key={p.id}>
                  <div className="pp-row"><div className="pp-avatar" style={{ borderColor:H.c }}>{p.emoji}</div><div style={{ flex:1 }}><div className="pp-ttl">{p.nom}</div><div className="pp-meta">{p.age} · {p.stage}</div></div><span className="pp-badge" style={{ background:H.bg, color:H.c }}>{p.sante}</span></div>
                  <div style={{ marginTop:8 }}>{p.taches.map((t,i) => (
                    <div className="pp-task" key={i}><span className="pp-dot" style={{ background:t.urgent?"var(--coral)":"var(--green)" }} /><div style={{ flex:1 }}><div style={{ display:"flex", gap:8, alignItems:"center" }}><b>{t.t}</b>{t.urgent&&<span className="pp-mini">Urgent</span>}</div><div className="pp-when">{t.when} · {t.freq}</div><div className="pp-why">↳ {t.perso}</div></div></div>
                  ))}</div>
                </div>
              ); })}
              <div style={{ marginTop:16 }}><button className="pp-cta primary" onClick={() => setTab(3)}>Programmer tout ça <ArrowRight size={17} /></button></div>
            </>
          )}
          {tab === 3 && (
            <>
              <div className="pp-eyebrow">Étape 3 — Agenda</div>
              <div className="pp-h1">L'entretien, sans y penser.</div>
              <div className="pp-sub">Une notification le bon jour.</div>
              <div className="pp-monthbar">{["Mai","Juin","Juil.","Août","Sept.","Oct."].map((m,i) => <div key={m} className={"pp-month"+(i===1?" on":"")}>{m}</div>)}</div>
              <div className="pp-card" style={{ background:"linear-gradient(110deg,#FFF6DE,#FFEFC2)", borderColor:"#F4E2A8" }}><div className="pp-row"><div className="pp-avatar" style={{ background:"#fff", borderColor:"var(--sun)", fontSize:20 }}>🔔</div><div><div className="pp-ttl">3 soins cette semaine</div><div className="pp-meta">Rappel la veille à 18 h</div></div></div></div>
              {[{d:"Auj.",m:"",t:"Inspecter le buis",c:"var(--coral)",e:"🌿"},{d:"14",m:"Juin",t:"Apport de fer — hortensia",c:"var(--sun)",e:"🌸"},{d:"18",m:"Juin",t:"Traiter le rosier",c:"var(--coral)",e:"🌹"},{d:"28",m:"Juin",t:"Tailler la lavande",c:"var(--green)",e:"💜"}].map((e,i) => (
                <div className="pp-agitem" key={i}><div className="pp-agday"><div className="d">{e.d}</div><div className="m">{e.m}</div></div><div className="pp-avatar" style={{ width:38, height:38, fontSize:18, borderColor:e.c }}>{e.e}</div><div style={{ flex:1 }}><b style={{ fontSize:14, fontWeight:800 }}>{e.t}</b></div></div>
              ))}
              <div style={{ marginTop:12 }}><button className="pp-cta bloom" onClick={() => setTab(4)}><Users size={18} /> Trouver un pro</button></div>
            </>
          )}
          {tab === 4 && (
            <>
              <div className="pp-eyebrow">Étape 4 — Mise en relation</div>
              <div className="pp-h1">Des pros près de chez toi.</div>
              <div className="pp-sub">Pousse leur transmet ta carte et la liste des soins.</div>
              {PROS.map((p,i) => (
                <div className="pp-card" key={i}>
                  <div className="pp-row"><div className="pp-avatar" style={{ background:"#F1F8EE" }}>{p.emoji}</div><div style={{ flex:1 }}><div className="pp-ttl">{p.nom}</div><div className="pp-meta">{p.spe}</div></div><span className="pp-pill">{p.dispo}</span></div>
                  <div style={{ display:"flex", alignItems:"center", gap:12, marginTop:11, fontSize:12.5, color:"var(--muted)", fontWeight:700 }}><span className="pp-stars"><Star size={13} fill="var(--sun)" color="var(--sun)" /> {p.note.toFixed(1)}</span><span>{p.avis} avis</span><span><MapPin size={12} style={{ verticalAlign:-1 }} /> {p.dist}</span><span style={{ marginLeft:"auto", color:"var(--green-d)", fontWeight:800 }}>{p.prix}</span></div>
                  <div style={{ marginTop:12 }}><button className="pp-cta bloom sm">Demander un devis <ChevronRight size={16} /></button></div>
                </div>
              ))}
            </>
          )}
        </div>
        <div className="pp-nav">{TABS.map(t => { const Icon = t.icon; return <button key={t.id} className={"pp-navbtn"+(tab===t.id?" on":"")} onClick={() => setTab(t.id)}><Icon size={20} /> {t.label}</button>; })}</div>
        {aOpen && (
          <div className="pp-overlay">
            <div className="pp-otop"><div className="pp-mark"><Camera size={17} /></div><b>Identifier une plante</b><button className="pp-x" onClick={() => setAOpen(false)}>✕</button></div>
            <div className="pp-oscroll">
              {!image && aStatus !== "error" && (
                <>
                  <div className="pp-sub" style={{ marginTop:4 }}>Prends une photo nette d'une plante.</div>
                  <div className="pp-drop"><Mascot size={62} /><b>Montre-moi une plante</b><span>Cadre bien les feuilles ou la fleur</span>
                    <div className="pp-capture"><button className="pp-cta primary" style={{ flex:1 }} onClick={() => camRef.current.click()}><Camera size={18} /> Photo</button><button className="pp-cta ghost" style={{ flex:1 }} onClick={() => fileRef.current.click()}><ImagePlus size={18} /> Choisir</button></div>
                  </div>
                </>
              )}
              {image && aStatus !== "error" && <div className="pp-preview"><img src={image} alt="plante" />{aStatus==="analyzing"&&<div className="pp-sweep" />}</div>}
              {image && aStatus === "idle" && <div className="pp-capture" style={{ marginTop:13 }}><button className="pp-cta primary" style={{ flex:1 }} onClick={analyze}><ScanLine size={18} /> Analyser</button><button className="pp-cta ghost sm" onClick={resetAnalyzer}><RefreshCw size={16} /></button></div>}
              {aStatus === "analyzing" && <div className="pp-analyzing"><RefreshCw size={20} className="pp-spin" /><div style={{ fontWeight:700, fontSize:14 }}>J'observe ta plante…</div></div>}
              {aStatus === "noplant" && <div className="pp-card"><Mascot size={46} /><div className="pp-bubble">{result?.messageMascotte||"Pas de plante reconnue 🌱"}</div><button className="pp-cta lime" style={{ marginTop:14 }} onClick={resetAnalyzer}><Camera size={17} /> Reprendre</button></div>}
              {aStatus === "error" && <div className="pp-card" style={{ background:"#FFE7E1" }}><b style={{ color:"#C0392B" }}>Petit pépin 🌿</b><p style={{ fontSize:12.5, color:"#A23B2B", fontWeight:600, margin:"5px 0 12px" }}>{aErr}</p><button className="pp-cta primary" onClick={image?analyze:resetAnalyzer}><RefreshCw size={16} /> Réessayer</button></div>}
              {aStatus === "done" && result && (
                <>
                  <div className="pp-card">
                    <div className="pp-row"><ConfRing value={Math.round(result.confiance)} /><div style={{ flex:1 }}><div className="pp-idname">{result.nom}</div><div className="pp-idlatin">{result.nomLatin}</div></div></div>
                    {confirmed===null&&<div className="pp-confirm"><span>C'est bien ça ?</span><button className="pp-iconbtn" style={{ color:"#2E9E5E" }} onClick={() => setConfirmed(true)}><ThumbsUp size={18} /></button><button className="pp-iconbtn" style={{ color:"#C0392B" }} onClick={() => setConfirmed(false)}><ThumbsDown size={18} /></button></div>}
                    {confirmed===true&&<div className="pp-confirm" style={{ background:"#E3F6E9" }}><Check size={17} color="#2E9E5E" /><span style={{ color:"#2A8C57" }}>Parfait, ton plan est prêt 👇</span></div>}
                  </div>
                  {showPlantNet && <div className="pp-lowconf"><div className="t"><AlertTriangle size={16} /> Confiance limitée</div><p>Autres pistes : {result.alternatives?.join(", ")}.</p><button className="pp-cta lime" onClick={() => window.open("https://identify.plantnet.org/","_blank")}><ExternalLink size={16} /> Vérifier Pl@ntNet</button></div>}
                  {result.sante && (() => { const H = HEALTH[result.sante.etat]||HEALTH["À surveiller"]; return (
                    <div className="pp-card"><div className="pp-eyebrow"><Heart size={13} /> État de santé</div><span className="pp-badge" style={{ background:H.bg, color:H.c }}>{result.sante.etat}</span>
                      <div className="pp-bar" style={{ marginTop:11 }}><div className="lab"><span>Vigueur</span><span style={{ color:H.c }}>{result.sante.score}</span></div><div className="pp-track"><div className="pp-fill" style={{ width:result.sante.score+"%", background:H.c }} /></div></div>
                      <div className="pp-obs">{result.sante.observations}</div>
                    </div>
                  ); })()}
                  {result.age && <div className="pp-card"><div className="pp-eyebrow"><Clock size={13} /> Maturité</div><span style={{ fontFamily:"Fraunces, serif", fontSize:20, fontWeight:600 }}>{result.age.estimation}</span><span className="pp-badge" style={{ background:"#F2F8EF", color:"var(--green-d)", marginLeft:8 }}>{result.age.stade}</span><div className="pp-meta" style={{ marginTop:3 }}>{result.age.note}</div></div>}
                  {result.plan?.length > 0 && (
                    <div className="pp-card">
                      <div className="pp-eyebrow"><Scissors size={13} /> Plan d'entretien</div>
                      {result.plan.map((t,i) => (
                        <div className="pp-task" key={i}><span className="pp-dot" style={{ background:t.urgent?"var(--coral)":"var(--green)" }} /><div style={{ flex:1 }}><b>{t.tache}</b>{t.urgent&&<span className="pp-mini" style={{ marginLeft:6 }}>Urgent</span>}<div className="pp-when">{t.quand} · {t.frequence}</div><div className="pp-why">↳ {t.pourquoi}</div></div></div>
                      ))}
                    </div>
                  )}
                  {result.messageMascotte && <div style={{ display:"flex", gap:11, alignItems:"flex-end", marginTop:16 }}><Mascot size={48} /><div className="pp-bubble" style={{ flex:1 }}>{result.messageMascotte}</div></div>}
                  <div style={{ marginTop:16 }}><button className="pp-cta primary" onClick={addToGarden}><Plus size={17} /> Ajouter à mon jardin</button></div>
                  <div style={{ marginTop:11 }}><button className="pp-cta ghost" onClick={resetAnalyzer}><Camera size={17} /> Analyser une autre plante</button></div>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}