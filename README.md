# Universo Folklórico

Site literário de página única, em React, TypeScript e Motion.

## Ver o site
Abra `dist/index.html` no navegador (dê dois cliques). Não precisa instalar nada.

## Publicar na internet
Envie o conteúdo da pasta `dist/` para qualquer hospedagem de site estático
(Netlify, Vercel, GitHub Pages ou o seu próprio servidor).

## Editar e gerar de novo
Requer Node.js 20.19 ou mais recente.

    npm install
    npm run dev      # pré-visualização enquanto edita
    npm run build    # gera a pasta dist/

## Onde colocar o seu conteúdo
| O quê | Arquivo |
| --- | --- |
| Livros (título, gênero, sinopse, ficha, link de compra, capa, lombada) | `src/data/books.ts` |
| Ordem de leitura (linha do tempo em Universo) | `src/data/reading.ts` |
| Biografia, nome e foto do autor | `src/data/author.ts` |
| Personagens, criaturas, lugares, mitologias e histórias | `src/data/universe.ts` |
| E-mail, Instagram e formulário do livro físico | `src/data/site.ts` |
| Imagens (capas, retrato) | pasta `public/` |

### Exemplo de livro
Troque um dos volumes reservados em `src/data/books.ts` acrescentando campos ao objeto:

    books[0] = {
      ...books[0],
      title: "O título do livro",
      genre: "Fantasia",
      synopsis: "…",
      story: "…",
      edition: { editora: "…", ano: "…", paginas: "…" },
      buyUrl: "https://…",
      coverImage: "livros/capa.webp",   // arquivo em public/livros/, proporção 2:3
    };

Para um livro novo, acrescente uma linha em `looks` (cor, material, ornamento,
altura, espessura). A estante cria prateleiras sozinha.

## Fonte ITC Benguiat
É uma fonte comercial e **não está incluída**. Enquanto isso o site usa a Elsie.
Com uma licença para uso na web, copie o arquivo (`.woff2`, `.woff`, `.otf` ou
`.ttf`) para `src/assets/fonts/` e rode `npm run build`. Se houver peso negrito,
inclua "bold" no nome do arquivo. A Lora (licença OFL) já vem incluída.

## Contato
Preencha `email`, `instagram` e `formularioLivroFisico` em `src/data/site.ts`.
Botão com campo vazio aparece como "Em breve".

## Cenário
A livraria é uma cena 3D original, renderizada para este projeto
(`scripts/render_library.py`, com o Blender para Python). As texturas e o mapa são
gerados por `scripts/textures.py`.
