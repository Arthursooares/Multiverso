// Etapa 1 – Higienização do Multiverso Nerd
// Banco: MultiversoNerd
// Coleção de entrada: universo_nerd_raw (importada de Base.json + Dados.json)
// Coleção de saída: nerd_universe_clean

// Recomenda-se rodar em mongosh:
//
// use MultiversoNerd;

const rawCollection = db.universo_nerd_raw;
const cleanCollection = db.nerd_universe_clean;

cleanCollection.drop();

// Funções auxiliares em JavaScript (mongosh)

function normalizeName(name) {
  if (!name) return null;
  let s = String(name).trim().toLowerCase();
  if (!s) return null;
  return s.split(/\s+/).map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");
}

function canonicalUniverse(u) {
  if (!u) return null;
  const raw = String(u).trim();
  const low = raw.toLowerCase();

  if (low.includes("marvel")) return "Marvel";
  if (low.includes("dc comics")) return "DC Comics";
  if (low === "dc") return "DC";
  if (low.includes("star wars") || low === "starwars") return "Star Wars";
  if (low.includes("wizarding world")) return "Wizarding World";
  if (low.includes("halo")) return "Halo";
  if (low.includes("middle-earth") || low.includes("middle earth")) return "Middle-earth";
  if (low.includes("dragon ball") || low.includes("dragonball")) return "Dragon Ball";
  if (low.includes("legend of zelda")) return "The Legend of Zelda";
  if (low.includes("god of war")) return "God of War";
  if (low.includes("nintendo")) return "Nintendo";
  if (low.includes("pokemon")) return "Pokémon";
  if (low.includes("sega")) return "Sega";
  if (low.includes("rick and morty") || low.includes("rick & morty")) return "Rick and Morty";
  if (low.includes("stranger things")) return "Stranger Things";
  if (low.includes("simpsons")) return "The Simpsons";
  if (low.includes("final fantasy")) return "Final Fantasy";
  if (low.includes("avatar the last airbender")) return "Avatar: The Last Airbender";
  if (low === "avatar") return "Avatar";
  if (low.includes("dreamworks")) return "DreamWorks";
  if (low.includes("transformers")) return "Transformers";
  if (low.includes("metroid")) return "Metroid";
  if (low.includes("assassins creed")) return "Assassin's Creed";
  if (low.includes("horizon zero dawn")) return "Horizon";
  if (low.includes("the last of us")) return "The Last Of Us";
  if (low.includes("one punch man")) return "One Punch Man";
  if (low.includes("one piece")) return "One Piece";
  if (low.includes("capcom")) return "Capcom";

  return raw.split(/\s+/).map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(" ");
}

function parseDebutYear(value) {
  if (value === null || value === undefined) return null;
  if (typeof value === "number") return value;
  const s = String(value).trim();
  const match = s.match(/\d{4}/);
  if (match) return parseInt(match[0], 10);
  const txt = s.toLowerCase();
  if (txt === "nineteen sixty three") return 1963;
  return null;
}

function parsePowerLevel(value) {
  if (value === null || value === undefined) return { num: null, text: null };
  if (typeof value === "number") return { num: value, text: null };

  const s = String(value).trim();
  if (s === "") return { num: null, text: null };
  const digits = s.replace(/[^\d]/g, "");
  if (digits) {
    const num = parseInt(digits, 10);
    if (!isNaN(num)) {
      return { num: num, text: digits === s ? null : s };
    }
  }
  if (s.toLowerCase().includes("9000")) {
    return { num: 9001, text: s };
  }
  return { num: null, text: s };
}

function normalizeList(value) {
  if (value === null || value === undefined) return [];
  let items = [];
  if (Array.isArray(value)) {
    items = value;
  } else {
    items = String(value).split(",");
  }
  const result = [];
  const seen = new Set();
  for (let item of items) {
    if (item === null || item === undefined) continue;
    let s = String(item).trim();
    if (!s || s.toUpperCase() === "N/A") continue;
    const key = s.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      result.push(s);
    }
  }
  return result;
}

function normalizeSpecies(value) {
  if (!value) return null;
  return String(value).trim();
}

function normalizeAlias(value, nameNorm) {
  let aliases = [];
  if (value === null || value === undefined) {
    aliases = [];
  } else if (Array.isArray(value)) {
    aliases = value;
  } else {
    aliases = [value];
  }
  const cleaned = [];
  const seen = new Set();
  const base = (nameNorm || "").toLowerCase();
  for (let a of aliases) {
    if (a === null || a === undefined) continue;
    let s = String(a).trim();
    if (!s || s.toUpperCase() === "N/A") continue;
    if (s.toLowerCase() === base) continue;
    const key = s.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      cleaned.push(s);
    }
  }
  return cleaned;
}

function getRawField(doc, keys) {
  for (let k of keys) {
    if (doc[k] !== undefined) return doc[k];
  }
  return null;
}

// 1) Lê todos os documentos brutos e gera uma lista intermediária normalizada (ainda com duplicatas)

const cleanedTemp = [];

rawCollection.find({}).forEach(function (rec) {
  const nameRaw = getRawField(rec, ["name", "Name", "nome", "Nome", "char_name", "charName", "Char_name"]);
  const nameNorm = normalizeName(nameRaw);
  const aliasRaw = getRawField(rec, ["alias", "Alias"]);
  const universeRaw = getRawField(rec, ["universe", "Universe"]);
  const firstAppRaw = getRawField(rec, ["first_appearance", "First_Appearance", "firstAppearance"]);
  const powerRaw = getRawField(rec, ["powerLevel", "PowerLevel", "power_level", "Power_level", "powerlevel", "Power_Level"]);
  const equipmentRaw = rec["equipment"];
  const speciesRaw = rec["species"];
  const moviesRaw = rec["movies"];
  const debutRaw = rec["debut_year"];

  const universeNorm = canonicalUniverse(universeRaw);
  const debutYear = parseDebutYear(debutRaw);
  const power = parsePowerLevel(powerRaw);
  const equipmentList = normalizeList(equipmentRaw);
  const moviesList = normalizeList(moviesRaw);
  const speciesNorm = normalizeSpecies(speciesRaw);
  const aliasList = normalizeAlias(aliasRaw, nameNorm);

  cleanedTemp.push({
    _source_ids: [rec._id],
    name: nameNorm,
    alias: aliasList,
    universe: universeNorm,
    first_appearance: firstAppRaw,
    power_level: power.num,
    power_level_text: power.text,
    equipment: equipmentList,
    species: speciesNorm,
    movies: moviesList,
    debut_year: debutYear
  });
});

// 2) Agrupa por chave (nome + universo) para remover duplicidades

function dedupKey(doc) {
  const name = (doc.name || "").toLowerCase().replace(/[^a-z0-9]+/g, "");
  const universe = (doc.universe || "").toLowerCase();
  return name + "::" + universe;
}

const groups = {};

cleanedTemp.forEach(function (doc) {
  const key = dedupKey(doc);
  if (!groups[key]) {
    groups[key] = [];
  }
  groups[key].push(doc);
});

// 3) Faz o merge dos grupos e insere em nerd_universe_clean

let newId = 1;
Object.keys(groups).forEach(function (key) {
  const docs = groups[key];

  const sourceIds = [];
  docs.forEach(d => {
    (d._source_ids || []).forEach(sid => {
      if (!sourceIds.includes(sid)) sourceIds.push(sid);
    });
  });

  const names = docs.map(d => d.name).filter(n => n);
  const name = names.length > 0 ? names[0] : null;

  const aliasSet = [];
  const seenAlias = new Set();
  docs.forEach(d => {
    (d.alias || []).forEach(a => {
      const k = String(a).toLowerCase();
      if (!seenAlias.has(k)) {
        seenAlias.add(k);
        aliasSet.push(a);
      }
    });
  });

  const universes = docs.map(d => d.universe).filter(u => u);
  const universe = universes.length > 0 ? universes[0] : null;

  const firstApps = docs.map(d => d.first_appearance).filter(f => f);
  const firstApp = firstApps.length > 0 ? firstApps[0] : null;

  const nums = docs.map(d => d.power_level).filter(n => typeof n === "number");
  const powerLevel = nums.length > 0 ? Math.max.apply(null, nums) : null;

  const powerTexts = docs.map(d => d.power_level_text).filter(t => t);
  const powerText = powerTexts.length > 0 ? powerTexts[0] : null;

  const speciesList = docs.map(d => d.species).filter(s => s);
  const species = speciesList.length > 0 ? speciesList[0] : null;

  const years = docs.map(d => d.debut_year).filter(y => typeof y === "number");
  const debutYear = years.length > 0 ? Math.min.apply(null, years) : null;

  const equipSeen = new Set();
  const equipment = [];
  docs.forEach(d => {
    (d.equipment || []).forEach(e => {
      const k = String(e).trim().toLowerCase();
      if (k && !equipSeen.has(k)) {
        equipSeen.add(k);
        equipment.push(e);
      }
    });
  });

  const movSeen = new Set();
  const movies = [];
  docs.forEach(d => {
    (d.movies || []).forEach(m => {
      const k = String(m).trim().toLowerCase();
      if (k && !movSeen.has(k)) {
        movSeen.add(k);
        movies.push(m);
      }
    });
  });

  cleanCollection.insertOne({
    _id: newId,
    name: name,
    alias: aliasSet,
    universe: universe,
    first_appearance: firstApp,
    power_level: powerLevel,
    power_level_text: powerText,
    equipment: equipment,
    species: species,
    movies: movies,
    debut_year: debutYear,
    _source_ids: sourceIds
  });

  newId += 1;
});

print("Documentos higienizados inseridos em nerd_universe_clean:", cleanCollection.countDocuments({}));
