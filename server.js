const express = require("express");
const fs = require("fs");

const app = express();
const PORT = process.env.PORT || 7070;

const catalog = JSON.parse(
  fs.readFileSync("./catalog.json", "utf8")
);

const all = [
  ...catalog.bl,
  ...catalog.gl
];

const manifest = {
  id: "org.gmmtv.blgl.universe",
  version: "2.0.0",
  name: "GMMTV BL & GL Universe",
  description: "Complete GMMTV BL and GL Universe",
  resources: [
    "catalog",
    "meta"
  ],
  types: [
    "series"
  ],
  catalogs: [
    {
      type: "series",
      id: "gmmtv-bl",
      name: "GMMTV BL"
    },
    {
      type: "series",
      id: "gmmtv-gl",
      name: "GMMTV GL"
    }
  ]
};

app.get("/", (req, res) => {
  res.json({
    addon: "GMMTV BL & GL Universe",
    status: "online",
    bl: catalog.bl.length,
    gl: catalog.gl.length,
    total: all.length
  });
});

app.get("/manifest.json", (req, res) => {
  res.json(manifest);
});

app.get(
  "/catalog/series/gmmtv-bl.json",
  (req, res) => {

    res.json({
      metas: catalog.bl.map(x => ({
        id: x.id,
        type: "series",
        name: x.name,
        year: x.year,
        ...(x.imdb_id && {
          imdb_id: x.imdb_id
        }),
        ...(x.tmdb_id && {
          tmdb_id: x.tmdb_id
        })
      }))
    });

  }
);

app.get(
  "/catalog/series/gmmtv-gl.json",
  (req, res) => {

    res.json({
      metas: catalog.gl.map(x => ({
        id: x.id,
        type: "series",
        name: x.name,
        year: x.year,
        ...(x.imdb_id && {
          imdb_id: x.imdb_id
        }),
        ...(x.tmdb_id && {
          tmdb_id: x.tmdb_id
        })
      }))
    });

  }
);

app.get(
  "/meta/series/:id.json",
  (req, res) => {

    const item = all.find(x =>
      x.id === req.params.id ||
      x.imdb_id === req.params.id ||
      x.tmdb_id === req.params.id
    );

    if (!item) {
      return res.status(404).json({
        err: "Series not found"
      });
    }

    res.json({
      meta: {
        id: item.id,
        type: "series",
        name: item.name,
        year: item.year,
        ...(item.imdb_id && {
          imdb_id: item.imdb_id
        }),
        ...(item.tmdb_id && {
          tmdb_id: item.tmdb_id
        })
      }
    });

  }
);

app.listen(PORT, () => {
  console.log(
    "GMMTV BL & GL Universe running on port " +
    PORT
  );
});
