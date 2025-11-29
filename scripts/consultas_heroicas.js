// Consultas Heroicas – Desafio Extra
// use MultiversoNerd;

// 1) O personagem mais poderoso de cada universo
db.characters.aggregate([
  {
    $group: {
      _id: "$universe_id",
      maxPower: { $max: "$power_level" }
    }
  },
  {
    $lookup: {
      from: "universes",
      localField: "_id",
      foreignField: "_id",
      as: "universe"
    }
  },
  { $unwind: "$universe" },
  {
    $lookup: {
      from: "characters",
      let: { uid: "$_id", mp: "$maxPower" },
      pipeline: [
        {
          $match: {
            $expr: {
              $and: [
                { $eq: ["$universe_id", "$$uid"] },
                { $eq: ["$power_level", "$$mp"] }
              ]
            }
          }
        }
      ],
      as: "characters"
    }
  },
  {
    $project: {
      _id: 0,
      universe: "$universe.name",
      maxPower: 1,
      characters: "$characters.name"
    }
  }
]);

// 2) Universo com mais personagens registrados
db.characters.aggregate([
  {
    $group: {
      _id: "$universe_id",
      totalCharacters: { $sum: 1 }
    }
  },
  { $sort: { totalCharacters: -1 } },
  { $limit: 1 },
  {
    $lookup: {
      from: "universes",
      localField: "_id",
      foreignField: "_id",
      as: "universe"
    }
  },
  { $unwind: "$universe" },
  {
    $project: {
      _id: 0,
      universe: "$universe.name",
      totalCharacters: 1
    }
  }
]);

// 3) Quantos personagens possuem mais de 3 equipamentos
db.characters.aggregate([
  {
    $project: {
      name: 1,
      equipment_count: { $size: "$equipment_ids" }
    }
  },
  {
    $match: {
      equipment_count: { $gt: 3 }
    }
  },
  {
    $group: {
      _id: null,
      total: { $sum: 1 },
      characters: { $addToSet: "$name" }
    }
  }
]);
