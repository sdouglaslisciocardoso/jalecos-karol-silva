# Jalecos Karol Silva · Moda Branca (demonstração)

Loja virtual demonstrativa para apresentar à proprietária da [@jalecos.karolsilva](https://www.instagram.com/jalecos.karolsilva/).

> **Modo demonstração:** preços, prazos, tecidos e medidas são ilustrativos e estão marcados como tal no site. Nenhum pagamento é processado e nenhum dado é enviado a servidores.

## Como abrir

Não há dependências nem build. Basta servir a pasta:

```bash
python -m http.server 5173
# ou: npx serve .
```

Depois acesse http://localhost:5173.

## O que está pronto

- **Página inicial:** hero com arco, coleções, destaques, teste de bordado ao vivo, golas, bordados, diferenciais, Instagram e perguntas frequentes.
- **Loja:** filtro por categoria, busca e ordenação. Na **página de produto**: cores, tamanhos, quantidade, tabela de medidas, disponibilidade e prazo.
- **Configurador de personalização (`#/personalizar/<produto>`):**
  - modelo, cor e tamanho;
  - gola (as opções cadastradas no painel aparecem aqui);
  - bordado: nome, segunda linha, fonte, cor da linha, posição (peito esquerdo/direito, manga, costas), modelos (estetoscópio, dente…), envio de logotipo e observações;
  - prévia ilustrada com vista de frente e de costas e uma **lupa no detalhe do bordado**;
  - revisão completa com o preço da personalização e o aceite antes de adicionar à sacola.
- **Sacola:** quantidade, remover, **editar personalização** de cada item, frete por CEP, cupom (`BEMVINDA10`, `KAROL20`) e barra de frete grátis.
- **Checkout:** validação de CPF, e-mail e telefone, endereço preenchido pelo ViaCEP, envio, PIX ou cartão (área reservada ao gateway), aceite de termos e opt-in de marketing.
- **Pedido:** QR Code PIX ilustrativo e a simulação da confirmação pelo servidor.
- **LGPD:** banner de cookies com escolha granular, políticas (modelos para revisão jurídica) e formulário do titular.
- **Painel (`#/admin`):** cadastro de golas (com imagem, valor e desenho na prévia) e status dos pedidos. Nesta demo, ele salva tudo no navegador.

## Fotos reais

A demo usa **croquis técnicos ilustrativos** (desenho plano em SVG), e não fotos geradas por IA. Para usar as fotos oficiais:

1. Coloque os arquivos em `assets/fotos/`.
2. Liste-os em `KS.photos`, no arquivo `js/data.js`, por exemplo:
   `KS.photos = { hero: 'hero.jpg', aurora: ['aurora-1.jpg', 'aurora-2.jpg'] }`.

## Estrutura

```
index.html        cabeçalho, rodapé, sacola, cookies
css/styles.css    identidade visual (branco quente, nude/rosé, grafite, dourado)
js/data.js        catálogo, golas, opções de bordado, cupons (DEMONSTRATIVO)
js/flat.js        gerador do croqui do jaleco em SVG
js/store.js       sacola, frete, cupons, pedidos (localStorage)
js/app.js         rotas e telas
ARQUITETURA.md    como levar para produção com pagamento e segurança reais
```
