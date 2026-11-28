// Original comic-style figures (head and shoulders), drawn from a few parameters.

const INK = "#232634";
const SKIN = ["#f6d3b3", "#eab98f", "#c98d5e", "#a0663c", "#6e4426", "#f1c7a0"];

const stroke = `stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;

// Hair drawn behind the head (long hair, afro, bun base).
function hairBack({ hair, hairColor }) {
  const f = `fill="${hairColor}" ${stroke}`;
  switch (hair) {
    case "long": return `<path d="M24 50 C22 22 78 22 76 50 L80 82 L20 82 Z" ${f}/>`;
    case "afro": return `<circle cx="50" cy="40" r="31" ${f}/>`;
    case "bun": return `<circle cx="50" cy="13" r="10" ${f}/>`;
    case "ponytail": return `<path d="M70 34 C88 40 86 66 76 72 C80 58 76 46 68 42 Z" ${f}/>`;
    case "braids": return `<path d="M27 46 L24 80 L32 80 L33 50 Z M73 46 L76 80 L68 80 L67 50 Z" ${f}/>`;
    default: return "";
  }
}

// Hair drawn over the top of the head.
function hairFront({ hair, hairColor }) {
  const f = `fill="${hairColor}" ${stroke}`;
  switch (hair) {
    case "short": return `<path d="M28 44 C26 22 74 18 73 42 C64 34 50 30 36 36 C33 38 30 41 28 44 Z" ${f}/>`;
    case "spiky": return `<path d="M27 44 L28 28 L36 32 L40 18 L48 28 L56 16 L60 29 L70 22 L72 44 C62 34 40 32 27 44 Z" ${f}/>`;
    case "side": return `<path d="M27 46 C24 20 76 16 74 44 C70 36 60 30 46 32 C40 38 32 40 27 46 Z" ${f}/>`;
    case "buzz": return `<path d="M29 40 C30 22 70 22 71 40 C62 32 38 32 29 40 Z" ${f}/>`;
    case "mohawk": return `<path d="M44 34 C42 18 48 10 50 8 C54 12 58 20 56 34 Z" ${f}/>`;
    case "curly": return `<path d="M27 44 C20 36 26 24 34 25 C36 16 48 15 52 21 C58 15 70 18 69 27 C78 30 76 42 72 44 C64 36 40 34 27 44 Z" ${f}/>`;
    case "long": case "ponytail": case "braids": case "bun":
      return `<path d="M27 46 C26 22 74 20 73 46 C66 34 58 30 50 31 C42 30 34 34 27 46 Z" ${f}/>`;
    case "afro": return `<path d="M28 42 C34 30 66 30 72 42 C70 26 30 26 28 42 Z" ${f}/>`;
    default: return "";
  }
}

function headwear({ hat, hatColor }) {
  const f = `fill="${hatColor}" ${stroke}`;
  switch (hat) {
    case "cap": return `<path d="M27 40 C27 18 73 18 73 40 Z" ${f}/><path d="M60 38 L88 40 C88 44 70 45 60 43 Z" ${f}/>`;
    case "beanie": return `<path d="M26 42 C24 16 76 16 74 42 Z" ${f}/><rect x="24" y="36" width="52" height="9" rx="4" ${f}/><circle cx="50" cy="15" r="5" ${f}/>`;
    case "scarf": return `<path d="M22 54 C18 16 82 16 78 54 L82 86 L18 86 Z" ${f}/>`;
    default: return "";
  }
}

function face({ mood, glasses, freckles }) {
  let out = `<path d="M36 46 L44 45 M56 45 L64 46" ${stroke}/>`; // eyebrows
  out += `<ellipse cx="41" cy="53" rx="3.2" ry="4" fill="${INK}"/><ellipse cx="59" cy="53" rx="3.2" ry="4" fill="${INK}"/>`;
  out += `<circle cx="42" cy="51.5" r="1" fill="#fff"/><circle cx="60" cy="51.5" r="1" fill="#fff"/>`;
  if (glasses) out += `<g fill="none" ${stroke}><rect x="32" y="46" width="16" height="13" rx="5"/><rect x="52" y="46" width="16" height="13" rx="5"/><path d="M48 52 L52 52"/></g>`;
  if (freckles) out += `<g fill="#b56b45"><circle cx="36" cy="61" r="1"/><circle cx="39" cy="63" r="1"/><circle cx="64" cy="61" r="1"/><circle cx="61" cy="63" r="1"/></g>`;
  const mouths = {
    smile: `<path d="M42 66 C46 71 54 71 58 66" fill="none" ${stroke}/>`,
    grin: `<path d="M41 65 C44 74 56 74 59 65 Z" fill="#fff" ${stroke}/>`,
    smirk: `<path d="M43 68 C48 70 54 68 58 64" fill="none" ${stroke}/>`,
  };
  return out + mouths[mood];
}

function figure(p) {
  const skin = SKIN[p.skin];
  const headphones = p.headphones
    ? `<path d="M25 52 C22 20 78 20 75 52" fill="none" stroke="${INK}" stroke-width="5"/><rect x="19" y="46" width="10" height="16" rx="4" fill="${p.hatColor || "#e5484d"}" ${stroke}/><rect x="71" y="46" width="10" height="16" rx="4" fill="${p.hatColor || "#e5484d"}" ${stroke}/>`
    : "";
  return `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
<circle cx="50" cy="50" r="49" fill="${p.bg}"/>
${p.hat === "scarf" ? headwear(p) : hairBack(p)}
<path d="M16 100 C16 80 30 74 50 74 C70 74 84 80 84 100 Z" fill="${p.shirt}" ${stroke}/>
<path d="M43 68 L43 77 C46 80 54 80 57 77 L57 68 Z" fill="${skin}" ${stroke}/>
<ellipse cx="27" cy="54" rx="4" ry="6" fill="${skin}" ${stroke}/><ellipse cx="73" cy="54" rx="4" ry="6" fill="${skin}" ${stroke}/>
<path d="M27 48 C27 24 73 24 73 48 C73 66 62 74 50 74 C38 74 27 66 27 48 Z" fill="${skin}" ${stroke}/>
${p.hat && p.hat !== "scarf" ? headwear(p) : p.hat === "scarf" ? "" : hairFront(p)}
${face(p)}
${headphones}
</svg>`;
}

const LIST = [
  { skin: 0, hair: "spiky", hairColor: "#e0a43a", shirt: "#2f6fde", bg: "#cfe3ff", mood: "grin" },
  { skin: 2, hair: "afro", hairColor: "#2b1d14", shirt: "#ef6f5e", bg: "#ffe1d6", mood: "smile" },
  { skin: 1, hair: "long", hairColor: "#7a3e1d", shirt: "#3aa776", bg: "#d6f3e3", mood: "smirk", glasses: true },
  { skin: 4, hair: "buzz", hairColor: "#1b1b1b", shirt: "#f2b632", bg: "#fff0c7", mood: "grin" },
  { skin: 0, hair: "ponytail", hairColor: "#c4472b", shirt: "#7b5cd6", bg: "#e6defc", mood: "smile", freckles: true },
  { skin: 3, hair: "short", hairColor: "#1e1410", shirt: "#1f2a44", bg: "#d9e0ee", mood: "smirk", hat: "cap", hatColor: "#e5484d" },
  { skin: 1, hair: "short", hairColor: "#000", shirt: "#e0739e", bg: "#fde0ec", mood: "smile", hat: "scarf", hatColor: "#3c7fc4" },
  { skin: 5, hair: "curly", hairColor: "#5b3a22", shirt: "#2a9d8f", bg: "#d3f0ec", mood: "grin", glasses: true },
  { skin: 2, hair: "braids", hairColor: "#1b120c", shirt: "#f08a24", bg: "#ffe5cc", mood: "smile" },
  { skin: 0, hair: "side", hairColor: "#3b2a1f", shirt: "#4c5bd4", bg: "#dde1fb", mood: "smirk", headphones: true, hatColor: "#f2b632" },
  { skin: 4, hair: "bun", hairColor: "#140d09", shirt: "#c23b6b", bg: "#f9d7e4", mood: "grin" },
  { skin: 1, hair: "mohawk", hairColor: "#2d8bd8", shirt: "#333a4d", bg: "#d8ecfb", mood: "grin" },
  { skin: 3, hair: "short", hairColor: "#000", shirt: "#4caf50", bg: "#dcf2dc", mood: "smile", hat: "beanie", hatColor: "#f2b632" },
  { skin: 0, hair: "long", hairColor: "#f0cf6a", shirt: "#e5484d", bg: "#ffdcdc", mood: "smile" },
  { skin: 5, hair: "spiky", hairColor: "#1f1a17", shirt: "#8a6fe8", bg: "#e8e0ff", mood: "smirk", glasses: true },
  { skin: 2, hair: "short", hairColor: "#000", shirt: "#2f6fde", bg: "#d4e6ff", mood: "grin", hat: "scarf", hatColor: "#2a9d8f" },
  { skin: 1, hair: "side", hairColor: "#a0522d", shirt: "#f2b632", bg: "#fff2cf", mood: "grin", freckles: true },
  { skin: 4, hair: "curly", hairColor: "#0f0b08", shirt: "#ef6f5e", bg: "#ffe0d9", mood: "smirk", headphones: true, hatColor: "#2f6fde" },
  { skin: 3, hair: "ponytail", hairColor: "#24160e", shirt: "#3aa776", bg: "#d8f2e4", mood: "smile", glasses: true },
  { skin: 0, hair: "buzz", hairColor: "#8c5a2b", shirt: "#1f2a44", bg: "#dfe4ef", mood: "grin", hat: "cap", hatColor: "#3aa776" },
];

export const AVATARS = LIST.map((p, i) => ({ id: `a${i + 1}`, svg: figure(p) }));

export const avatarSvg = (id) => (AVATARS.find((a) => a.id === id) ?? AVATARS[0]).svg;
