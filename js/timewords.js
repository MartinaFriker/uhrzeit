// Turn a clock value (minutes since 12:00, 0-719) into German (Swiss) time phrases.

const ONES = ["null", "eins", "zwei", "drei", "vier", "fünf", "sechs", "sieben", "acht", "neun",
  "zehn", "elf", "zwölf", "dreizehn", "vierzehn", "fünfzehn", "sechzehn", "siebzehn", "achtzehn", "neunzehn"];
const TENS = { 20: "zwanzig", 30: "dreissig", 40: "vierzig", 50: "fünfzig" };

export function numberWord(n) {
  if (n < 20) return ONES[n];
  const ten = Math.floor(n / 10) * 10;
  const one = n % 10;
  if (!one) return TENS[ten];
  return `${one === 1 ? "ein" : ONES[one]}und${TENS[ten]}`;
}

const split = (value) => {
  const v = ((value % 720) + 720) % 720;
  return { hour: Math.floor(v / 60) || 12, minute: v % 60 };
};
const nextHour = (h) => (h % 12) + 1;
// "ein Uhr" but "Viertel ab eins".
const hourWithUhr = (h) => `${h === 1 ? "ein" : numberWord(h)} Uhr`;

export function analogText(value) {
  const { hour, minute } = split(value);
  const next = numberWord(nextHour(hour));
  const cur = numberWord(hour);
  switch (minute) {
    case 0: return hourWithUhr(hour);
    case 15: return `Viertel ab ${cur}`;
    case 25: return `fünf vor halb ${next}`;
    case 30: return `halb ${next}`;
    case 35: return `fünf ab halb ${next}`;
    case 45: return `Viertel vor ${next}`;
    default:
      if (minute < 30) return `${numberWord(minute)} ab ${cur}`;
      return `${numberWord(60 - minute)} vor ${next}`;
  }
}

export function digitalText(value) {
  const { hour, minute } = split(value);
  return minute ? `${hourWithUhr(hour)} ${numberWord(minute)}` : hourWithUhr(hour);
}

export function digitalDigits(value) {
  const { hour, minute } = split(value);
  return `${hour}:${String(minute).padStart(2, "0")}`;
}
