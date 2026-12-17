// Original conceptual SVGs for this implementation, not approved screenshots or character assets.
export function scene(theme, stage = 0) {
  const id = `${theme}-${stage}`;
  const stars = [[32,42],[90,82],[355,37],[395,107],[276,24],[188,44]].map(([x,y]) => `<path d="M${x} ${y-4}v8m-4-4h8" stroke="#fff" stroke-opacity=".45"/>`).join('');
  let art;
  if (theme === 'space2') {
    art = `<rect width="440" height="290" fill="#15264a"/>${stars}<circle cx="300" cy="105" r="69" fill="#9571bb"/><ellipse cx="300" cy="108" rx="108" ry="23" fill="none" stroke="#dcb3d8" stroke-width="13" transform="rotate(-22 300 108)"/><circle cx="89" cy="171" r="27" fill="#64aebc"/><path d="M0 258Q160 164 440 244V290H0" fill="#233557"/>`;
  } else if (theme === 'dino') {
    art = `<rect width="440" height="290" fill="#254d44"/><circle cx="322" cy="67" r="40" fill="#d2bd7b"/><path d="M0 205L103 74l111 145 68-88 158 101v58H0" fill="#446b57"/><path d="M0 245Q180 154 440 239V290H0" fill="#163c35"/><g stroke="#80a477" stroke-width="8" fill="#57865e"><path d="M45 240Q86 134 30 49M392 260Q349 136 412 44" fill="none"/><path d="M51 125Q-5 121 8 70Q60 83 51 125M54 164Q112 146 96 108Q53 116 54 164M389 117Q329 100 345 64Q388 66 389 117M381 158Q435 155 437 109Q395 113 381 158"/></g>`;
  } else if (stage === 0) {
    art = `<rect width="440" height="290" fill="#263951"/><path d="M0 45H440M0 92H440M0 139H440M75 0V220M365 0V220" stroke="#3d5066" stroke-width="2"/><rect x="27" y="31" width="94" height="108" rx="5" fill="#192b40"/><path d="M40 53h67M40 76h43M40 99h56" stroke="#527c80" stroke-width="8"/><rect x="310" y="51" width="100" height="77" rx="6" fill="#101f30"/><rect x="318" y="59" width="84" height="60" fill="#5c9d9e"/><path d="M352 129v26h25" stroke="#96afb8" stroke-width="8"/><path d="M180 116V56h27l17 29h27l21-29h24v78l-22 51h-62z" fill="#f88836"/><path d="M184 68h18l15 26h-33M274 68h13v26h-26" fill="#7a422d"/><path d="M196 137h29l14 16 15-16h30l-16 39h-53z" fill="#ffe3b5"/><path d="M205 119h12v12h-12M261 119h12v12h-12M231 148h16v10h-16" fill="#252830"/><path d="M183 109v-8q0-49 56-49t58 49v11" fill="none" stroke="#89cbd1" stroke-width="10"/><rect x="174" y="105" width="15" height="32" rx="4" fill="#89cbd1"/><rect x="289" y="105" width="15" height="32" rx="4" fill="#89cbd1"/><path d="M203 180h65l25 48h-115z" fill="#ed7e31"/><path d="M77 201h299v20H77" fill="#a07965"/><rect x="112" y="150" width="78" height="56" rx="4" fill="#172638"/><path d="M296 178v24m0-24 25-18v-22" stroke="#a9bcc2" stroke-width="6"/><rect x="312" y="124" width="18" height="32" rx="8" fill="#344b60"/>`;
  } else if (stage === 1) {
    art = `<rect width="440" height="290" fill="#24283e"/>${stars}<path d="M50 71h73v13H50M327 55h73v8h-73M61 167h54v8H61M315 146h61v12h-61" fill="#9b75c5"/><path d="M180 46h89v19h24v23h17v96H144V92h17V65h19" fill="#553d80"/><path d="M174 85h100v88H174" fill="#141f31"/><path d="M176 103h37v16h-37M240 103h37v16h-37" fill="#86e8d3"/><path d="M205 141h40v8h-40" fill="#cd90f1"/><path d="M163 173h131l39 68H119z" fill="#604387"/><path d="M135 116h27M285 126h35M191 55h49" stroke="#8ce8d2" stroke-width="7"/><path d="M40 222h102v9H40M301 201h99v12h-99" fill="#597b96"/>`;
  } else if (stage === 2) {
    art = `<rect width="440" height="290" fill="#253d4d"/><path d="M0 90L220 13 440 90M0 165l220-78 220 78" fill="none" stroke="#3c5865"/><path d="M64 122l160-62 153 65-158 74z" fill="#a8ccd0"/><path d="M78 122l146-52 136 55-141 62z" fill="#367a78"/><path d="M64 122v28l155 79 158-77v-27l-158 74z" fill="#21343c"/><path d="M80 154v79h17v-70M345 166v68h17v-76M210 225v41h18v-41" fill="#91abb0"/><path d="M166 107l24-10 24 11-24 12z" fill="#ffbf62"/><path d="M166 107v20l24 11v-18M190 138l24-12v-18" fill="#ed8a38"/><path d="M256 129l23-9 23 10-23 11z" fill="#cda6ed"/><path d="M256 129v18l23 12v-18M279 159l23-12v-17" fill="#9b70bb"/><circle cx="228" cy="144" r="9" fill="#d9e394"/><path d="M33 63l17 6 37 49-14 11-36-42-14-8zM399 70l-15 3-35 51 15 8 33-43 15-7z" fill="#edb99a"/>`;
  } else {
    art = `<rect width="440" height="290" fill="#3b344a"/>${stars}<g fill="#8fa6ab"><path d="M66 85h10v21H66M358 102h10v18h-10M111 39h9v17h-9"/></g><path d="M114 197l109-39 110 38-110 44z" fill="#dbc4b2"/><path d="M134 153h177v45H134" fill="#db926f"/><path d="M134 153l88-29 89 29-88 32z" fill="#fff0cf"/><path d="M163 112h119v42H163" fill="#c46e60"/><path d="M163 112l59-22 60 22-59 24z" fill="#ffe6be"/><path d="M163 112v14h17v10h17v-9h18v15h17v-13h22v8h14v-10h14v-15l-59 24z" fill="#fff0cf"/><path d="M183 96V70h8v28M217 101V66h9v36M254 97V72h8v26" stroke="#81babb" stroke-width="6"/><g fill="#ffc16e"><path d="M185 66q-9-8 2-20 10 12-2 20M220 61q-10-9 2-22 11 14-2 22M257 68q-10-8 2-21 11 13-2 21"/></g>`;
  }
  return `<svg class="scene" viewBox="0 0 440 290" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${theme === 'voxels' ? ['Условная иллюстрация: Рокки в стримерской','Условная иллюстрация: Глитч','Условная иллюстрация: игровой стол','Условная иллюстрация: воксельный торт'][stage] : 'Временный тематический фон'}"><defs><linearGradient id="shade-${id}" x2="0" y2="1"><stop offset=".3" stop-color="#10151c" stop-opacity="0"/><stop offset="1" stop-color="#10151c" stop-opacity=".95"/></linearGradient></defs>${art}<rect width="440" height="290" fill="url(#shade-${id})"/></svg>`;
}
export function icon(name, size = 22) {
  const paths = {
    sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
    moon:'<path d="M20 15.5A9 9 0 0 1 8.5 4 9 9 0 1 0 20 15.5Z"/>',
    arrow:'<path d="M5 12h14m-5-5 5 5-5 5"/>', back:'<path d="m14 6-6 6 6 6"/>',
    check:'<path d="m5 12 4 4L19 6"/>', play:'<path d="m9 5 11 7-11 7Z"/>',
    stop:'<rect x="6" y="6" width="12" height="12" rx="2"/>',
    repeat:'<path d="M3 10a9 9 0 1 1 2 8M3 4v6h6"/>',
    list:'<path d="M9 6h12M9 12h12M9 18h12M3 6h.01M3 12h.01M3 18h.01"/>',
    phone:'<rect x="6" y="2" width="12" height="20" rx="3"/><path d="M10 5h4M11 19h2"/>',
    photo:'<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8" cy="8" r="1"/><path d="m3 17 6-6 4 4 3-3 5 5"/>',
    music:'<path d="M9 18V5l11-2v13M9 9l11-2"/><ellipse cx="6" cy="18" rx="3" ry="3"/><ellipse cx="17" cy="16" rx="3" ry="3"/>',
    plus:'<path d="M12 5v14M5 12h14"/>', close:'<path d="m6 6 12 12M6 18 18 6"/>',
    info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7h.01"/>',
    gift:'<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M5 12v9h14v-9M12 8v13M12 8H8a3 3 0 1 1 3-3Zm0 0h4a3 3 0 1 0-3-3Z"/>',
    clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  };
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name] || paths.info}</svg>`;
}
