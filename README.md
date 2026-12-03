# Explore Brasil

Site acadêmico sobre turismo no Brasil, construído com HTML, CSS e JavaScript. São cinco páginas com menu compartilhado, imagens locais e layout que se adapta à largura da tela.

**Repositório do projeto:** [GabrielRFreitas/Trabalho-site](https://github.com/GabrielRFreitas/Trabalho-site).

## Integrantes

- Gabriel Freitas
- Lucas Rufatto

## Páginas

| Página | Arquivo | Conteúdo |
| --- | --- | --- |
| Início | `index.html` | Apresentação do projeto e estilos de viagem |
| Destinos | `destinos.html` | Seis destinos com filtro por estilo e mapa interativo |
| Roteiros | `roteiros.html` | Sugestões de viagens de três e cinco dias |
| Dicas | `dicas.html` | Planejamento, checklist da mala, passeios e cuidado com os lugares |
| Contato | `contato.html` | Formulário demonstrativo com validação em JavaScript |

O site é estático. A página inicial é `index.html`, os estilos estão em `style.css`, os comportamentos em `script.js` (e `tema.js`), a biblioteca Leaflet em `lib/leaflet/` e as fotografias em `imagens/`. A visualização local pode ser feita abrindo a página inicial no navegador, sem instalação ou banco de dados. Só o fundo do mapa precisa de internet.

## Estrutura do projeto

```text
Trabalho-site/
├── index.html
├── destinos.html
├── roteiros.html
├── dicas.html
├── contato.html
├── style.css
├── script.js
├── tema.js
├── lib/
│   └── leaflet/
│       ├── leaflet.js
│       ├── leaflet.css
│       └── LICENSE
├── imagens/
│   ├── praia.jpg
│   ├── montanha.jpg
│   ├── natureza.jpg
│   └── destinos/
│       ├── florianopolis.jpg
│       ├── porto-de-galinhas.jpg
│       ├── gramado.jpg
│       ├── campos-do-jordao.jpg
│       ├── bonito.jpg
│       └── chapada-dos-veadeiros.jpg
├── documentacao/
│   └── mapa-do-site.png
├── README.md
└── .gitignore
```

## Mapa do site

![Mapa das cinco páginas e dos links internos](documentacao/mapa-do-site.png)

O menu de cada página permite acessar as outras quatro. O mapa também detalha os links dentro do conteúdo. Os links para `destinos.html#praias`, `#serra` e `#natureza` abrem a página de Destinos já com o filtro correspondente aplicado. O rodapé de todas as páginas possui um link externo para o portal Visit Brasil.

## Funcionalidades em JavaScript

O código do grupo está em dois arquivos externos, sem JavaScript dentro do HTML (nenhum `onclick`, `onsubmit` ou `<script>` com código):

- `script.js`, carregado no fim de cada página, com um bloco comentado para cada funcionalidade. Cada bloco só é executado na página que tem os elementos dele.
- `tema.js`, carregado no `<head>`, que só aplica o tema salvo antes de a página aparecer, para ela não piscar no tema errado.

Os eventos são registrados com `addEventListener`, e as variáveis são declaradas com `const` e `let`.

| Requisito da Entrega 2 | Onde está no site |
| --- | --- |
| Validação de formulário com feedback visual | Contato |
| Alteração dinâmica de conteúdo via DOM | Status do filtro, progresso do checklist, mensagem de sucesso, balões do mapa |
| Menu responsivo (hambúrguer) | Todas as páginas, no celular |
| Modo claro/escuro com `localStorage` | Todas as páginas |
| Filtro de itens em uma lista | Destinos |
| Componente interativo de dados | Checklist da mala com contador, em Dicas |
| Biblioteca JavaScript | Leaflet, no mapa da página Destinos |

### Menu hambúrguer

Em telas de até 700 pixels, os links do menu ficam recolhidos e um botão com três linhas aparece ao lado do nome do site. O clique no botão abre ou fecha o menu, e as linhas viram um "X" quando ele está aberto. O botão informa o estado com `aria-expanded`, e a tecla Esc fecha o menu.

### Filtro de destinos por estilo

A página de Destinos reúne os seis destinos em uma única lista, cada um com uma foto própria do lugar. Os botões **Todos**, **Praias**, **Serra** e **Natureza** escondem os cartões que não são do estilo escolhido, e uma frase abaixo dos botões informa quantos destinos estão sendo mostrados. Cada cartão indica seu estilo pelo atributo `data-estilo`.

Ao trocar o filtro, o script dispara o evento `filtro-alterado`, que o mapa escuta para mostrar só os marcadores do mesmo estilo.

### Modo claro/escuro

O botão com o ícone de lua (ou de sol) no cabeçalho troca o tema do site. A escolha fica salva no `localStorage` e vale para todas as páginas. Na primeira visita, o site segue a preferência do sistema operacional. As cores ficam em variáveis CSS (`--fundo`, `--texto`, `--link` etc.), e o tema escuro troca só os valores delas.

### Mapa dos destinos (biblioteca Leaflet)

Abaixo da lista de destinos, um mapa do Brasil mostra os seis lugares com marcadores coloridos por estilo. Passar o mouse sobre um marcador mostra o nome do destino, e o clique abre um balão com o link para o roteiro. O mapa acompanha o filtro: ao escolher "Serra", por exemplo, só os marcadores de serra ficam no mapa, e ele se reenquadra neles.

As coordenadas ficam no próprio HTML, nos atributos `data-lat` e `data-lng` de cada cartão. O script lê os cartões e cria um marcador para cada um, então para incluir um destino basta acrescentar um cartão.

### Checklist da mala

Na página de Dicas, os itens de "Na hora de fazer a mala" viraram uma lista de caixas de seleção. Uma barra mostra o progresso ("3 de 7 itens na mala"), e o painel recebe uma borda verde quando todos os itens estão marcados. Os itens marcados ficam salvos no `localStorage` do navegador e continuam marcados ao voltar à página. O botão "Desmarcar tudo" limpa a lista.

### Validação do formulário de contato

O JavaScript desativa a validação nativa do navegador e confere os campos por conta própria:

- nome com pelo menos 2 letras;
- e-mail em formato válido;
- destino escolhido na lista;
- mensagem com pelo menos 10 caracteres.

Cada erro aparece em vermelho logo abaixo do campo, que também recebe uma borda vermelha. A mensagem some assim que o campo é corrigido. Com todos os campos válidos, uma mensagem de sucesso aparece no topo do formulário sem recarregar a página, e os campos são limpos.

O formulário é demonstrativo: nenhuma mensagem é enviada ou armazenada, e o projeto não realiza vendas ou reservas.

### Tratamento de erros

- O formulário não é aceito com campos obrigatórios vazios ou inválidos.
- Se o `localStorage` estiver bloqueado (por exemplo, em navegação privada), o tema e o checklist continuam funcionando, só não ficam salvos.
- Se o valor salvo do checklist estiver corrompido, a lista recomeça vazia em vez de quebrar a página.
- Se a biblioteca do mapa não carregar, ou se o fundo do mapa falhar por falta de internet, a página mostra um aviso no lugar do mapa.

## Biblioteca JavaScript: Leaflet

**Qual problema ela resolve.** O site apresenta destinos espalhados pelo Brasil, mas só a lista não mostra onde cada um fica nem a distância entre eles. Um mapa interativo, com zoom, arraste e marcadores clicáveis, resolve isso. Escrever esse mapa do zero exigiria calcular projeção geográfica, carregar e posicionar centenas de imagens de mapa e tratar arraste e zoom no mouse e no toque. O Leaflet faz tudo isso, é leve (cerca de 40 KB compactado), tem licença livre (BSD-2) e funciona no computador e no celular.

**Como foi integrada.**

1. Os arquivos `leaflet.js` e `leaflet.css` (versão 1.9.4) foram copiados para `lib/leaflet/`, junto com a licença. Assim o site não depende de uma CDN externa para o código da biblioteca.
2. Só a página `destinos.html` carrega a biblioteca, antes do `script.js`.
3. O bloco "Mapa dos destinos" em `script.js` cria o mapa com `L.map`, usa como fundo o mapa gratuito da Esri (`L.tileLayer`) e cria um `L.circleMarker` para cada cartão de destino, com balão (`bindPopup`) e dica (`bindTooltip`).
4. O mapa escuta o evento `filtro-alterado`, disparado pelo filtro escrito pelo grupo, e usa `fitBounds` para enquadrar os destinos visíveis.

O filtro, o menu, o tema, o checklist e a validação são JavaScript puro, escritos pelo grupo. O Leaflet é usado só no mapa.

## Testes

O site foi testado no Chrome e no Firefox, no computador (1280 pixels de largura) e em larguras de celular e tablet (320, 390 e 768 pixels). Foram conferidos:

- ausência de rolagem horizontal em todas as páginas;
- abertura e fechamento do menu hambúrguer;
- troca e persistência do tema;
- filtro, mapa e links que abrem a página já filtrada;
- checklist e persistência dos itens;
- erros e mensagem de sucesso do formulário;
- ausência de erros no console.

## Layout e acessibilidade

O CSS utiliza Flexbox para organizar o cabeçalho, os cartões e o formulário. Em telas de até 700 pixels, os principais conteúdos ficam em uma coluna.

As páginas possuem identificação do idioma, textos alternativos nas imagens, link para pular ao conteúdo, destaque da página atual no menu e indicação visual de foco. Os campos do formulário possuem rótulos associados, e as mensagens de erro são ligadas aos campos com `aria-describedby`. Os botões do filtro e do tema indicam o estado com `aria-pressed`. As cores do tema escuro foram escolhidas com contraste suficiente para leitura.

Sem JavaScript, o site continua utilizável: o menu aparece aberto, todos os destinos ficam visíveis e o formulário usa a validação nativa do navegador. Só o mapa e o botão de tema não aparecem.

## Fotografias

As imagens da página Início são ilustrativas dos estilos de viagem:

- [Praia](https://images.unsplash.com/photo-1519046904884-53103b34b206)
- [Montanha](https://images.unsplash.com/photo-1464822759023-fed622ff2c3b)
- [Natureza](https://images.unsplash.com/photo-1441974231531-c6227db76b6e)

As fotos dos destinos vêm do Wikimedia Commons e foram reduzidas para 1000 pixels de largura:

| Destino | Autor | Licença | Original |
| --- | --- | --- | --- |
| Florianópolis | Rodrigo Alexandre Geyer Kaspary | CC BY-SA 3.0 | [Praia Brava Florianópolis](https://commons.wikimedia.org/wiki/File:Praia_Brava_Florian%C3%B3polis.jpg) |
| Porto de Galinhas | MTur Destinos (Bruno Lima) | Domínio público | [Piscinas naturais de Porto de Galinhas](https://commons.wikimedia.org/wiki/File:BRUNO_LIMA_PISCINAS_NATURAIS_DE_PORTO_DE_GALINHAS_IPOJUCA_PE_(27037766848).jpg) |
| Gramado | Yeuxpapilon | CC BY-SA 4.0 | [Lago Negro Gramado](https://commons.wikimedia.org/wiki/File:Lago_Negro_Gramado.jpg) |
| Campos do Jordão | Governo do Estado de São Paulo | CC BY 2.0 | [Vista aérea da Vila Capivari](https://commons.wikimedia.org/wiki/File:Vista_%C3%A1rea_da_Vila_Capivari,_Campos_do_Jord%C3%A3o_(cropped).jpg) |
| Bonito | HelenCampos | CC BY-SA 4.0 | [Bonito - Mato Grosso do Sul](https://commons.wikimedia.org/wiki/File:Bonito_-_Mato_Grosso_do_Sul.jpg) |
| Chapada dos Veadeiros | Marcelo Camargo/Agência Brasil | CC BY 3.0 BR | [Chapada dos Veadeiros 18](https://commons.wikimedia.org/wiki/File:Chapada_dos_Veadeiros_18.jpg) |
