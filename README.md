# Multiverso Nerd – Higienização e Normalização em MongoDB

Este repositório contém a solução do desafio **“O Multiverso Precisa de Organização!”**, usando MongoDB para:

- Higienizar os 75 registros originais de personagens do multiverso nerd;
- Gerar uma coleção limpa chamada **`nerd_universe_clean`**;
- Normalizar os dados em coleções relacionadas (`characters`, `universes`, `species`, `equipment`, `movies`);
- Executar algumas consultas heróicas com `$lookup` e agregações.

## Estrutura do projeto

```text
multiverso_nerd/
├─ README.md
├─ docs/
│  └─ enunciado.md
├─ data/
│  ├─ Base.json
│  ├─ Dados.json
│  └─ nerd_universe_clean.json
└─ scripts/
   ├─ etapa1_higienizacao.js
   ├─ etapa2_normalizacao.js
   └─ consultas_heroicas.js
```

- `Base.json` e `Dados.json` são os arquivos originais fornecidos no desafio.
- `nerd_universe_clean.json` é o resultado já higienizado, pronto para importar como `nerd_universe_clean`.
- Os scripts `.js` contêm os comandos para serem executados no **mongosh** ou MongoDB Shell.

---

## Como rodar no MongoDB

### 1. Criar o banco

Você pode usar, por exemplo, o banco:

```js
use MultiversoNerd;
```

### 2. Importar os arquivos brutos

Na pasta raiz do projeto (onde está a pasta `data/`):

```bash
mongoimport --db MultiversoNerd --collection universo_nerd_raw --jsonArray --file data/Base.json
mongoimport --db MultiversoNerd --collection universo_nerd_raw --jsonArray --file data/Dados.json
```

Isso cria a coleção **`universo_nerd_raw`** com os 75 documentos originais.

### 3. Executar a Etapa 1 – Higienização

No mongo shell / mongosh:

```js
use MultiversoNerd;
load("scripts/etapa1_higienizacao.js");
```

Esse script:

- Lê a coleção `universo_nerd_raw`;
- Padroniza campos (`name`, `universe`, `power_level`, etc.);
- Converte tipos (número, arrays, normaliza textos);
- Remove duplicidades (como `Batman` x `bat man`, `Thanos` duplicado, etc.);
- Gera a coleção **`nerd_universe_clean`**.

> Observação: o arquivo `data/nerd_universe_clean.json` já contém o resultado final, caso você queira apenas importar sem rodar o script:

```bash
mongoimport --db MultiversoNerd --collection nerd_universe_clean --jsonArray --file data/nerd_universe_clean.json
```

### 4. Etapa 2 – Normalização

```js
use MultiversoNerd;
load("scripts/etapa2_normalizacao.js");
```

Esse script:

- Cria as coleções:
  - `characters`
  - `universes`
  - `species`
  - `equipment`
  - `movies`
- Insere dados normalizados a partir de `nerd_universe_clean`;
- Cria chaves de referência (`universe_id`, `species_id`, etc.);
- Demonstra alguns `$lookup` para testar relacionamentos.

### 5. Consultas Heróicas (Desafio Extra)

```js
use MultiversoNerd;
load("scripts/consultas_heroicas.js");
```

Esse script inclui exemplos de:

- Personagem mais poderoso de cada universo;
- Universo com mais personagens;
- Quantos personagens possuem mais de 3 equipamentos.

---

## Entregas

- ✅ Código de higienização e normalização (`scripts/*.js`);
- ✅ Arquivo `nerd_universe_clean.json` com dados tratados;
- ✅ Documentação mínima (`README.md` + `docs/enunciado.md`).

Você só precisa subir essa estrutura para o **GitHub** e, se quiser, ajustar algum detalhe de regra de negócio que o professor peça.

Bom trabalho no Conselho Supremo da Galáxia 🚀🪐
