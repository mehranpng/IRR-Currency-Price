const TARGET_URL = "https://www.iranintl.com/finance";
const PERSIAN_DIGITS = "۰۱۲۳۴۵۶۷۸۹";

const SECTION_MAP = {
  Gold: "gold",
  Stock: "stock",
  Currencies: "currencies",
  CryptoDollar: "crypto",
  Oil: "oil",
};

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Content-Type": "application/json; charset=utf-8",
};

function toNumber(str) {
  if (!str) return null;
  const normalized = str
    .replace(/[۰-۹]/g, (d) => PERSIAN_DIGITS.indexOf(d))
    .replace(/٬|,/g, "")
    .replace(/٫/g, ".")
    .replace(/%/g, "")
    .trim();
  const num = Number(normalized);
  return Number.isNaN(num) ? null : num;
}

function parseFinanceHtml(html) {
  const clean = html.replace(/\\"/g, '"');

  const refs = new Map();
  for (const m of clean.matchAll(/(?:^|\\n)([0-9a-f]+):(\[[\s\S]*?\])(?=\\n|"\])/g)) {
    refs.set(m[1], m[2]);
  }

  function parseRow(chunk) {
    const idMatch = chunk.match(/"tr","prc_([^"]+)"/);
    const titleMatch = chunk.match(/itemTitle","children":"([^"]+)"/);
    const priceMatch = chunk.match(/priceCell","children":"([^"]+)"/);
    let chgMatch = chunk.match(/changeValue[^"]*","children":\[([^\]]+)\]/);
    let dirSrc = chunk;

    if (!chgMatch) {
      const refMatch = chunk.match(/changeCell","children":\[.*?"\$L([0-9a-f]+)"\]/);
      if (refMatch && refs.has(refMatch[1])) {
        dirSrc = refs.get(refMatch[1]);
        chgMatch = dirSrc.match(/"children":\[([^\]]+)\]/);
      }
    }

    let change = null;
    if (chgMatch) {
      const val = toNumber(chgMatch[1].replace(/[" ,]/g, ""));
      if (val !== null) {
        change = dirSrc.includes("negative") ? -Math.abs(val) : val;
      }
    }

    return {
      id: idMatch ? idMatch[1] : null,
      title: titleMatch ? titleMatch[1] : null,
      price: priceMatch ? toNumber(priceMatch[1]) : null,
      change,
    };
  }

  const gridMatches = [...clean.matchAll(/"gridArea":"([^"]+)"/g)];
  const result = {};

  for (let i = 0; i < gridMatches.length; i++) {
    const area = gridMatches[i][1];
    const key = SECTION_MAP[area] || area.toLowerCase();
    const start = gridMatches[i].index;
    const nextGrid = i + 1 < gridMatches.length ? gridMatches[i + 1].index : clean.length;
    const lineEnd = clean.indexOf("\\n", start);
    const end = lineEnd !== -1 && lineEnd < nextGrid ? lineEnd : nextGrid;
    const block = clean.slice(start, end);

    const rows = [];
    const seen = new Set();

    for (const m of block.matchAll(/"tr","prc_([^"]+)"/g)) {
      if (seen.has(m[1])) continue;
      seen.add(m[1]);
      rows.push(parseRow(block.slice(m.index, m.index + 1000)));
    }

    for (const m of block.matchAll(/"\$L([0-9a-f]+)"/g)) {
      const refChunk = refs.get(m[1]);
      if (!refChunk || !refChunk.includes('"tr","prc_')) continue;
      const row = parseRow(refChunk);
      if (row.id && !seen.has(row.id)) {
        seen.add(row.id);
        rows.push(row);
      }
    }

    if (rows.length > 0) {
      result[key] = rows;
    }
  }

  return result;
}

export default {
  async fetch(request) {
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: CORS_HEADERS });
    }

    try {
      const res = await fetch(TARGET_URL, {
        headers: { "User-Agent": "Mozilla/5.0" },
        cf: { cacheTtl: 30, cacheEverything: true },
      });

      if (!res.ok) {
        return new Response(
          JSON.stringify({ error: `Upstream returned ${res.status}` }),
          { status: 502, headers: CORS_HEADERS }
        );
      }

      const data = parseFinanceHtml(await res.text());

      return new Response(JSON.stringify(data), {
        status: 200,
        headers: {
          ...CORS_HEADERS,
          "Cache-Control": "public, max-age=30",
        },
      });
    } catch (err) {
      return new Response(
        JSON.stringify({ error: "Failed to fetch finance data" }),
        { status: 500, headers: CORS_HEADERS }
      );
    }
  },
};
