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
- **⚙️ Leve e Rápido:** Construído sem frameworks ou dependências, apenas HTML, CSS e JavaScript puros.

### 🛠️ Construído Com

- ![HTML5](https://img.shields.io/badge/html5-%23E34F26.svg?style=for-the-badge&logo=html5&logoColor=white)
- ![CSS3](https://img.shields.io/badge/css3-%231572B6.svg?style=for-the-badge&logo=css3&logoColor=white)
- ![JavaScript](https://img.shields.io/badge/javascript-%23323330.svg?style=for-the-badge&logo=javascript&logoColor=%23F7DF1E)

---

## 🚀 Como Usar

É muito simples configurar sua própria página de links com o Linktwig.

**1. Clone o repositório:**

```bash
git clone https://github.com/victorbrayner/linktwig.git
```

**2. Navegue até o diretório do projeto:**

```bash
cd linktwig
```

**3. Personalize o conteúdo:**

Abra o arquivo `index.html` e edite as seguintes seções:

- **Informações do Perfil:**
  - Altere a `src` da tag `<img>` com a classe `profile-image` para a sua foto.
  - Modifique o texto dentro de `h1.profile-name` para o seu nome.
  - Atualize o `p.profile-bio` com sua biografia ou título.
- **Cards (links e redes sociais):**
  - Edite os elementos `a.tile` dentro da `nav.bento`.
  - Mude o `href`, o `.tile-title`, o `.tile-sub` e o `aria-label` (descrição acessível).
  - O tamanho do card vem da classe: sem classe extra é 1x1, `t-2x1` ocupa duas colunas e `t-2x2` ocupa duas colunas e duas linhas.
  - A cor do ícone vem da variável `--brand` no `style` do card. A ordem da animação de entrada vem de `--i`.
  - Você pode trocar o ícone substituindo o SVG dentro de `.tile-icon` (os ícones atuais vêm do Font Awesome Free, licença CC BY 4.0).
  - Mantenha `target="_blank"` e `rel="noopener noreferrer"` nos links que abrem em nova aba.
- **Fundo:** as cores ficam nas variáveis `--dot-rgb`, `--dot-alpha` e `--accent-rgb` do `style.css`. O espaçamento da grade, o raio do efeito do cursor e a velocidade da cobrinha ficam no topo do `script.js`.

**4. Abra no navegador:**

Basta abrir o arquivo `index.html` diretamente no seu navegador para ver sua página de links em ação!

---

### 📜 Licença

O código deste projeto está sob a licença MIT. Veja o arquivo `LICENSE` para mais detalhes.

A licença não cobre o conteúdo pessoal: a foto (`assets/profile.jpg`), o nome, os textos e os links de Victor Brayner. Ao criar a sua página a partir deste projeto, substitua esse conteúdo pelo seu.

---

Feito com ❤️ por **Victor Brayner**. Fique à vontade para contribuir!
