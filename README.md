# Linktwig 🌿

Uma página de links de perfil ("link-in-bio") moderna, elegante e interativa, construída com HTML, CSS e JavaScript puros. Projetada para ser visualmente impressionante e altamente acessível.

---

## 🚀 Sobre o Projeto

**Linktwig** é um template de página de links de perfil, perfeito para agrupar todos os seus links importantes em um só lugar. Os links ficam em cards no estilo _bento grid_, sobre um fundo interativo: uma grade de pontos que acende perto do cursor e uma cobrinha que anda sozinha pela grade.

O foco principal foi criar uma interface que não seja apenas bonita, mas também inclusiva e acessível para todos os usuários.

### ✨ Principais Funcionalidades

- **🍱 Cards em Bento Grid:** Cards de tamanhos variados (1x1, 2x1 e 2x2), com ícone na cor de cada marca, brilho que segue o cursor dentro do card e layout em duas colunas no desktop (perfil fixo à esquerda).
- **🐍 Cobrinha no Fundo:** Uma cobrinha percorre a grade de pontos caçando comida e cresce a cada mordida. Clique no fundo para colocar comida onde quiser.
- **🖱️ Grade Reativa ao Cursor:** Os pontos do fundo acendem e crescem ao redor do mouse, com um halo suave.
- **🌗 Tema Claro e Escuro:** Segue a preferência do sistema (`prefers-color-scheme`).
- **💨 Animações Suaves:** Os cards entram em sequência e reagem a hover, focus e active.
- **♿ Acessibilidade em Primeiro Lugar:**
  - **Suporte a `prefers-reduced-motion`:** A cobrinha e as animações são desativadas se o usuário preferir.
  - **Navegação por Teclado:** Totalmente navegável usando as teclas Tab e Enter/Espaço.
  - **Leitores de Tela:** Cada card tem um `aria-label` descritivo, e os ícones e o fundo animado ficam ocultos para tecnologias assistivas (`aria-hidden`).
  - **Link "Pular para o Conteúdo":** Facilita a navegação para usuários de teclado.
- **📱 Totalmente Responsivo:** O layout se adapta perfeitamente a dispositivos móveis, tablets e desktops.
- **⚙️ Leve e Rápido:** Construído sem frameworks, apenas HTML, CSS e JavaScript puros. O gerador da página também não tem dependências.

### 🛠️ Construído Com

- ![HTML5](https://img.shields.io/badge/html5-%23E34F26.svg?style=for-the-badge&logo=html5&logoColor=white)
- ![CSS3](https://img.shields.io/badge/css3-%231572B6.svg?style=for-the-badge&logo=css3&logoColor=white)
- ![JavaScript](https://img.shields.io/badge/javascript-%23323330.svg?style=for-the-badge&logo=javascript&logoColor=%23F7DF1E)

---

## 🚀 Como Usar

Todos os dados da página ficam em um único arquivo, `site.config.json`. Um script gera a página final na pasta `dist/`. Precisa de Node 20 ou mais recente.

```bash
git clone https://github.com/victorbrayner/linktwig.git
cd linktwig
npm install
npm run dev   # abre em http://localhost:5173 e recarrega a cada mudança
```

**Para usar com os seus dados:** copie `site.config.example.json` para `site.config.json`, edite e troque a foto em `assets/`. No VS Code, o arquivo tem autocompletar e mostra erros enquanto você digita.

**O que dá para configurar:**

- `profile`: nome, bio e foto.
- `seo`: título da aba, descrição e imagem de prévia em redes sociais.
- `theme.accent`: a cor de destaque. O card de destaque, a cobrinha e o efeito do mouse derivam dela.
- `links`: os cards, na ordem em que aparecem. Cada um tem `title`, `url` e `icon`, e opcionalmente:
  - `subtitle`: texto menor abaixo do título;
  - `size`: `1x1` (padrão), `2x1` ou `2x2` (no celular, o `2x2` vira `2x1`);
  - `brand`: cor do ícone em hexadecimal, `accent`, `mono` ou `instagram`;
  - `cta`: texto de um botão no canto do card (sem ele, aparece uma seta);
  - `featured`: card de destaque, preenchido com a cor de destaque;
  - `ariaLabel`: descrição para leitores de tela, se o título não bastar.
- `strings`: textos fixos da interface, para páginas em outro idioma.

**Ícones:** cada nome em `icon` corresponde a um arquivo de `icons/`. Para usar um ícone novo, salve o SVG lá (com `fill="currentColor"`) e use o nome do arquivo sem o `.svg`. Os ícones atuais vêm do Font Awesome Free (licença CC BY 4.0).

**Comandos:**

| Comando          | O que faz                                             |
| ---------------- | ----------------------------------------------------- |
| `npm run dev`    | Servidor local com recarga automática                 |
| `npm run build`  | Gera a pasta `dist/`                                  |
| `npm run check`  | Só valida o `site.config.json`, com mensagens de erro |
| `npm run lint`   | ESLint                                                |
| `npm run format` | Prettier                                              |

**Publicação:** o `netlify.toml` já configura o Netlify para rodar `npm run build` e publicar `dist/`. A imagem de prévia usa a URL do site informada pelo Netlify. Em outra hospedagem, preencha `siteUrl` na configuração.

**Visual e animação:** as cores dos temas claro e escuro ficam em `src/style.css`. O espaçamento da grade, o raio do efeito do cursor e a velocidade da cobrinha ficam no topo de `src/script.js`.

---

### 📜 Licença

O código deste projeto está sob a licença MIT. Veja o arquivo `LICENSE` para mais detalhes.

A licença não cobre o conteúdo pessoal: a foto (`assets/profile.jpg`), o nome, os textos e os links de Victor Brayner. Ao criar a sua página a partir deste projeto, substitua esse conteúdo pelo seu.

---

Feito com ❤️ por **Victor Brayner**. Fique à vontade para contribuir!
