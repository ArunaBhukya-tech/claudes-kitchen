/*
 * Menu search: every word typed must match somewhere.
 * Ranking: name starts with > name contains > category/tag/veg > description.
 */
export function searchMenu(items, q) {
  const words = q.toLowerCase().trim().split(/\s+/).filter(Boolean);
  if (!words.length) return items;
  return items
    .map((m) => {
      const name = m.name.toLowerCase();
      const meta = `${m.category} ${m.tag} ${
        m.veg ? 'veg vegetarian' : 'non-veg nonveg'
      }`.toLowerCase();
      const desc = m.desc.toLowerCase();
      let score = 0;
      for (const w of words) {
        if (name.startsWith(w)) score += 6;
        else if (name.includes(w)) score += 4;
        else if (meta.includes(w)) score += 2;
        else if (desc.includes(w)) score += 1;
        else return null;
      }
      return { m, score };
    })
    .filter(Boolean)
    .sort((a, b) => b.score - a.score)
    .map((r) => r.m);
}

const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/* Highlights the typed words inside a dish name */
export function Highlight({ text, q }) {
  const words = q.trim().split(/\s+/).filter(Boolean).map(escape);
  if (!words.length) return text;
  const re = new RegExp(`(${words.join('|')})`, 'gi');
  return text.split(re).map((part, i) =>
    i % 2 === 1 ? <mark key={i}>{part}</mark> : part
  );
}
