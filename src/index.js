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

function extractRscRefs(html) {
  let stream = "";
  for (const m of html.matchAll(/self\.__next_f\.push\(\[1,("(?:[^"\\]|\\.)*")\]\)/g)) {
    try {
      stream += JSON.parse(m[1]);
    } catch {
      // Ignore malformed chunks
    }
  }

  const refs = new Map();
  for (const line of stream.split("\n")) {
    const colon = line.indexOf(":");
    if (colon <= 0) continue;
    const id = line.slice(0, colon);
    if (!/^[0-9a-f]+$/.test(id)) continue;
    const payload = line.slice(colon + 1);
    if (payload.startsWith("[") || payload.startsWith("{")) {
      try {
        refs.set(id, JSON.parse(payload));
      } catch {
        // Ignore non-JSON RSC payloads
      }
    }
  }
  return refs;
}

function resolveRef(node, refs, visited = new Set()) {
  if (typeof node === "string") {
    const m = node.match(/^\$L?([0-9a-f]+)$/);
    if (m && refs.has(m[1]) && !visited.has(m[1])) {
      const nextVisited = new Set(visited);
      nextVisited.add(m[1]);
      return resolveRef(refs.get(m[1]), refs, nextVisited);
    }
  }
  return node;
}

function isElement(node) {
  return Array.isArray(node) && node[0] === "$" && typeof node[1] === "string" && node[3] && typeof node[3] === "object";
}

function walkTree(node, refs, visitor, visited = new Set()) {
  if (typeof node === "string") {
    const m = node.match(/^\$L?([0-9a-f]+)$/);
    if (m && refs.has(m[1]) && !visited.has(m[1])) {
      const nextVisited = new Set(visited);
      nextVisited.add(m[1]);
      walkTree(refs.get(m[1]), refs, visitor, nextVisited);
    }
    return;
  }

  if (!node || typeof node !== "object") return;

  if (isElement(node)) {
    if (visitor(node) === false) return;
    walkTree(node[3].children, refs, visitor, visited);
    return;
  }

  if (Array.isArray(node)) {
    for (const item of node) {
      walkTree(item, refs, visitor, visited);
    }
  }
}

function extractText(node, refs, visited = new Set()) {
  const resolved = resolveRef(node, refs, visited);
  if (typeof resolved === "string" || typeof resolved === "number") {
    return String(resolved);
  }
  if (Array.isArray(resolved)) {
    if (isElement(resolved)) {
      return extractText(resolved[3].children, refs, visited);
    }
    return resolved.map((item) => extractText(item, refs, visited)).join("");
  }
  return "";
}

function isNegativeChange(node, refs) {
  let negative = false;
  walkTree(node, refs, (el) => {
    const props = el[3];
    const cls = typeof props.className === "string" ? props.className : "";
    const aria = typeof props["aria-label"] === "string" ? props["aria-label"] : "";
    if (cls.includes("negative") || cls.includes("downIcon") || aria.includes("decrease")) {
      negative = true;
      return false;
    }
  });
  return negative;
}

function parseRowElement(trEl, refs) {
  const id = trEl[2].slice(4); // strip "prc_"
  const cells = [];

  walkTree(trEl[3].children, refs, (el) => {
    if (el[1] === "td") {
      cells.push(el);
      return false;
    }
  });

  const findCell = (keyword, fallbackIdx) =>
    cells.find((c) => typeof c[3].className === "string" && c[3].className.includes(keyword)) ||
    cells[fallbackIdx] ||
    null;

  const titleCell = findCell("itemCell", 0);
  const priceCell = findCell("priceCell", 1);
  const changeCell = findCell("changeCell", 2);

  const title = titleCell ? extractText(titleCell, refs).trim() || null : null;
  const price = priceCell ? toNumber(extractText(priceCell, refs)) : null;

  let change = null;
  if (changeCell) {
    const val = toNumber(extractText(changeCell, refs));
    if (val !== null) {
      change = isNegativeChange(changeCell, refs) ? -Math.abs(val) : val;
    }
  }

  return { id, title, price, change };
}

function parseFinanceHtml(html) {
  const refs = extractRscRefs(html);
  const result = {};

  for (const root of refs.values()) {
    walkTree(root, refs, (el) => {
      const area = el[3]?.style?.gridArea;
      if (typeof area !== "string") return;

      const key = SECTION_MAP[area] || area.toLowerCase();
      if (result[key]) return false;

      const rows = [];
      const seen = new Set();

      walkTree(el[3].children, refs, (child) => {
        if (child[1] === "tr" && typeof child[2] === "string" && child[2].startsWith("prc_")) {
          const row = parseRowElement(child, refs);
          if (row.id && !seen.has(row.id)) {
            seen.add(row.id);
            rows.push(row);
          }
          return false;
        }
      });

      if (rows.length > 0) {
        result[key] = rows;
      }
      return false;
    });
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
