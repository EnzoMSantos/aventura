# The Curious Little Adventure

*Uma aventura completamente desnecessária em busca de um tesouro misterioso.*

Um pequeno jogo narrativo de navegador, feito para a Duda e pensado para o Safari do iPhone. Abre por um link: não precisa instalar nada, criar conta nem baixar arquivos.

> **Atenção:** este README conta o final. Não mande o link do repositório para ela, só o link do site.

## Antes de publicar: personalize

Tudo que é pessoal fica em [`src/config.js`](src/config.js):

| Campo | O que muda |
| --- | --- |
| `personalidades` | Qual gata é a carente e qual é a antissocial. Hoje: Chinoca carente, Chimia antissocial. Para inverter, troque os dois nomes; diálogos, expressões e comportamentos acompanham. A pelagem não muda. |
| `avo` | Como a Duda chama o avô (hoje, "Vô"). |
| `premio` | Nome e mensagem do cartão de resgate. |

As falas ficam em `src/data/dialogues/`, um arquivo por capítulo.

## Publicar no GitHub Pages (passo a passo)

Você precisa de uma conta gratuita no [GitHub](https://github.com) e do [Git](https://git-scm.com) instalado.

### 1. Criar o repositório

1. No GitHub, clique em **+ → New repository**.
2. Escolha um nome, por exemplo `aventura`. Ele aparece no link, então evite spoilers como `docinho`.
3. Deixe como **Public** (no plano gratuito, o Pages exige repositório público).
4. Não marque nenhuma opção de criar README, .gitignore ou licença. Clique em **Create repository**.

### 2. Ativar o GitHub Pages

No repositório: **Settings → Pages → Build and deployment → Source → GitHub Actions**.

Faça isso antes de enviar os arquivos, para a primeira publicação já funcionar.

### 3. Enviar os arquivos

No terminal, dentro da pasta do projeto, troque `SEU-USUARIO` e `aventura` pelos seus:

```bash
git init -b main
git add .
git commit -m "A aventura começa"
git remote add origin https://github.com/SEU-USUARIO/aventura.git
git push -u origin main
```

### 4. Pegar o link

A publicação automática já está configurada em `.github/workflows/deploy.yml` e roda a cada envio para a branch `main`.

1. Abra a aba **Actions** e espere o item "Publicar no GitHub Pages" ficar verde (cerca de um minuto).
2. O link aparece ali e também em **Settings → Pages**: `https://SEU-USUARIO.github.io/aventura/`

Se falhou porque o Pages ainda não estava ativo, faça o passo 2 e clique em **Re-run all jobs**.

Abra o link no seu próprio iPhone antes de mandar para ela.

### 5. Atualizar depois

```bash
git add .
git commit -m "Ajustes"
git push
```

O mesmo link passa a mostrar a versão nova em cerca de um minuto. O progresso salvo no aparelho dela é mantido.

## Rodar no computador

**No Windows, dê dois cliques em `JOGAR.bat`.** Ele instala o que falta e abre o jogo no navegador.

Abrir o `index.html` com clique duplo ou pelo Live Server não funciona: o jogo precisa do servidor abaixo.

Requer [Node.js](https://nodejs.org) 22.12 ou mais recente.

```bash
npm install       # instala as dependências
npm run dev       # abre em http://localhost:5173
npm run build     # gera o site final na pasta dist
npm run preview   # serve a pasta dist para conferência
```

`npm run dev` também mostra um endereço "Network": com o iPhone no mesmo Wi-Fi, dá para testar nele antes de publicar.

### Testes

```bash
npx playwright-core install webkit   # só na primeira vez
npm test
```

O teste joga os seis capítulos no WebKit, o motor do Safari, com perfil de iPhone. As capturas ficam em `tests/shots`.

## Roteiro (spoilers)

| Capítulo | O que ela faz |
| --- | --- |
| I. O Convite | Abre a capa do livro |
| II. A Floresta | Conhece as gatas e acorda três cogumelos para iluminar a trilha |
| III. A Taverna | Encontra o Vô e come tudo que está em cima do mapa |
| IV. A Biblioteca | Usa a escada e um ronronar altíssimo para tirar a gata de cima do livro |
| V. A Mansão | Explora no escuro com a lanterna, conhece um fantasma em crise e endireita três quadros |
| VI. O Tesouro | Abre o baú, descobre quem era a criatura suspeita e ganha o docinho |

Há 12 achados secretos, com dicas no Diário (botão do livro). O botão da lâmpada sempre diz o que fazer.

O progresso fica salvo no aparelho. Para recomeçar: **Diário → Recomeçar do zero**.

## Como o projeto é organizado

```text
src/
├── config.js      personalização
├── core/          Game (orquestra os capítulos) e Scene (camadas, câmera, luz)
├── systems/       diálogo, interação, progresso, salvamento, áudio, partículas
├── components/    HUD, diário, carinho, leitor de livro, cartão, transições
├── characters/    atores: Duda e gatas
├── art/           ilustrações vetoriais originais, geradas em código
├── chapters/      cenário e jogabilidade de cada capítulo
├── data/          diálogos, segredos e lista de capítulos
└── styles/
```

- **Imagens:** todo o cenário é desenhado em código e pintado uma única vez em canvas, por isso o site é leve.
- **Áudio:** sintetizado na hora, sem arquivos nem direitos autorais. Começa desligado. Se não houver som no iPhone, confira a chave de silencioso.
- **Créditos:** animações com [GSAP](https://gsap.com); fontes Almendra e Alegreya Sans (licença OFL), servidas pelo próprio site.
