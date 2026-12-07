# Linktwig 🌿

[![Netlify Status](https://api.netlify.com/api/v1/badges/1864abfa-48e5-4e29-9d5f-21166bd6acf8/deploy-status)](https://app.netlify.com/projects/brayner/deploys)
[![CI](https://github.com/victorbrayner/linktwig/actions/workflows/ci.yml/badge.svg)](https://github.com/victorbrayner/linktwig/actions/workflows/ci.yml)

Uma página de links de perfil ("link-in-bio") moderna, interativa e acessível, construída com HTML, CSS e JavaScript puros. Todos os seus dados ficam em um único arquivo JSON.

**Veja funcionando:** [brayner.dev](https://brayner.dev)

---

## ✨ Funcionalidades

- **🍱 Cards em Bento Grid:** cards de tamanhos variados (1x1, 2x1 e 2x2), com ícone na cor de cada marca, brilho que segue o cursor e layout em duas colunas no desktop (perfil fixo à esquerda).
- **🐍 Cobrinha no Fundo:** uma cobrinha percorre a grade de pontos caçando comida e cresce a cada mordida. Clique no fundo para colocar comida onde quiser. Pode ser desligada na configuração.
- **🖱️ Grade Reativa ao Cursor:** os pontos do fundo acendem e crescem ao redor do mouse.
- **🎨 Uma cor, um tema inteiro:** escolha a cor de destaque, e o card principal, a cobrinha e o efeito do mouse se ajustam a ela.
- **🌗 Tema Claro e Escuro:** segue a preferência do sistema.
- **♿ Acessível:** navegação por teclado, textos para leitores de tela gerados automaticamente, link "Pular para o conteúdo" e suporte a `prefers-reduced-motion` (a cobrinha e as animações são desligadas).
- **📱 Responsivo:** no celular, os dois cards principais aparecem logo na primeira tela.
- **🔗 Prévia em redes sociais:** título, descrição e foto aparecem ao compartilhar o link no WhatsApp, LinkedIn e X.
- **⚙️ Leve:** sem frameworks. O gerador da página roda só com Node, sem dependências.

---

## 🚀 Crie a sua em 5 minutos

Você não precisa instalar nada: dá para fazer tudo pelo navegador.

**1. Crie a sua cópia e publique**

[![Deploy to Netlify](https://www.netlify.com/img/deploy/button.svg)](https://app.netlify.com/start/deploy?repository=https://github.com/victorbrayner/linktwig)

O botão cria uma cópia deste repositório na sua conta do GitHub e publica o site no Netlify. Nesse primeiro momento, o site ainda mostra os dados de exemplo do autor.

Se preferir só criar a cópia, sem publicar ainda, use o botão **Use this template** no topo desta página do GitHub.

**2. Troque os dados pelos seus**

No GitHub, abra a sua cópia do repositório:

1. Abra `site.config.example.json`, copie todo o conteúdo, abra `site.config.json`, clique no lápis (✏️) e cole no lugar do conteúdo atual.
2. Edite nome, bio, textos e links. A seção _O que dá para configurar_, mais abaixo, explica cada campo.
3. Clique em **Commit changes**.

**3. Troque a foto e o ícone da aba**

Na pasta `assets/`, use **Add file → Upload files** para enviar:

- a sua foto (quadrada, pelo menos 240×240), e coloque o nome dela em `profile.image` no `site.config.json`;
- o seu `favicon.ico`, se quiser trocar o ícone da aba.

**4. Pronto**

Cada commit publica o site de novo em cerca de um minuto. Se algo estiver errado na configuração, o deploy falha e o log do Netlify diz exatamente o quê (por exemplo, `o ícone "githb" não existe em icons/`). Enquanto isso, a versão anterior continua no ar.

**Domínio próprio:** configure em _Domain management_ no Netlify. A prévia em redes sociais usa automaticamente o domínio principal do site.

---

## 💻 Editar no seu computador

Precisa de Node 20 ou mais recente.

```bash
git clone https://github.com/<seu-usuario>/<sua-copia>.git
cd <sua-copia>
npm install
npm run dev   # abre em http://localhost:5173 e recarrega a cada mudança
```

No VS Code, o `site.config.json` tem autocompletar e mostra erros enquanto você digita.

| Comando          | O que faz                                             |
| ---------------- | ----------------------------------------------------- |
| `npm run dev`    | Servidor local com recarga automática                 |
| `npm run build`  | Gera a página final na pasta `dist/`                  |
| `npm run check`  | Só valida o `site.config.json`, com mensagens de erro |
| `npm run lint`   | ESLint                                                |
| `npm run format` | Prettier                                              |

---

## ⚙️ O que dá para configurar

Tudo fica no `site.config.json`. O `site.config.example.json` tem um exemplo completo.

| Campo               | O que é                                                                                    |
| ------------------- | ------------------------------------------------------------------------------------------ |
| `lang`              | Idioma da página (padrão: `pt-BR`)                                                         |
| `siteUrl`           | Endereço do site. Opcional no Netlify; obrigatório em outras hospedagens                   |
| `profile.name`      | Seu nome                                                                                   |
| `profile.bio`       | Uma linha abaixo do nome                                                                   |
| `profile.image`     | Caminho da foto, como `assets/minha-foto.jpg`                                              |
| `profile.imageAlt`  | Descrição da foto para leitores de tela (padrão: "Foto de _nome_")                         |
| `seo.title`         | Título da aba e da prévia em redes sociais                                                 |
| `seo.description`   | Descrição em buscadores e na prévia                                                        |
| `seo.keywords`      | Lista de palavras-chave                                                                    |
| `seo.shareImage`    | Imagem da prévia em redes sociais (padrão: a foto do perfil)                               |
| `theme.accent`      | Cor de destaque, em hexadecimal, como `#f97316`                                            |
| `background.snake`  | `false` desliga a cobrinha (padrão: `true`)                                                |
| `background.cursor` | `false` desliga os pontos que acendem perto do mouse e o brilho nos cards (padrão: `true`) |
| `strings`           | Textos fixos da interface (`newTab`, `skipLink`, `linksLabel`), para traduzir              |
| `links`             | Os cards, na ordem em que aparecem                                                         |

### Cards

Cada card precisa de `title`, `url` e `icon`. O resto é opcional:

```json
{
  "title": "Grupo de Vagas",
  "subtitle": "Recife e remoto · WhatsApp",
  "url": "https://chat.whatsapp.com/...",
  "icon": "whatsapp",
  "size": "2x1",
  "brand": "#25d366",
  "cta": "Entrar"
}
```

| Campo       | O que é                                                                                          |
| ----------- | ------------------------------------------------------------------------------------------------ |
| `subtitle`  | Texto menor abaixo do título (usuário, domínio, descrição curta)                                 |
| `size`      | `1x1` (padrão), `2x1` ou `2x2`. No celular, o `2x2` vira `2x1`                                   |
| `brand`     | Cor do ícone: hexadecimal, `accent` (padrão), `mono` (preto ou branco) ou `instagram`            |
| `cta`       | Texto de um botão no canto do card. Sem ele, aparece uma seta                                    |
| `featured`  | `true` para o card de destaque, preenchido com a cor de destaque. Use com `size: "2x2"`          |
| `ariaLabel` | Descrição para leitores de tela, se o título não bastar. "abre em nova aba" é adicionado sozinho |

**Montando a grade:** no desktop são 4 colunas; no celular, 2. A grade se reorganiza sozinha, mas pode sobrar espaço vazio no fim. O build avisa quando isso acontece, por exemplo: `A grade de 4 colunas (desktop) fica com 1 espaço(s) vazio(s)`. Para fechar o espaço, troque o tamanho de algum card ou adicione outro.

### Ícones

Cada nome em `icon` é um arquivo da pasta `icons/`, sem o `.svg`. Já vêm: `briefcase`, `calendar`, `file`, `github`, `instagram`, `linkedin`, `medium`, `whatsapp`, `x` e `youtube`.

Para usar outro ícone, salve o SVG em `icons/` (por exemplo, `icons/tiktok.svg`) e use `"icon": "tiktok"`. Boas fontes são o [Font Awesome Free](https://fontawesome.com/search?ic=free) e o [Simple Icons](https://simpleicons.org). Para o ícone assumir a cor certa, troque as cores fixas do SVG por `fill="currentColor"`.

---

## 🗂️ Estrutura do projeto

```text
site.config.json          seus dados (o único arquivo que você precisa editar)
site.config.example.json  exemplo completo para copiar
site.config.schema.json   regras do arquivo de configuração (autocompletar no VS Code)
assets/                   foto, favicon e fonte
icons/                    um SVG por ícone
src/template.html         estrutura da página, com marcadores no lugar dos dados
src/style.css             visual, temas claro e escuro
src/script.js             fundo animado (grade, cobrinha e efeito do mouse)
scripts/build.mjs         gera a pasta dist/ e valida a configuração
scripts/dev.mjs           servidor local com recarga automática
netlify.toml              configuração de publicação no Netlify
```

**Visual e animação:** as cores dos temas claro e escuro ficam no começo de `src/style.css`. O espaçamento da grade, o raio do efeito do mouse e a velocidade da cobrinha ficam no topo de `src/script.js`.

**Outra hospedagem:** rode `npm run build` e publique a pasta `dist/`. Preencha `siteUrl` no `site.config.json` para a prévia em redes sociais funcionar.

---

## 📜 Licença

O código deste projeto está sob a licença MIT. Veja o arquivo `LICENSE` para mais detalhes. Os ícones vêm do Font Awesome Free (licença CC BY 4.0).

A licença não cobre o conteúdo pessoal: a foto (`assets/profile.jpg`), o favicon, o nome, os textos e os links de Victor Brayner. Ao criar a sua página a partir deste projeto, substitua esse conteúdo pelo seu.

---

Feito com ❤️ por **Victor Brayner**. Fique à vontade para contribuir!
