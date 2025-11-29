# Desafio – O Multiverso Precisa de Organização!

Este projeto resolve o desafio de higienização e normalização dos dados do **Multiverso Nerd**.

- Dois arquivos JSON (`Base.json` e `Dados.json`) contêm 75 registros de personagens, criaturas e heróis.
- Os dados possuem problemas de:
  - nomes de campos diferentes (`Name`, `nome`, `char_name`…),
  - capitalização inconsistente (`tOny stark`),
  - tipos errados (`"95"` em vez de número),
  - listas em string em vez de arrays reais,
  - universos duplicados com nomes diferentes (`"marvel studios"`, `"MARVEL COMICS"`),
  - duplicidade de personagens (`Batman` x `bat man`, `Thanos` em vários registros etc.).

## Etapa 1 – Higienização

Tarefas:

1. Padronizar nomes de campos (tudo converge para um esquema comum).
2. Corrigir capitalização e espaços extras.
3. Converter tipos para valores adequados (número, array, string, nulo).
4. Tratar valores nulos, vazios ou `"N/A"`.
5. Transformar listas inconsistentes (string separada por vírgula) em arrays.
6. Unificar universos semelhantes (ex.: tudo que contém "marvel" vira `"Marvel"`).
7. Eliminar duplicidades de personagens.
8. Gerar a coleção limpa `nerd_universe_clean` (e o arquivo `nerd_universe_clean.json`).

## Etapa 2 – Normalização

Criar coleções derivadas:

- `characters` – informações principais dos personagens;
- `universes` – nome, tipo, origem;
- `species` – nome e descrição;
- `equipment` – equipamentos icônicos;
- `movies` – obras em que o personagem aparece.

Todas relacionadas via IDs (`universe_id`, `species_id`, `equipment_ids`, `movie_ids`), testadas com `$lookup`.

## Desafio Extra

Exemplos de consultas:

- Personagem mais poderoso em cada universo;
- Universo com mais personagens;
- Quantos personagens têm mais de 3 equipamentos.

As implementações detalhadas estão em:

- `scripts/etapa1_higienizacao.js`
- `scripts/etapa2_normalizacao.js`
- `scripts/consultas_heroicas.js`
