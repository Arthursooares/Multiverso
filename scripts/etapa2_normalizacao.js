// Etapa 2 – Normalização do Multiverso Nerd
// Fonte: nerd_universe_clean
// Coleções-alvo:
// - universes
// - species
// - equipment
// - movies
// - characters

// use MultiversoNerd;

const clean = db.nerd_universe_clean;

db.universes.drop();
db.species.drop();
db.equipment.drop();
db.movies.drop();
db.characters.drop();

// 1) universes
const universesMap = {};
let universeSeq = 1;

clean.find({}).forEach(function (doc) {
  const u = doc.universe || "Unknown";
  if (!universesMap[u]) {
    universesMap[u] = universeSeq++;
  }
});

const universesBulk = [];
Object.keys(universesMap).forEach(function (name) {
  universesBulk.push({
    _id: universesMap[name],
    name: name,
    type: "mixed", // poderia ser refinado (games, HQs, filmes, etc.)
    origin: "fictional universe"
  });
});
if (universesBulk.length > 0) {
  db.universes.insertMany(universesBulk);
}

// 2) species
const speciesMap = {};
let speciesSeq = 1;

clean.find({}).forEach(function (doc) {
  const s = doc.species || "Unknown";
  if (!speciesMap[s]) {
    speciesMap[s] = speciesSeq++;
  }
});

const speciesBulk = [];
Object.keys(speciesMap).forEach(function (name) {
  speciesBulk.push({
    _id: speciesMap[name],
    name: name,
    description: name // simples: descrição igual ao nome
  });
});
if (speciesBulk.length > 0) {
  db.species.insertMany(speciesBulk);
}

// 3) equipment
const equipmentMap = {};
let equipSeq = 1;

clean.find({}).forEach(function (doc) {
  (doc.equipment || []).forEach(function (e) {
    const key = String(e).trim();
    if (!key) return;
    if (!equipmentMap[key]) {
      equipmentMap[key] = equipSeq++;
    }
  });
});

const equipBulk = [];
Object.keys(equipmentMap).forEach(function (name) {
  equipBulk.push({
    _id: equipmentMap[name],
    name: name
  });
});
if (equipBulk.length > 0) {
  db.equipment.insertMany(equipBulk);
}

// 4) movies
const moviesMap = {};
let movieSeq = 1;

clean.find({}).forEach(function (doc) {
  (doc.movies || []).forEach(function (m) {
    const key = String(m).trim();
    if (!key) return;
    if (!moviesMap[key]) {
      moviesMap[key] = movieSeq++;
    }
  });
});

const moviesBulk = [];
Object.keys(moviesMap).forEach(function (title) {
  moviesBulk.push({
    _id: moviesMap[title],
    title: title
  });
});
if (moviesBulk.length > 0) {
  db.movies.insertMany(moviesBulk);
}

// 5) characters

const charsBulk = [];

clean.find({}).forEach(function (doc) {
  const universeId = universesMap[doc.universe || "Unknown"];
  const speciesId = speciesMap[doc.species || "Unknown"];

  const equipmentIds = [];
  (doc.equipment || []).forEach(function (e) {
    const key = String(e).trim();
    if (equipmentMap[key]) {
      equipmentIds.push(equipmentMap[key]);
    }
  });

  const movieIds = [];
  (doc.movies || []).forEach(function (m) {
    const key = String(m).trim();
    if (moviesMap[key]) {
      movieIds.push(moviesMap[key]);
    }
  });

  charsBulk.push({
    _id: doc._id,
    name: doc.name,
    alias: doc.alias || [],
    universe_id: universeId,
    species_id: speciesId,
    power_level: doc.power_level,
    power_level_text: doc.power_level_text,
    debut_year: doc.debut_year,
    equipment_ids: equipmentIds,
    movie_ids: movieIds
  });
});

if (charsBulk.length > 0) {
  db.characters.insertMany(charsBulk);
}

print("Normalização concluída:");
print("universes:", db.universes.countDocuments({}));
print("species:", db.species.countDocuments({}));
print("equipment:", db.equipment.countDocuments({}));
print("movies:", db.movies.countDocuments({}));
print("characters:", db.characters.countDocuments({}));
