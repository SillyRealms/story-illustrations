// Host colors, 4/8/16/24 spacing, 14px controls, 600 emphasis. Save or draw is the only filled action.
export default `
.sri {
  --ink:var(--text,light-dark(#242427,#efeff1)); --sub:var(--text-secondary,var(--text-muted,light-dark(#56565a,#c5c5cb)));
  --paper:var(--surface,light-dark(#fff,#222225)); --rule:var(--stroke,color-mix(in srgb,var(--ink) 12%,transparent));
  --edge:var(--control-border,color-mix(in srgb,var(--ink) 32%,transparent));
  --tint:var(--accent,var(--ink)); --divider:color-mix(in srgb,var(--ink) 10%,transparent);
  --hover:color-mix(in srgb,var(--ink) 6%,transparent);
  font:400 14px/1.6 var(--font-ui,system-ui,sans-serif); color:var(--ink);
  container-type:inline-size; overflow-wrap:anywhere;
}
.sri *{box-sizing:border-box;min-width:0}
.sri :is(button,input,textarea){font:inherit;color:inherit;border-radius:8px;max-width:100%}
.sri :is(input:not([type=checkbox],[type=radio]),textarea){width:100%;padding:8px 12px;background:var(--paper);border:1px solid var(--edge);font-weight:400}
.sri :is(input,textarea)::placeholder{color:var(--text-muted,var(--sub));opacity:1}
.sri input:is([type=checkbox],[type=radio]){width:16px;height:16px;accent-color:var(--tint);margin:0;flex:none}
.sri textarea{display:block;resize:vertical;line-height:1.65;min-height:72px}
.sri :is(button,input,textarea,summary):focus-visible{outline:2px solid var(--focus,var(--ink));outline-offset:2px}
.sri button{border:0;background:transparent;cursor:pointer;min-height:var(--control-height,36px);padding:6px 12px;font-weight:500}
.sri button:not(:disabled):hover{background:var(--hover)}
.sri button.primary{background:var(--action-primary-bg,var(--tint));color:var(--action-primary-fg,var(--paper));font-weight:600;padding-inline:14px}
.sri button.primary:not(:disabled):hover{background:var(--action-primary-hover,color-mix(in srgb,var(--tint) 88%,var(--ink)))}
.sri button.line{border:1px solid var(--edge)}
.sri button:disabled{opacity:.48;cursor:default}
.sri .row{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.sri .between{justify-content:space-between}
.sri .end{justify-content:flex-end}
.sri .stack,.sri.stack{display:grid;gap:16px}
.sri .pair{display:grid;grid-template-columns:1fr 1fr;gap:16px}
.sri .field{display:grid;gap:6px;align-content:start;font-weight:600}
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
.sri.settings button{font-size:13px}
.sri.settings button.primary:disabled{opacity:1;background:var(--surface-raised,var(--hover));color:var(--sub);border:1px solid var(--rule)}
.sri.settings :is(input:not([type=checkbox],[type=radio]),textarea,.picker){background:var(--canvas,var(--paper));border-color:var(--rule)}
.sri.settings textarea{font-size:15px;line-height:1.8}
.sri .layout{display:grid;gap:24px}
.sri.settings .layout>fieldset{padding:20px;margin:0;border:1px solid var(--rule);border-radius:var(--radius-card,12px);background:var(--paper)}
.sri .confirm{width:min(420px,94vw);margin-inline:auto}
.sri .confirm>.stack{padding:20px}
.sri .defaults{display:grid;border:none;margin:0;padding:0;max-height:min(44dvh,240px);overflow:auto;overscroll-behavior:contain}
.sri .defaults legend{padding:0 0 4px;color:var(--sub);font-size:13px}
.sri .defaults label{padding:8px 0;border-top:1px solid var(--rule);cursor:pointer}
.sri .defaults label:has(:checked){color:var(--tint);font-weight:600}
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
.sri.stage {
  --ink:var(--reading-text,var(--text)); --paper:var(--reading-surface,var(--surface));
  --sub:var(--reading-muted,var(--text-muted));
  width:100%;margin:0;padding:8px;gap:12px;box-sizing:border-box;
  background:var(--paper);border-radius:20px;border:1px solid var(--divider);
  box-shadow:inset 0 1px 0 rgb(255 255 255 / 12%),0 4px 16px rgb(0 0 0 / 6%);
}
@supports (backdrop-filter:blur(1px)) or (-webkit-backdrop-filter:blur(1px)) {
  .sri.stage {
    background:
      radial-gradient(ellipse 75% 60% at 0 0,color-mix(in srgb,var(--tint) 10%,transparent),transparent),
      linear-gradient(150deg,rgb(255 255 255 / 5%),transparent 55%),
      color-mix(in srgb,var(--paper) 70%,transparent);
    -webkit-backdrop-filter:blur(24px) saturate(150%);backdrop-filter:blur(24px) saturate(150%);
  }
}
@media (prefers-reduced-transparency:reduce),(prefers-contrast:more),(forced-colors:active) {
  .sri.stage{background:var(--paper);-webkit-backdrop-filter:none;backdrop-filter:none}
}
.sri .panel-title{display:flex;align-items:center;gap:8px;font-size:14px;font-weight:600}
.sri .panel-title svg{color:var(--tint);flex:none}
.sri.stage .stack{gap:12px}
.sri.stage :is(.notice,.draw-form){padding:8px;background:transparent}
.sri.stage button{padding-inline:8px}
.sri.stage .primary{padding-inline:12px}
.sri.stage .draw-form small:last-child{border-top:1px solid var(--divider);padding-top:8px}
.sri.stage .draw-form input{background:var(--paper);border-color:var(--rule)}
.sri.stage button:focus-visible{outline-offset:-2px}
.sri .progress{display:flex;align-items:center;justify-content:center;gap:12px;min-height:72px;font-size:14px;color:var(--sub)}
.sri .progress::before{content:"";width:14px;height:14px;flex:none;border:2px solid var(--divider);border-inline-start-color:var(--tint);border-radius:50%}
.sri .progress button{color:var(--tint);font-size:13px}
@media(prefers-reduced-motion:no-preference){.sri .progress::before{animation:sri-spin 900ms linear infinite}}
@keyframes sri-spin{to{transform:rotate(1turn)}}
.sri.stage .canvas{
  --sri-min:112px;--sri-limit:max(var(--sri-min),min(74dvh,100cqh - 18px));
  position:relative;justify-self:center;width:min(100%,max(154px,var(--sri-limit) * var(--sri-ratio)));
}
.sri.stage .canvas>.progress{min-height:var(--sri-min);padding:8px 12px 40px}
.sri.stage .canvas>.notice{min-height:var(--sri-min);padding:10px 46px 52px}
.sri.stage .sr-only{position:absolute;clip-path:inset(50%);width:1px;height:1px;overflow:hidden;white-space:nowrap}
.sri.stage .picture{display:block;position:relative;overflow:hidden;background:transparent;width:100%;padding:0;cursor:zoom-in;border-radius:12px}
.sri .picture img{display:block;width:100%;aspect-ratio:auto var(--sri-ratio);min-height:var(--sri-min);max-height:var(--sri-limit);object-fit:contain}
.sri.stage .glass{
  display:grid;place-items:center;position:absolute;width:34px;height:34px;min-height:0;border-radius:50%;
  padding:0;color:white;background:rgb(22 21 24 / .46);backdrop-filter:blur(8px);box-shadow:0 1px 5px #0001;
}
.sri.stage :is(.glass,.dismiss) svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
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
.sri.stage .toolbar{flex:none;border-top:1px solid var(--divider);padding:12px 16px;display:flex;align-items:center;justify-content:flex-end;gap:6px;flex-wrap:wrap}
.sri.stage .toolbar button{padding-inline:12px}
.sri.stage .viewer{margin:auto;max-height:90dvh}
.sri.stage .viewer.zoom{background:transparent;overflow:hidden}
.sri.stage .viewer.zoom img{max-height:90dvh;max-width:94vw}
.sri .lightbox{
  padding:0;max-width:96vw;max-height:92dvh;overflow:auto;
  border:1px solid var(--divider);background:var(--paper);color:var(--ink);
  border-radius:var(--radius-overlay,16px);box-shadow:var(--shadow-dialog,0 12px 40px rgb(0 0 0 / 16%));
}
.sri .lightbox::backdrop{background:var(--shade,rgb(20 18 26 / .36))}
.sri .lightbox.zoom{border:0;box-shadow:none}
.sri .lightbox.zoom::backdrop{background:rgb(0 0 0 / .75)}
.sri .lightbox.zoom img{display:block;object-fit:contain}
.sri.stage .viewer.info[open]{
  --inset:20px;display:flex;flex-direction:column;width:min(560px,94vw);overflow:hidden;
}
.sri .info-header{flex:none;display:flex;align-items:center;gap:12px;padding:16px 60px 16px var(--inset);border-bottom:1px solid var(--divider)}
.sri .info-header .panel-title{font-size:16px}
.sri .info-header small{font-variant-numeric:tabular-nums}
.sri.stage .viewer.info .dismiss{position:absolute;display:grid;place-items:center;width:40px;height:40px;top:8px;right:8px;border-radius:50%;color:var(--sub)}
.sri .viewer.info .dismiss:hover{color:var(--tint);background:var(--hover)}
.sri .info-body{padding:16px var(--inset);overflow:auto;overscroll-behavior:contain;scrollbar-width:thin}
.sri .info-body:focus-visible{outline:2px solid var(--focus);outline-offset:-2px}
.sri .info-body :is(h3,h4){margin:0;font-weight:600}
.sri .info-body h3{font-size:16px}
.sri .info-body h4{font-size:14px}
.sri .info-body section{border-top:1px solid var(--divider);padding-top:12px;margin-top:12px}
.sri .info-body p{white-space:pre-wrap;line-height:1.75;margin-top:4px}
.sri .info-body section small{display:block;margin-top:8px}
.sri .parameters{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));column-gap:24px;margin:4px 0 0}
.sri .parameters>div{display:flex;align-items:baseline;justify-content:space-between;gap:12px;padding-block:6px}
.sri .parameters>div:last-child{grid-column:1/-1}
.sri .parameters dt{flex:none;color:var(--sub)}
.sri .parameters dd{margin:0;text-align:end;font-weight:600;color:var(--tint);font-variant-numeric:tabular-nums}
@media(max-width:540px){
  .sri.stage .viewer.info[open]{--inset:16px}
  .sri .parameters{grid-template-columns:1fr}
  .sri.stage .toolbar{padding:8px}
  .sri.stage .toolbar button{padding-inline:8px}
}
@container(max-width:820px){
  .sri .workspace{grid-template-columns:1fr;gap:20px}
  .sri .dimensions{padding:20px 0 0;border-left:none;border-top:1px solid var(--rule)}
}
@container(max-width:520px){
  .sri .pair:not(.compact){grid-template-columns:1fr}
  .sri .pair{gap:12px}
  .sri.settings button{padding-inline:8px}
  .sri.settings .layout>fieldset{padding:12px}
  .sri.settings .shelf{align-items:baseline}
  .sri.settings .shelf .row{gap:2px}
  .sri.settings :is(input,textarea){font-size:16px}
}
`;
