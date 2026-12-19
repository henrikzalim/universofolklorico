# Guia de indexação no Google: Universo Folklórico

Domínio oficial: https://universofolklorico.com.br
Hospedagem: GitHub Pages (repositório `henrikzalim/universofolklorico`)

Este guia separa o que já foi feito automaticamente no código, o que depende de você, o que depende da propagação do DNS e o que depende do Google.

---

## 1. Concluído automaticamente (no código)

**Arquivos criados**
- `public/robots.txt`: permite o rastreamento do site e informa o sitemap.
- `public/sitemap.xml`: lista a página inicial no domínio oficial, com HTTPS.
- `public/CNAME`: informa ao GitHub Pages o domínio `universofolklorico.com.br`.
- `public/site.webmanifest`: nome, cores e ícones para instalação em celulares.
- `public/og-image.jpg`: imagem de compartilhamento (1200 × 630), feita com a identidade visual do site.
- `public/favicon.ico`, `favicon-16.png`, `favicon-32.png`, `apple-touch-icon.png`, `icon-192.png`, `icon-512.png`: ícones do navegador e dos celulares, com o mesmo vermelho e dourado do site.

**Alterações em `index.html`**
- Título: "Universo Folklórico | Cultura, Folclore e Tradições".
- Descrição, `robots` (index, follow), `lang="pt-BR"` (já existia).
- `canonical` apontando para `https://universofolklorico.com.br/`, para que a versão do GitHub (`henrikzalim.github.io/universofolklorico`) não concorra com o domínio oficial.
- Open Graph (título, descrição, imagem, URL, tipo, idioma `pt_BR`) e Twitter Card.
- Ícones e manifesto.
- Dados estruturados JSON-LD: `WebSite`, `WebPage`, `Person` (Henrik Zalim, com os perfis do Instagram) e `Book` (Projeto Folk-Lore, com o ISBN informado).
- Texto de apoio (`<noscript>`) com o nome do site e os links das seções, para quem não executa JavaScript.
- Um comentário com o espaço para a meta tag de verificação do Search Console (sem código inventado).

**Ajuste no envio (`.github/workflows/deploy.yml`)**
- O arquivo `dist/page.html`, usado só para o claude.ai, deixou de ser publicado. Ele duplicaria o conteúdo do site.

**Limites que o código não resolve**
- O site é de página única. As seções (Início, Meus Livros, Sobre o Autor, Universo e Histórias, Contato) ficam em endereços do tipo `#livros`. O Google trata isso como uma só página, a inicial. Para indexar cada seção separadamente, seria preciso criar uma página HTML própria para cada uma. Se quiser, isso pode ser feito depois.
- A estante secreta do Clube não aparece no site público, e isso é intencional.

---

## 2. Precisa de configuração manual

### 2.1 DNS no Registro.br
Antes de tudo, confira os registros atuais. **Não apague registros MX, TXT ou outros que sirvam para e-mail.**

Para o domínio raiz (`universofolklorico.com.br`), crie registros **A** apontando para os IPs do GitHub Pages:
- `185.199.108.153`
- `185.199.109.153`
- `185.199.110.153`
- `185.199.111.153`

Para `www`, crie um registro **CNAME** apontando para `henrikzalim.github.io`.

Confirme esses valores na documentação atual do GitHub Pages ("Managing a custom domain for your GitHub Pages site") antes de salvar.

### 2.2 Domínio personalizado no GitHub
1. Abra o repositório `henrikzalim/universofolklorico` → **Settings → Pages**.
2. Em **Custom domain**, escreva `universofolklorico.com.br` e salve. Como o arquivo `CNAME` já está no projeto, o campo deve preencher sozinho.
3. Quando o DNS estiver propagado, marque **Enforce HTTPS**.
4. Em **Source**, mantenha **GitHub Actions**.

### 2.3 Google Search Console
1. Acesse https://search.google.com/search-console e escolha **Adicionar propriedade**.
2. Escolha o tipo **Domínio** (cobre `www` e `https`) e digite `universofolklorico.com.br`.
3. O Search Console mostrará um registro **TXT** de verificação. Copie o valor.
4. No Registro.br, adicione esse TXT no domínio, sem apagar os registros existentes.
5. Volte ao Search Console e clique em **Verificar**.

Se preferir a verificação por meta tag, use o comentário `google-site-verification` no `index.html`: troque `COLE_O_CODIGO_AQUI` pelo valor fornecido e publique de novo. Não use valores de exemplo.

### 2.4 Enviar o sitemap
No Search Console, abra **Sitemaps** e envie `sitemap.xml`. O endereço é `https://universofolklorico.com.br/sitemap.xml`.

### 2.5 Pedir indexação da página inicial
Na barra superior do Search Console, cole `https://universofolklorico.com.br/` e clique em **Solicitar indexação**.

---

## 3. Depende de propagação DNS
- Após alterar os registros no Registro.br, a propagação pode levar de alguns minutos a 48 horas.
- Enquanto isso, `universofolklorico.com.br` pode não abrir, ou abrir uma página de erro do GitHub. Isso é normal e passa sozinho.
- Teste com `https://universofolklorico.com.br` e `https://www.universofolklorico.com.br` depois da propagação. O `www` deve redirecionar para o domínio principal (o GitHub faz isso automaticamente quando o domínio personalizado está configurado).

---

## 4. Depende da análise e indexação do Google
- Indexar leva de alguns dias a algumas semanas. Não há prazo garantido.
- Aparecer para a busca "Universo Folklórico" depende também da concorrência e de outros sites citarem o site.
- Acompanhe em **Indexação → Páginas** e em **Desempenho**.
- Erros de rastreamento aparecem em **Indexação → Páginas** e em **Configurações → Estatísticas de rastreamento**.

---

## 5. Como acompanhar
- **Desempenho:** cliques, impressões e palavras pesquisadas.
- **Indexação → Páginas:** quais URLs estão indexadas e por quê outras não estão.
- **Sitemaps:** se o arquivo foi lido e quantas URLs foram descobertas.
- **Testes de resultados ricos:** https://search.google.com/test/rich-results para validar os dados estruturados.

## 6. Testes que podem ser feitos agora
- Compartilhar o link no WhatsApp, no Instagram ou no X, para ver a imagem e o título de compartilhamento.
- Testar o arquivo `sitemap.xml` e o `robots.txt` no navegador depois do domínio estar no ar.
