const fs = require("fs");
const https = require("https");

const lists = JSON.parse(
  fs.readFileSync("./titles.json", "utf8")
);

function get(url) {
  return new Promise((resolve, reject) => {
    https.get(url, {
      headers: {
        "User-Agent": "Mozilla/5.0",
        "Accept": "application/json"
      }
    }, res => {
      let data = "";

      res.on("data", chunk => {
        data += chunk;
      });

      res.on("end", () => {
        resolve(data);
      });

    }).on("error", reject);
  });
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function normalize(title) {
  return title
    .toLowerCase()
    .replace(/[’']/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

async function imdbSearch(title) {

  const url =
    "https://v3.sg.media-imdb.com/suggestion/x/" +
    encodeURIComponent(title) +
    ".json";

  try {

    const raw = await get(url);
    const data = JSON.parse(raw);

    const results = data.d || [];

    const series = results.filter(x =>
      x.id &&
      /^tt\d+$/.test(x.id) &&
      (
        x.q === "TV series" ||
        x.q === "TV mini-series" ||
        x.q === "tvSeries" ||
        x.q === "tvMiniSeries"
      )
    );

    if (!series.length) {
      return null;
    }

    const wanted = normalize(title);

    let best = series.find(x =>
      normalize(x.l || "") === wanted
    );

    if (!best) {
      best = series[0];
    }

    return {
      imdb_id: best.id,
      name: best.l || title,
      year: best.y || null
    };

  } catch (error) {
    return null;
  }
}

async function resolve(category, titles) {

  const output = [];

  console.log("");
  console.log("====================================");
  console.log(category.toUpperCase());
  console.log("====================================");

  for (const title of titles) {

    process.stdout.write(
      "Buscando " + title + " ... "
    );

    const result = await imdbSearch(title);

    if (!result) {
      console.log("NO IMDb");
      continue;
    }

    console.log(
      result.imdb_id +
      (result.year ? " (" + result.year + ")" : "")
    );

    output.push({
      id: result.imdb_id,
      type: "series",
      name: result.name,
      year: result.year,
      imdb_id: result.imdb_id
    });

    await sleep(200);
  }

  return output;
}

async function main() {

  console.log("");
  console.log("==========================================");
  console.log(" GMMTV BL & GL UNIVERSE");
  console.log(" IMDb CATALOG BUILDER");
  console.log("==========================================");

  const bl = await resolve(
    "GMMTV BL",
    lists.bl
  );

  const gl = await resolve(
    "GMMTV GL",
    lists.gl
  );

  /*
   * Excepción: Ossan's Love Thailand
   * TMDB 237329
   */

  if (!bl.some(x =>
    x.tmdb_id === "237329"
  )) {

    bl.push({
      id: "237329",
      type: "series",
      name: "Ossan's Love Thailand",
      year: 2025,
      tmdb_id: "237329"
    });

  }

  /*
   * Excepción: Good Boy
   * IMDb tt39029595
   */

  if (!bl.some(x =>
    x.imdb_id === "tt39029595"
  )) {

    bl.push({
      id: "tt39029595",
      type: "series",
      name: "Good Boy",
      year: 2026,
      imdb_id: "tt39029595"
    });

  }

  const catalog = {
    bl: bl,
    gl: gl
  };

  fs.writeFileSync(
    "./catalog.json",
    JSON.stringify(
      catalog,
      null,
      2
    )
  );

  console.log("");
  console.log("==========================================");
  console.log(" RESULTADO");
  console.log("==========================================");
  console.log("");
  console.log("BL:", bl.length);
  console.log("GL:", gl.length);
  console.log("TOTAL:", bl.length + gl.length);
  console.log("");
  console.log("catalog.json creado correctamente.");
  console.log("");

}

main();
