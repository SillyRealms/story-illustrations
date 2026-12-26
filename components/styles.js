// Host colors, 4/8/16/24 spacing, 14px controls, 600 emphasis. Save or draw is the only filled action.
export default `
.sri {
  --ink:var(--text,light-dark(#242427,#efeff1)); --sub:var(--text-secondary,var(--text-muted,light-dark(#56565a,#c5c5cb)));
  --paper:var(--surface,light-dark(#fff,#222225)); --rule:var(--stroke,color-mix(in srgb,var(--ink) 12%,transparent));
  --edge:var(--control-border,color-mix(in srgb,var(--ink) 32%,transparent));
  --hover:color-mix(in srgb,var(--ink) 6%,transparent);
  font:400 14px/1.6 var(--font-ui,system-ui,sans-serif); color:var(--ink);
  container-type:inline-size; overflow-wrap:anywhere;
}
html:not([data-theme]) .sri{color-scheme:dark}
.sri *{box-sizing:border-box;min-width:0}
.sri :is(button,input,textarea){font:inherit;color:inherit;border-radius:8px;max-width:100%}
.sri :is(input:not([type=checkbox]),textarea){width:100%;padding:8px 12px;background:var(--paper);border:1px solid var(--edge);font-weight:400}
.sri input[type=checkbox]{width:16px;height:16px;accent-color:var(--accent);margin:0}
.sri textarea{display:block;resize:vertical;line-height:1.65;min-height:72px}
.sri :is(button,input,textarea,summary):focus-visible{outline:2px solid var(--focus,var(--ink));outline-offset:2px}
.sri button{border:0;background:transparent;cursor:pointer;min-height:36px;padding:6px 12px;font-weight:500}
.sri button:not(:disabled):hover{background:var(--hover)}
.sri button.primary{background:var(--ink);color:var(--paper);font-weight:600;padding-inline:20px}
.sri button.primary:not(:disabled):hover{background:color-mix(in srgb,var(--ink) 88%,var(--paper))}
.sri button.line{border:1px solid var(--edge)}
.sri button:disabled{opacity:.48;cursor:default}
.sri .row{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.sri .between{justify-content:space-between}
.sri .end{justify-content:flex-end}
.sri .stack,.sri.stage.stack{display:grid;gap:16px}
.sri .pair{display:grid;grid-template-columns:1fr 1fr;gap:16px}
.sri .field{display:grid;gap:6px;align-content:start;font-weight:500}
.sri :is(small,.note){font-size:13px;font-weight:400;color:var(--sub);line-height:1.6}
.sri .danger,.sri [role=alert]{color:var(--danger,light-dark(#a32d20,#ffaba3))}
.sri h2{font:600 16px/1.5 var(--font-ui,system-ui,sans-serif);margin:0}
.sri p{margin:0}
.sri details>summary{cursor:pointer;font-weight:600;padding:8px 0}
.sri details[open]>summary{margin-bottom:8px}
.sri pre{font-size:13px;white-space:pre-wrap;overflow-wrap:anywhere;max-height:240px;overflow:auto;padding:12px;background:var(--hover);border-radius:8px;margin:0}
.sri .section{padding-top:20px;border-top:1px solid var(--rule)}
.sri .notice{background:var(--hover);padding:12px 16px;border-radius:10px}
.sri.settings{width:100%;padding:4px 0 16px;margin:0}
.sri .layout{display:grid;gap:22px}
.sri .list{display:flex;gap:10px;overflow-x:auto;padding:3px;scrollbar-width:thin}
.sri .list:empty{display:none}
.sri .list button{flex:0 0 228px;display:grid;text-align:start;gap:4px;padding:10px 14px;border-radius:10px;border:1px solid var(--rule)}
.sri .list button[aria-current=true]{background:color-mix(in srgb,var(--accent,var(--ink)) 8%,transparent);border-color:var(--accent,var(--ink))}
.sri .badge{font-size:11px;font-weight:600;color:var(--accent,var(--ink))}
.sri .workspace{display:grid;gap:24px;grid-template-columns:minmax(0,1.42fr) minmax(340px,1fr);align-items:start}
.sri .dimensions{padding-left:24px;border-left:1px solid var(--rule);gap:12px}
.sri .dimensions>.row:has(.swap){margin-block:-8px}
.sri .dimensions .swap{padding:2px;min-height:28px;color:var(--accent,var(--ink));font-size:13px}
.sri .dimensions details .pair:has(.segments){grid-template-columns:1fr}
.sri .choice{position:relative;font-weight:400}
.sri .picker{width:100%;padding:8px 12px;display:flex;gap:8px;align-items:center;justify-content:space-between;text-align:left;background:var(--paper);border:1px solid var(--edge);font-weight:400}
.sri .picker svg{flex:none}
.sri .picker[aria-expanded=true] svg{transform:rotate(180deg)}
.sri .choice [role=listbox]{margin-top:4px;background:var(--paper);border:1px solid var(--rule);border-radius:10px;max-height:180px;overflow:auto;padding:5px}
.sri .choice.popup [role=listbox]{position:absolute;inset-inline:0;z-index:2;box-shadow:0 6px 24px rgb(0 0 0 / .12)}
.sri .choice [role=option]{display:block;width:100%;text-align:left}
.sri .choice [role=option][aria-selected=true]{background:var(--accent-selected,var(--hover));font-weight:600}
.sri .choice [role=option]:focus-visible{outline-offset:-2px}
.sri .segments,.sri .sizes{display:flex;gap:6px}
.sri .segments{border-radius:9px;background:var(--hover);padding:3px}
.sri .segments button{flex:auto;font-size:13px;min-height:32px}
.sri .segments button[aria-pressed=true]{background:var(--paper);box-shadow:0 1px 4px rgb(0 0 0/.08)}
.sri .sizes button{flex:1;padding:10px 4px;border:1px solid var(--rule);font-size:12px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px}
.sri .sizes button[aria-pressed=true]{color:var(--accent,var(--ink));border-color:currentColor;background:color-mix(in srgb,currentColor 6%,transparent);font-weight:600}
.sri .sizes i{display:inline-block;border:1.5px solid;border-radius:2px}
.sri .shelf{margin-bottom:10px}
.sri .meter{font-variant-numeric:tabular-nums}
.sri.stage{--ink:var(--reading-text,var(--text,light-dark(#242427,#efeff1)));--paper:var(--reading-surface,var(--surface,light-dark(#fff,#222225)));--sub:var(--reading-muted,var(--text-muted,light-dark(#56565a,#c5c5cb)));width:100%;margin:0;font-size:13px;line-height:1.5}
.sri.stage.stack{gap:10px;padding-block:4px}

.sri.stage .stack{gap:10px}
.sri.stage .notice{padding:10px}
.sri.stage button{padding-inline:8px}
.sri.stage .primary{background:var(--accent,var(--ink));color:var(--accent-text,var(--paper));padding-inline:12px}
.sri.stage button.primary:not(:disabled):hover{background:color-mix(in srgb,var(--accent,var(--ink)) 90%,var(--ink))}
.sri.stage .empty{display:grid;text-align:center;gap:4px;padding-bottom:6px}
.sri.stage .empty strong{font-size:15px}
.sri .landscape{width:min(76%,230px);justify-self:center;color:var(--accent,var(--sub))}
@container sr-aside (height < 315px){
  .sri.stage .landscape{display:none}
}
@container sr-aside (height < 230px){
  .sri.stage .empty{display:none}
}
.sri.stage .canvas{
  --sri-min:112px;--sri-limit:max(var(--sri-min),min(74dvh,100cqh - 8px));
  position:relative;justify-self:center;width:min(100%,max(154px,var(--sri-limit) * var(--sri-ratio)));
}
.sri.stage .canvas>.notice{min-height:var(--sri-min);padding:10px 46px 52px}
.sri.stage .sr-only{position:absolute;clip-path:inset(50%);width:1px;height:1px;overflow:hidden;white-space:nowrap}
.sri.stage .picture{display:block;position:relative;overflow:hidden;background:transparent;width:100%;padding:0;cursor:zoom-in;border-radius:12px}
.sri .picture img{display:block;width:100%;aspect-ratio:auto var(--sri-ratio);min-height:var(--sri-min);max-height:var(--sri-limit);object-fit:contain}
.sri.stage .glass{
  display:grid;place-items:center;position:absolute;width:34px;height:34px;min-height:0;border-radius:50%;
  padding:0;color:white;background:rgb(22 21 24 / .46);backdrop-filter:blur(8px);box-shadow:0 1px 5px #0001;
}
.sri.stage .glass svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
.sri.stage .glass:hover,.sri.stage .glass:focus-visible,.sri.stage .picture:hover .expand{background:rgb(22 21 24 / .72)}
.sri.stage .canvas button:focus-visible,.sri.stage .viewer button.glass:focus-visible{outline:2px solid white;outline-offset:-3px}
.sri .expand{bottom:10px;right:10px}
.sri .more{bottom:10px;right:50px}
.sri .slide{top:50%;transform:translateY(-50%)}
.sri .prev{left:10px}
.sri .next{right:10px}
.sri .dismiss{top:10px;right:10px;z-index:1}
@media (hover:hover) and (pointer:fine){
  .sri .canvas:not(:hover):not(:has(:focus-visible)) .slide{opacity:0;pointer-events:none}
  .sri .canvas:not(:hover):not(:has(:focus-visible)) :is(.expand,.more){opacity:.8}
}
@media (prefers-reduced-motion:no-preference){
  .sri .glass{transition:opacity .16s,background .16s}
}
@media (hover:none),(pointer:coarse){
  .sri.stage .glass{width:40px;height:40px}
  .sri.stage .more{right:56px}
  .sri.stage .canvas{--sri-min:136px}
}
.sri.stage .toolbar{display:flex;align-items:center;justify-content:flex-end;gap:6px;flex-wrap:wrap}
.sri.stage .toolbar button{padding-inline:12px}
.sri.stage .viewer{margin:auto;max-height:90dvh}
.sri.stage .viewer.zoom{background:transparent;overflow:hidden}
.sri.stage .viewer.zoom img{max-height:90dvh;max-width:94vw}
.sri.stage .viewer.info{width:min(480px,94vw);overflow:hidden}
.sri.stage .info-body{padding:22px;max-height:90dvh;overflow:auto;overscroll-behavior:contain;gap:14px}
.sri.stage .info-body p{white-space:pre-wrap;line-height:1.75;margin-top:4px;font-size:14px}
.sri.stage .info-body>.row{padding:0 42px 0 0;font-variant-numeric:tabular-nums}
.sri.stage .info-body>.row+small{margin-top:-10px}
.sri.stage .viewer.info .dismiss{background:var(--hover);color:var(--ink)}
.sri .lightbox{padding:0;max-width:96vw;max-height:94dvh;overflow:auto;border:none;background:var(--paper);color:var(--ink);border-radius:12px}
.sri .lightbox img{display:block;max-width:94vw;max-height:calc(94dvh - 60px);object-fit:contain}
.sri .lightbox::backdrop{background:rgb(0 0 0 / .75)}
.sri .lightbox .row{padding:8px 12px}
.sri .loading{width:16px;height:16px;border:2px solid var(--edge);border-top-color:currentColor;border-radius:50%}
@media(prefers-reduced-motion:no-preference){.sri .loading{animation:sri-spin .8s linear infinite}}
@keyframes sri-spin{to{transform:rotate(360deg)}}
@container(max-width:820px){
  .sri .workspace{grid-template-columns:1fr;gap:20px}
  .sri .dimensions{padding:20px 0 0;border-left:none;border-top:1px solid var(--rule)}
}
@container(max-width:520px){
  .sri .pair:not(.compact){grid-template-columns:1fr}
  .sri .pair{gap:12px}
  .sri.settings button{padding-inline:8px}
  .sri.settings .shelf{align-items:baseline}
  .sri.settings .shelf .row{gap:2px}
  .sri.settings :is(input,textarea){font-size:16px}
}
`;
