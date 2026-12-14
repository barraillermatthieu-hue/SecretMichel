/* Portraits are editable vector recipes; each person has three expressions. */
window.TeamPortraits = (() => {
  const people = [
    { name: "Aïssata TOURE", hair: "afro", hairColor: "#17131d", skin: "#95583f", outfit: "#c73652", top: "short", face: "heart", gender: "f" },
    { name: "Bernard MOUTERDE", hair: "side", hairColor: "#a6a4a0", skin: "#dbb798", outfit: "#25354e", top: "short", face: "narrow", glasses: true, gender: "m" },
    { name: "Carl DOS RAMOS", hair: "curtain", hairColor: "#49352c", skin: "#d2a183", outfit: "#293956", top: "short", face: "narrow-long", beard: true, gender: "m" },
    { name: "Cyriaque DAILLAND", hair: "short", hairColor: "#30241e", skin: "#d5a77f", outfit: "#263956", top: "short", face: "angular", glasses: true, beard: true, gender: "m" },
    { name: "David ARMSTRONG", hair: "bald", hairColor: "#aaa59d", skin: "#d8b49a", outfit: "#26374e", top: "short", face: "long-jaw", glasses: true, gender: "m" },
    { name: "David KALFON", hair: "curl-short", hairColor: "#61574d", skin: "#bd8d6e", outfit: "#263b52", top: "short", face: "diamond", beard: true, gender: "m" },
    { name: "Edmond SCHAFF", hair: "short", hairColor: "#473b35", skin: "#e0b899", outfit: "#293950", top: "short", face: "tapered", gender: "m" },
    { name: "Enzo PEREIRA", hair: "curl-volume", hairColor: "#34251f", skin: "#d9aa8d", outfit: "#253750", top: "short", face: "oval-wide", beard: true, gender: "m" },
    { name: "Etienne GORGEON", hair: "side", hairColor: "#605c54", skin: "#dfbda1", outfit: "#2b3b50", top: "short", face: "narrow-long", glasses: true, gender: "m" },
    { name: "Fabrice NEYROUMANDE", hair: "bald", hairColor: "#54483f", skin: "#9b684c", outfit: "#202d40", top: "short", face: "broad", gender: "m" },
    { name: "Graziella BEIRA", hair: "long", hairColor: "#19151a", skin: "#ae775d", outfit: "#d7d4cb", top: "long", face: "soft-heart", gender: "f" },
    { name: "Henri FABRE", hair: "short", hairColor: "#382b25", skin: "#e0b898", outfit: "#2a3a53", top: "short", face: "oval-wide", gender: "m" },
    { name: "Houda BAHAMOU", hair: "curl-long", hairColor: "#251e22", skin: "#d1a183", outfit: "#26334b", top: "long", face: "narrow", gender: "f" },
    { name: "Jean FAU", hair: "short", hairColor: "#51443b", skin: "#ddb99a", outfit: "#293b56", top: "short", face: "long", gender: "m" },
    { name: "Jean-François BOUILLY", hair: "side", hairColor: "#c0bdb4", skin: "#e1c3a9", outfit: "#273a55", top: "short", face: "narrow-long", glasses: true, gender: "m" },
    { name: "Julien COUDUN", hair: "sweep", hairColor: "#3d302a", skin: "#e2bfa0", outfit: "#2b3c58", top: "short", face: "tapered", gender: "m" },
    { name: "Laurent BOUDOIN", hair: "short", hairColor: "#443c38", skin: "#d5ad8e", outfit: "#293951", top: "short", face: "square", glasses: true, gender: "m" },
    { name: "Lorenc GOLEMI", hair: "side", hairColor: "#b3b1a9", skin: "#d9b698", outfit: "#28374d", top: "short", face: "long-jaw", glasses: true, gender: "m" },
    { name: "Lucas DE GANDIAGA", hair: "short", hairColor: "#302721", skin: "#dfb99a", outfit: "#293a53", top: "short", face: "angular-narrow", gender: "m" },
    { name: "Matthieu BARRAILLER", hair: "sweep", hairColor: "#44332a", skin: "#d9b18f", outfit: "#2b3c56", top: "short", face: "diamond", beard: true, gender: "m" },
    { name: "Michel MENIGOZ", hair: "receding", hairColor: "#8f8174", skin: "#d4ad8e", outfit: "#293d59", top: "short", face: "long", beard: true, gender: "m" },
    { name: "Olivier BENATAR", hair: "bald", hairColor: "#9a938b", skin: "#deb99c", outfit: "#29374b", top: "short", face: "broad-jaw", glasses: true, gender: "m" },
    { name: "Paul CARRAFANG", hair: "sweep", hairColor: "#392d29", skin: "#ddb799", outfit: "#293b55", top: "short", face: "narrow", gender: "m" },
    { name: "Percilia ANTUNES", hair: "curl-long", hairColor: "#554038", skin: "#e0b899", outfit: "#1d2938", top: "long", face: "heart", gender: "f" },
    { name: "Quentin PLOURDEAU", hair: "messy", hairColor: "#514239", skin: "#e2bd9e", outfit: "#2c3d56", top: "short", face: "tapered-narrow", gender: "m" },
    { name: "Raphaël DARMON", hair: "short", hairColor: "#30251f", skin: "#c9906c", outfit: "#2a3b55", top: "short", face: "angular-jaw", beard: true, gender: "m" },
    { name: "Rémi GENLOT", hair: "bald", hairColor: "#a89f95", skin: "#deb99a", outfit: "#293b50", top: "short", face: "round", gender: "m" },
    { name: "Rita FADLI", hair: "long", hairColor: "#17151a", skin: "#d3a789", outfit: "#252a3b", top: "long", face: "narrow-long", gender: "f" },
    { name: "Romain BAUME", hair: "short", hairColor: "#3e3129", skin: "#dfb899", outfit: "#293d57", top: "short", face: "oval", gender: "m" },
    { name: "Rova ANDRIAMANGA", hair: "short", hairColor: "#1d1b1b", skin: "#bc8b6c", outfit: "#273850", top: "short", face: "broad", gender: "m" },
    { name: "Serena CHAUMANET", hair: "long", hairColor: "#342822", skin: "#e1bea1", outfit: "#252b3e", top: "long", face: "soft-heart", gender: "f" },
    { name: "Pierre LEVÊQUE", hair: "short", hairColor: "#49372d", skin: "#d7b08f", outfit: "#314a6d", top: "short", face: "angular", beard: true, gender: "m" },
    { name: "Steven BISMUTH", hair: "short", hairColor: "#382a24", skin: "#d3a582", outfit: "#2b3b54", top: "short", face: "square", glasses: true, beard: true, gender: "m" },
    { name: "Thibault BOURGEOIS", hair: "sweep", hairColor: "#392d27", skin: "#d7ad8e", outfit: "#293a54", top: "short", face: "long-jaw", beard: true, gender: "m" },
    { name: "Thomas HERNOULT", hair: "long-men", hairColor: "#392b26", skin: "#d6ac8b", outfit: "#88908d", top: "short", face: "narrow-long", beard: true, gender: "m" },
    { name: "Yaël LE SOLLIEC", hair: "curl-long", hairColor: "#21181b", skin: "#bc866a", outfit: "#262b3c", top: "long", face: "heart", gender: "f" }
  ];

  const facialDetails = {
    "Aïssata TOURE": { eyes: "almond", brows: "arched", nose: "broad", smile: "wide" },
    "Bernard MOUTERDE": { eyes: "narrow", brows: "fine", nose: "straight", smile: "small", glassesStyle: "round-thin", glassesColor: "#60717c" },
    "Carl DOS RAMOS": { eyes: "narrow", brows: "straight", nose: "long", smile: "small", irisColor: "#718b94", beardStyle: "stubble" },
    "Cyriaque DAILLAND": { eyes: "hooded", brows: "strong", nose: "straight", smile: "wide", glassesStyle: "soft-square", beardStyle: "trimmed" },
    "David ARMSTRONG": { eyes: "narrow", brows: "fine", nose: "long", smile: "small", glassesStyle: "oval-thin", glassesColor: "#8a7562" },
    "David KALFON": { eyes: "deep", brows: "strong", nose: "broad", smile: "wide", glassesStyle: "round-large", glassesColor: "#302d2a", beardStyle: "salt-full", beardColor: "#797771" },
    "Edmond SCHAFF": { eyes: "narrow", brows: "straight", nose: "straight", smile: "small" },
    "Enzo PEREIRA": { eyes: "almond", brows: "strong", nose: "straight", smile: "small", irisColor: "#718c91", beardStyle: "stubble" },
    "Etienne GORGEON": { eyes: "narrow", brows: "fine", nose: "long", smile: "small", glassesStyle: "soft-square", glassesColor: "#77726a" },
    "Fabrice NEYROUMANDE": { eyes: "round", brows: "strong", nose: "broad", smile: "wide" },
    "Graziella BEIRA": { eyes: "almond", brows: "arched", nose: "rounded", smile: "wide" },
    "Henri FABRE": { eyes: "almond", brows: "straight", nose: "straight", smile: "medium" },
    "Houda BAHAMOU": { eyes: "almond", brows: "soft", nose: "slender", smile: "wide" },
    "Jean FAU": { eyes: "almond", brows: "straight", nose: "straight", smile: "medium" },
    "Jean-François BOUILLY": { eyes: "narrow", brows: "fine", nose: "long", smile: "small", glassesStyle: "round-thin", glassesColor: "#706960" },
    "Julien COUDUN": { eyes: "almond", brows: "straight", nose: "slender", smile: "small" },
    "Laurent BOUDOIN": { eyes: "narrow", brows: "arched", nose: "straight", smile: "small", glassesStyle: "square", glassesColor: "#45413c" },
    "Lorenc GOLEMI": { eyes: "narrow", brows: "fine", nose: "long", smile: "small", glassesStyle: "oval-thin", glassesColor: "#77736a" },
    "Lucas DE GANDIAGA": { eyes: "almond", brows: "straight", nose: "slender", smile: "wide" },
    "Matthieu BARRAILLER": { eyes: "hooded", brows: "strong", nose: "straight", smile: "wide", beardStyle: "short" },
    "Michel MENIGOZ": { eyes: "deep", brows: "strong", nose: "long", smile: "medium", beardStyle: "full" },
    "Olivier BENATAR": { eyes: "round", brows: "fine", nose: "rounded", smile: "small", glassesStyle: "round" },
    "Paul CARRAFANG": { eyes: "narrow", brows: "straight", nose: "long", smile: "small" },
    "Percilia ANTUNES": { eyes: "almond", brows: "arched", nose: "rounded", smile: "full" },
    "Pierre LEVÊQUE": { eyes: "hooded", brows: "strong", nose: "straight", smile: "wide", beardStyle: "trimmed" },
    "Quentin PLOURDEAU": { eyes: "almond", brows: "straight", nose: "straight", smile: "wide" },
    "Raphaël DARMON": { eyes: "deep", brows: "strong", nose: "broad", smile: "wide", beardStyle: "trimmed" },
    "Rémi GENLOT": { eyes: "round", brows: "fine", nose: "rounded", smile: "wide" },
    "Rita FADLI": { eyes: "almond", brows: "arched", nose: "slender", smile: "full" },
    "Romain BAUME": { eyes: "almond", brows: "straight", nose: "straight", smile: "small" },
    "Rova ANDRIAMANGA": { eyes: "round", brows: "straight", nose: "broad", smile: "wide" },
    "Serena CHAUMANET": { eyes: "almond", brows: "arched", nose: "slender", smile: "full" },
    "Steven BISMUTH": { eyes: "narrow", brows: "strong", nose: "straight", smile: "wide", glassesStyle: "square", beardStyle: "short" },
    "Thibault BOURGEOIS": { eyes: "deep", brows: "strong", nose: "long", smile: "medium", beardStyle: "full" },
    "Thomas HERNOULT": { eyes: "hooded", brows: "strong", nose: "long", smile: "full", beardStyle: "long" },
    "Yaël LE SOLLIEC": { eyes: "almond", brows: "arched", nose: "rounded", smile: "full" }
  };

  const palettes = [
    { bg: "#282747", accent: "#d6ff65", shirt: "#f1f0eb" },
    { bg: "#33263f", accent: "#ff6ca8", shirt: "#f5d6ad" },
    { bg: "#1e3944", accent: "#70e0d1", shirt: "#eee6d4" }
  ];
  const escapeXml = value => String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;"
  })[char]);

  const faceProfiles = {
    oval: { top: 70, forehead: 48, temple: 63, cheek: 69, jaw: 55, cheekY: 165, jawY: 222, chinY: 257 },
    "oval-wide": { top: 72, forehead: 53, temple: 68, cheek: 75, jaw: 62, cheekY: 164, jawY: 222, chinY: 255 },
    round: { top: 74, forehead: 55, temple: 70, cheek: 76, jaw: 64, cheekY: 165, jawY: 218, chinY: 252 },
    long: { top: 64, forehead: 44, temple: 57, cheek: 63, jaw: 50, cheekY: 164, jawY: 230, chinY: 265 },
    "long-jaw": { top: 65, forehead: 45, temple: 59, cheek: 65, jaw: 59, cheekY: 163, jawY: 231, chinY: 263 },
    narrow: { top: 70, forehead: 43, temple: 54, cheek: 60, jaw: 48, cheekY: 165, jawY: 224, chinY: 259 },
    "narrow-long": { top: 65, forehead: 41, temple: 53, cheek: 59, jaw: 47, cheekY: 163, jawY: 230, chinY: 265 },
    angular: { top: 68, forehead: 46, temple: 62, cheek: 70, jaw: 63, cheekY: 163, jawY: 225, chinY: 258 },
    "angular-narrow": { top: 67, forehead: 42, temple: 55, cheek: 63, jaw: 57, cheekY: 163, jawY: 229, chinY: 261 },
    "angular-jaw": { top: 70, forehead: 47, temple: 62, cheek: 70, jaw: 67, cheekY: 162, jawY: 224, chinY: 256 },
    square: { top: 70, forehead: 48, temple: 65, cheek: 72, jaw: 69, cheekY: 163, jawY: 224, chinY: 254 },
    "broad-jaw": { top: 70, forehead: 51, temple: 68, cheek: 75, jaw: 71, cheekY: 163, jawY: 223, chinY: 254 },
    broad: { top: 73, forehead: 55, temple: 71, cheek: 78, jaw: 67, cheekY: 164, jawY: 220, chinY: 253 },
    tapered: { top: 68, forehead: 53, temple: 68, cheek: 72, jaw: 49, cheekY: 163, jawY: 226, chinY: 261 },
    "tapered-narrow": { top: 66, forehead: 45, temple: 59, cheek: 64, jaw: 43, cheekY: 163, jawY: 229, chinY: 265 },
    heart: { top: 68, forehead: 56, temple: 71, cheek: 76, jaw: 46, cheekY: 163, jawY: 226, chinY: 263 },
    "soft-heart": { top: 69, forehead: 55, temple: 69, cheek: 75, jaw: 51, cheekY: 165, jawY: 225, chinY: 260 },
    diamond: { top: 73, forehead: 43, temple: 59, cheek: 76, jaw: 48, cheekY: 163, jawY: 226, chinY: 263 }
  };

  function faceShape(face) {
    const shape = faceProfiles[face] || faceProfiles.oval;
    const { top, forehead, temple, cheek, jaw, cheekY, jawY, chinY } = shape;
    const templeY = cheekY - 27;
    const leftCheek = 160 - cheek;
    const rightCheek = 160 + cheek;
    const path = [
      `M160 ${top}`,
      `C${160 + forehead} ${top - 2} ${160 + temple} ${top + 8} ${160 + temple} ${templeY}`,
      `C${160 + temple + 3} ${cheekY - 9} ${rightCheek + 2} ${cheekY - 1} ${rightCheek} ${cheekY + 13}`,
      `C${rightCheek - 1} ${jawY - 13} ${160 + jaw + 5} ${chinY - 12} 160 ${chinY}`,
      `C${160 - jaw - 5} ${chinY - 12} ${leftCheek + 1} ${jawY - 13} ${leftCheek} ${cheekY + 13}`,
      `C${leftCheek - 2} ${cheekY - 1} ${160 - temple - 3} ${cheekY - 9} ${160 - temple} ${templeY}`,
      `C${160 - temple} ${top + 8} ${160 - forehead} ${top - 2} 160 ${top}Z`
    ].join(" ");
    return { path, cheek };
  }

  const eyeProfiles = {
    almond: { width: 10, top: 152, bottom: 166, pupil: 3.2 },
    round: { width: 9, top: 150, bottom: 168, pupil: 3.8 },
    narrow: { width: 10, top: 154, bottom: 164, pupil: 3 },
    hooded: { width: 10, top: 153, bottom: 166, pupil: 3.1 },
    deep: { width: 9, top: 153, bottom: 165, pupil: 3.2 }
  };
  const browProfiles = {
    arched: { control: 136, width: 3.4 },
    strong: { control: 136, width: 5 },
    straight: { control: 142, width: 3.2 },
    fine: { control: 141, width: 2.2 },
    soft: { control: 138, width: 2.8 }
  };
  const noseProfiles = {
    straight: "M160 163 C159 171 157 179 156 184 Q160 188 165 184",
    broad: "M160 161 C160 171 152 180 151 184 Q160 191 169 184",
    rounded: "M160 162 Q159 174 154 182 Q160 190 167 182",
    slender: "M160 160 C160 171 158 180 158 185 Q160 188 163 185",
    long: "M160 157 C159 170 154 181 154 186 Q160 191 167 185"
  };
  const smileProfiles = {
    small: { width: 13, depth: 7 },
    medium: { width: 18, depth: 10 },
    wide: { width: 23, depth: 13 },
    full: { width: 19, depth: 13 }
  };
  const glassesProfiles = {
    "round-thin": { width: 36, height: 32, radius: 16, stroke: 2.3 },
    "oval-thin": { width: 40, height: 26, radius: 13, stroke: 2.3 },
    "soft-square": { width: 40, height: 30, radius: 9, stroke: 3.5 },
    square: { width: 40, height: 29, radius: 4, stroke: 4 },
    "round-large": { width: 40, height: 34, radius: 17, stroke: 4 },
    round: { width: 36, height: 32, radius: 16, stroke: 3.5 }
  };

  function eyeMarkup(center, person, side, variant) {
    const eye = eyeProfiles[person.eyes] || eyeProfiles.almond;
    const brow = browProfiles[person.brows] || browProfiles.straight;
    const browPath = `<path d="M${center - 12} 146 Q${center} ${brow.control} ${center + 12} 146" fill="none" stroke="${person.hairColor}" stroke-width="${brow.width}" stroke-linecap="round"/>`;
    const closed = variant === 2 || (variant === 1 && side === "right");
    const eyePath = closed
      ? `<path d="M${center - eye.width} 159 Q${center} 151 ${center + eye.width} 159" fill="none" stroke="#573c31" stroke-width="2.5" stroke-linecap="round"/>`
      : `<path d="M${center - eye.width} 159 Q${center} ${eye.top} ${center + eye.width} 159 Q${center} ${eye.bottom} ${center - eye.width} 159Z" fill="#fff0e5" stroke="#573c31" stroke-width="1.5"/><ellipse cx="${center}" cy="159" rx="${eye.pupil}" ry="${eye.pupil + 1}" fill="#573c31"/><circle cx="${center + 1}" cy="157" r="1.3" fill="#fff"/>`;
    return `${browPath}${eyePath}`;
  }

  function noseMarkup(style) {
    const path = noseProfiles[style] || noseProfiles.straight;
    return `<path d="${path}" fill="none" stroke="#9e6754" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path d="M155 188 Q160 191 166 188" fill="none" stroke="#f0c3a6" stroke-width="1.5" stroke-linecap="round" opacity=".8"/>`;
  }

  function mouthMarkup(person, variant) {
    const profile = smileProfiles[person.smile] || smileProfiles.medium;
    if (variant === 2) {
      const height = profile.depth + 8;
      return `<path d="M${160 - profile.width} 196 Q160 ${196 + height} ${160 + profile.width} 196 Q${160 + profile.width - 3} ${205 + height} 160 ${205 + height} Q${160 - profile.width + 3} ${205 + height} ${160 - profile.width} 196Z" fill="#87394b"/><path d="M${160 - profile.width + 5} 199 Q160 204 ${160 + profile.width - 5} 199" fill="none" stroke="#fff0e5" stroke-width="3"/>`;
    }
    const depth = profile.depth + (variant === 1 ? 2 : 0);
    return `<path d="M${160 - profile.width} 197 Q160 ${197 + depth} ${160 + profile.width} 197" fill="none" stroke="#803c46" stroke-width="${person.smile === "full" ? 4.5 : 3.5}" stroke-linecap="round"/><path d="M${160 - profile.width / 2} ${200 + depth / 2} Q160 ${203 + depth / 2} ${160 + profile.width / 2} ${200 + depth / 2}" fill="none" stroke="#f1c3a2" stroke-width="1.5" stroke-linecap="round" opacity=".8"/>`;
  }

  function glassesMarkup(person) {
    if (!person.glasses) return "";
    const style = glassesProfiles[person.glassesStyle] || glassesProfiles["soft-square"];
    const color = person.glassesColor || "#262433";
    const left = 132 - style.width / 2;
    const right = 188 - style.width / 2;
    const top = 159 - style.height / 2;
    const bridgeStart = 132 + style.width / 2;
    const bridgeEnd = 188 - style.width / 2;
    return `<g fill="none" stroke="${color}" stroke-width="${style.stroke}"><rect x="${left}" y="${top}" width="${style.width}" height="${style.height}" rx="${style.radius}"/><rect x="${right}" y="${top}" width="${style.width}" height="${style.height}" rx="${style.radius}"/><path d="M${bridgeStart} 155 Q160 149 ${bridgeEnd} 155 M${left} 153 L${left - 13} 149 M${right + style.width} 153 L${right + style.width + 13} 149"/></g>`;
  }

  function beardMarkup(person) {
    if (!person.beard) return "";
    const styles = {
      short: "M119 184 Q127 198 142 194 Q160 201 178 194 Q193 198 201 184 Q195 218 160 228 Q125 218 119 184Z",
      stubble: "M120 188 Q130 201 143 196 Q160 203 177 196 Q190 201 200 188 Q193 219 160 229 Q127 219 120 188Z",
      trimmed: "M116 183 Q126 199 141 194 Q160 202 179 194 Q194 199 204 183 Q198 223 160 232 Q122 223 116 183Z",
      full: "M113 183 Q124 202 140 197 Q160 209 180 197 Q198 202 207 183 Q202 232 160 240 Q119 232 113 183Z",
      "salt-full": "M113 183 Q124 202 140 197 Q160 209 180 197 Q198 202 207 183 Q202 232 160 240 Q119 232 113 183Z",
      long: "M113 183 Q124 202 140 197 Q160 209 180 197 Q198 202 207 183 Q202 244 160 252 Q119 244 113 183Z"
    };
    const color = person.beardColor || person.hairColor;
    const shape = styles[person.beardStyle] || styles.short;
    const opacity = person.beardStyle === "stubble" ? ".42" : ".94";
    const highlight = person.beardStyle === "salt-full"
      ? `<path d="M126 211 Q160 225 194 211 M133 222 Q160 232 187 222" fill="none" stroke="#d3cbc0" stroke-width="2" opacity=".7"/>`
      : "";
    const mustacheOpacity = person.beardStyle === "stubble" ? ".7" : "1";
    return `<path d="${shape}" fill="${color}" opacity="${opacity}"/><path d="M143 190 Q151 185 160 190 Q169 185 177 190 Q170 198 160 194 Q150 198 143 190Z" fill="${color}" opacity="${mustacheOpacity}"/>${highlight}`;
  }

  function hairShape(person) {
    const color = person.hairColor;
    const styles = {
      afro: `<path d="M92 124 C76 106 88 78 105 76 C105 52 128 47 141 57 C153 37 178 46 184 58 C205 48 222 68 216 85 C238 91 239 114 224 130 L215 145 L103 145Z" fill="${color}"/><g fill="${color}"><circle cx="105" cy="79" r="13"/><circle cx="127" cy="63" r="14"/><circle cx="151" cy="56" r="13"/><circle cx="177" cy="59" r="14"/><circle cx="202" cy="75" r="14"/><circle cx="218" cy="99" r="13"/></g>`,
      "curl-long": `<path d="M91 145 C74 110 87 69 119 61 C143 35 186 45 205 66 C239 86 237 128 222 151 L230 251 L207 260 L210 142 L105 143 L111 259 L88 251Z" fill="${color}"/><g fill="${color}"><circle cx="105" cy="76" r="14"/><circle cx="131" cy="58" r="14"/><circle cx="158" cy="54" r="15"/><circle cx="185" cy="62" r="14"/><circle cx="210" cy="82" r="14"/><circle cx="222" cy="111" r="13"/></g>`,
      long: `<path d="M92 144 C76 106 92 66 126 58 C162 43 204 62 221 94 C233 117 225 145 218 159 L228 250 L203 257 L207 145 L110 145 L114 257 L90 250Z" fill="${color}"/>`,
      "long-men": `<path d="M93 142 C80 102 95 68 125 59 C158 43 202 57 219 89 C233 116 226 145 218 158 L227 244 L207 251 L205 145 L111 145 L111 251 L91 245Z" fill="${color}"/>`,
      "curl-short": `<path d="M94 133 C82 100 99 68 126 63 C143 43 180 47 196 63 C220 68 230 95 220 128 L208 145 L106 144Z" fill="${color}"/><g fill="${color}"><circle cx="112" cy="79" r="10"/><circle cx="132" cy="63" r="11"/><circle cx="154" cy="59" r="10"/><circle cx="178" cy="63" r="11"/><circle cx="199" cy="79" r="10"/></g>`,
      "curl-volume": `<path d="M87 143 C74 109 81 70 111 58 C127 36 151 43 164 51 C182 35 205 48 211 66 C237 77 242 113 223 146 L211 145 L207 123 L105 123 L100 146Z" fill="${color}"/><g fill="${color}"><circle cx="101" cy="88" r="16"/><circle cx="119" cy="64" r="17"/><circle cx="143" cy="55" r="15"/><circle cx="166" cy="57" r="16"/><circle cx="190" cy="61" r="17"/><circle cx="212" cy="82" r="16"/><circle cx="222" cy="110" r="14"/><circle cx="105" cy="117" r="14"/></g>`,
      curtain: `<path d="M91 143 C80 107 92 70 124 59 C155 48 193 56 216 85 C229 103 225 126 216 146 L207 143 C203 116 192 99 174 87 C179 110 171 128 160 139 C158 116 151 99 143 89 C136 112 122 131 103 144Z" fill="${color}"/>`,
      side: `<path d="M94 140 C84 101 99 69 130 61 C163 51 203 62 218 91 C228 111 220 133 212 144 L207 122 C183 103 154 99 126 110 C115 116 108 128 104 145Z" fill="${color}"/>`,
      sweep: `<path d="M93 139 C78 103 96 65 127 58 C159 49 201 58 221 89 C205 82 190 78 171 81 C145 84 124 102 106 135 L105 146Z" fill="${color}"/>`,
      messy: `<path d="M93 136 L84 105 L105 108 L100 78 L126 91 L139 55 L158 83 L185 56 L190 87 L218 76 L211 108 L230 104 L216 145 L106 145Z" fill="${color}"/>`,
      receding: `<path d="M98 129 C93 94 112 68 140 64 C174 56 203 71 215 99 L211 127 C198 109 183 103 166 105 C142 105 122 114 107 140Z" fill="${color}"/>`,
      short: `<path d="M94 139 C85 105 98 72 128 63 C159 53 198 65 216 92 L210 134 C192 112 171 104 148 105 C127 106 112 119 103 145Z" fill="${color}"/>`,
      bald: ""
    };
    return styles[person.hair] || styles.short;
  }

  function hairHighlights(person) {
    const strokes = {
      afro: "M104 86 Q110 78 117 86 M132 70 Q139 61 146 70 M163 67 Q171 59 178 68 M191 78 Q199 70 206 81",
      "curl-long": "M104 82 Q111 73 118 82 M132 65 Q139 56 146 65 M162 62 Q169 53 176 63 M190 75 Q197 66 204 77 M98 152 Q96 189 101 224 M219 153 Q222 190 217 224",
      "curl-short": "M111 83 Q116 75 122 83 M136 70 Q143 62 149 71 M164 68 Q171 60 177 69 M190 82 Q196 74 202 84",
      "curl-volume": "M96 91 Q104 81 111 91 M119 72 Q127 62 135 72 M145 65 Q153 55 161 66 M174 67 Q182 57 190 68 M199 84 Q207 74 215 85 M103 118 Q109 110 116 118",
      curtain: "M107 95 Q125 68 148 72 M161 72 Q187 66 206 91 M157 93 Q154 116 145 128 M167 92 Q174 111 164 132",
      long: "M101 151 Q96 190 101 232 M109 151 Q105 194 111 242 M218 153 Q224 192 219 235 M210 151 Q215 193 208 242",
      "long-men": "M101 151 Q96 188 101 226 M111 151 Q106 192 111 239 M217 153 Q222 190 217 229",
      side: "M108 104 Q136 72 169 77 M174 79 Q196 80 207 96",
      sweep: "M103 106 Q130 69 168 70 M174 73 Q197 75 210 91",
      messy: "M111 96 L126 83 M147 83 L155 69 M179 83 L190 68",
      receding: "M112 98 Q132 69 156 71 M177 72 Q194 76 204 92",
      short: "M111 103 Q138 72 166 75 M174 78 Q194 79 207 94"
    };
    const paths = strokes[person.hair];
    if (!paths) return "";
    return `<path d="${paths}" fill="none" stroke="#fff4e8" stroke-width="2" stroke-linecap="round" opacity=".2"/>`;
  }

  function svg(person, variant, label = true) {
    const palette = palettes[variant % palettes.length];
    const id = `p-${person.id}-${variant}`;
    const contour = faceShape(person.face);
    const face = contour.path;
    const leftEar = 160 - contour.cheek + 3;
    const rightEar = 160 + contour.cheek - 3;
    const hair = hairShape(person);
    const hairDetail = hairHighlights(person);
    const glasses = glassesMarkup(person);
    const beard = beardMarkup(person);
    const eyes = `${eyeMarkup(132, person, "left", variant)}${eyeMarkup(188, person, "right", variant)}`;
    const mouth = mouthMarkup(person, variant);
    const shirt = person.gender === "f"
      ? `<path d="M91 290 Q108 265 131 258 L160 280 L189 258 Q214 267 230 290 L251 380 L69 380Z" fill="${person.outfit}"/><path d="M137 266 L160 290 L183 266 L174 321 L160 307 L146 321Z" fill="${palette.shirt}"/>`
      : `<path d="M91 290 Q110 265 132 258 L160 280 L188 258 Q214 267 229 290 L252 380 L68 380Z" fill="${person.outfit}"/><path d="M136 266 L160 287 L184 266 L176 380 L144 380Z" fill="${palette.shirt}"/><path d="M160 288 L173 304 L163 320 L171 380 L149 380 L157 320 L147 304Z" fill="${palette.accent}"/>`;
    const headTurn = variant === 2 ? "rotate(3 160 170)" : "";
    const labelText = label ? `<text x="160" y="368" text-anchor="middle" fill="#fff" opacity=".55" font-family="monospace" font-size="8" letter-spacing="2">${escapeXml(person.name.toUpperCase())}</text>` : "";
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 380" role="img" aria-label="${escapeXml(person.name)} — portrait caricatural, variation ${variant + 1}">
      <defs>
        <pattern id="${id}-dots" width="12" height="12" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="${palette.accent}" opacity=".3"/></pattern>
        <clipPath id="${id}-clip"><rect x="0" y="0" width="320" height="380" rx="10"/></clipPath>
      </defs>
      <g clip-path="url(#${id}-clip)">
        <rect width="320" height="380" fill="${palette.bg}"/>
        <rect width="320" height="380" fill="url(#${id}-dots)"/>
        <path d="M20 94 L37 94 M29 85 L29 103 M274 270 L297 270 M286 259 L286 281" stroke="${palette.accent}" stroke-width="3" opacity=".8"/>
        <circle cx="260" cy="72" r="22" fill="${palette.accent}" opacity=".12"/>
        <g class="layer layer-clothes">${shirt}<path d="M88 304 L67 380 M232 304 L253 380" stroke="#fff" stroke-opacity=".17" stroke-width="4"/></g>
        <g transform="${headTurn}">
          <g class="layer layer-base">
            <path d="M112 215 Q114 246 105 268 L160 294 L215 268 Q205 246 208 215Z" fill="${person.skin}"/>
            <path class="face-outline" d="${face}" fill="${person.skin}" stroke="#422b2a" stroke-width="3"/>
            <path d="M${leftEar} 151 Q${leftEar - 16} 147 ${leftEar - 12} 169 Q${leftEar - 9} 188 ${leftEar + 5} 190 M${rightEar} 151 Q${rightEar + 16} 147 ${rightEar + 12} 169 Q${rightEar + 9} 188 ${rightEar - 5} 190" fill="${person.skin}" stroke="#422b2a" stroke-width="3"/>
            <path d="M${leftEar + 13} 185 Q${leftEar + 21} 190 ${leftEar + 29} 186 M${rightEar - 13} 185 Q${rightEar - 21} 190 ${rightEar - 29} 186" fill="none" stroke="#f1c3a2" stroke-width="2" opacity=".55"/>
            ${noseMarkup(person.nose)}
          </g>
          <g class="layer layer-hair">${hair}${hairDetail}</g>
          <g class="layer layer-details">
            ${eyes}
            ${glasses}${beard}${mouth}
          </g>
        </g>
        ${labelText}
        <path d="M16 20 H45 M16 20 V49 M304 20 H275 M304 20 V49 M16 360 H45 M16 360 V331 M304 360 H275 M304 360 V331" fill="none" stroke="${palette.accent}" stroke-width="2" opacity=".8"/>
      </g>
    </svg>`;
  }

  const members = people.map((person, index) => ({
    ...person,
    ...facialDetails[person.name],
    id: `m${String(index + 1).padStart(2, "0")}`,
    portrait(variant, label = true) { return svg(this, variant, label); }
  }));
  return { members };
})();
