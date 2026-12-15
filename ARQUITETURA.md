# Arquitetura de produção: Jalecos Karol Silva

Este documento descreve como a demonstração vira uma loja real e segura. A demonstração atual (`index.html` + `js/`) é só a **camada visual**. Ela não processa pagamentos, não tem banco de dados e guarda tudo no `localStorage` do navegador.

## 1. Stack proposta

| Camada | Escolha | Motivo |
|---|---|---|
| Frontend | Next.js (React) com SSR/ISR, reaproveitando o design e o gerador de croquis desta demo | SEO, desempenho e rotas reais |
| Backend | API do Next.js (rotas `/api/*`) ou Node/NestJS separado | Regras de preço e pedido no servidor |
| Banco | PostgreSQL gerenciado (Supabase, Neon ou RDS) com Prisma | Consultas parametrizadas contra SQL injection, migrations e backups automáticos |
| Arquivos | Bucket privado (S3/R2/Supabase Storage) com URLs assinadas | Logotipos enviados pelos clientes |
| Pagamento | Mercado Pago, Pagar.me ou Stripe (PIX + cartão) | Tokenização, antifraude e conformidade PCI do gateway |
| Frete | Melhor Envio ou API dos Correios | Cotação real por CEP e peso |
| E-mail/WhatsApp | Resend/SES + API oficial do WhatsApp | Confirmações e rastreio |
| Hospedagem | Vercel/Render + Cloudflare (WAF, rate limit, HTTPS) | HTTPS obrigatório e proteção na borda |

## 2. Fluxo de pagamento seguro

1. O cliente finaliza a compra e o frontend envia **apenas** os IDs dos produtos, as escolhas de personalização, o CEP e o cupom (`POST /api/orders`, com token CSRF).
2. O **servidor recalcula tudo**: preço base, adicionais de gola e bordado, frete e desconto. Nenhum valor vindo do navegador é aceito como preço.
3. O servidor cria a cobrança no gateway com a **chave secreta**, que só existe em variável de ambiente no servidor.
   - **PIX:** o gateway devolve o QR Code e o copia-e-cola.
   - **Cartão:** os campos do cartão são do **SDK/iframe do gateway** (tokenização). A loja recebe só um token e nunca vê nem armazena o número, o CVV ou a validade.
4. O pedido nasce com o status `aguardando_pagamento`.
5. O gateway chama o **webhook** `POST /api/webhooks/pagamento`:
   - valida a **assinatura** (HMAC com o segredo do webhook) e o timestamp, recusando repetições;
   - **consulta a transação na API do gateway** pelo ID recebido antes de confiar no payload;
   - confere que valor e moeda batem com o pedido;
   - é **idempotente**, ou seja, o mesmo evento processado duas vezes não muda nada.
6. Só então o pedido passa para `pago` e entra em produção. **A tela de "obrigado" nunca confirma pagamento sozinha.**

Enquanto não houver credenciais oficiais, use as chaves de **sandbox** do gateway (nenhum dinheiro é movimentado).

## 3. Checklist de segurança

- **HTTPS** obrigatório + HSTS; cookies `Secure`, `HttpOnly`, `SameSite=Lax`.
- **Cabeçalhos:** CSP restritiva (a demo já traz uma base), `X-Content-Type-Options`, `Referrer-Policy`, `frame-ancestors 'none'`.
- **SQL injection:** só ORM e consultas parametrizadas, nunca SQL concatenado.
- **XSS:** escape de toda saída (React já faz isso; a demo usa `esc()`), CSP e nada de `dangerouslySetInnerHTML` com dados do usuário.
- **CSRF:** token nas rotas que alteram estado e cookies `SameSite`.
- **Validação dupla:** a mesma regra no frontend e no backend (ex.: Zod), com limites de tamanho em textos de bordado, observações e endereço.
- **Rate limiting:** login, cadastro, cupons, cotação de frete, checkout e formulário LGPD (por IP e por conta).
- **Força bruta:** bloqueio progressivo e CAPTCHA após falhas de login.
- **Senhas:** Argon2id (ou bcrypt com custo ≥ 12). Recuperação por link de uso único com expiração.
- **Admin:** contas separadas, **2FA obrigatório**, papéis (dono, produção, atendimento) e sessão curta.
- **Logs de auditoria:** login, alteração de preço, produto, gola, status de pedido e reembolso (quem, quando, o quê), sem gravar dados sensíveis.
- **Uploads:** só PNG/JPG/WEBP (checando os *magic bytes*, não só a extensão), limite de 2 MB, reprocessamento da imagem no servidor (remove metadados e conteúdo malicioso), bucket privado, nomes aleatórios e **SVG proibido**.
- **Segredos:** em variáveis de ambiente / cofre do provedor, nunca no repositório nem no frontend. Arquivo `.env` fora do git.
- **Backups:** diários e automáticos do banco, com retenção de 30 dias e **teste de restauração** periódico.
- **Dependências:** `npm audit` e Dependabot ativos.

## 4. LGPD e Código de Defesa do Consumidor

- Políticas na rota `#/politicas/*` (privacidade, cookies, termos, trocas, entrega, personalizados). São **modelos** e precisam de revisão jurídica e dos dados oficiais (razão social, CNPJ, endereço, DPO).
- **Banner de cookies** com opção "somente essenciais" e preferências reabríveis no rodapé.
- **Consentimento separado** para marketing (desmarcado por padrão) e **aceite dos termos** no checkout.
- Canal do titular em `#/privacidade`. Em produção, ele gera um protocolo e notifica o encarregado.
- **Minimização:** guardar só o necessário. O CPF fica apenas para a nota fiscal, com acesso restrito.
- **CDC:** arrependimento em 7 dias (art. 49), prazos de vício (art. 26) e informação clara sobre produtos personalizados **antes** da compra. A regra de arrependimento para peças feitas sob medida deve ser definida com orientação jurídica.

## 5. Modelo de dados (resumo)

`products`, `product_variants` (cor, tamanho, estoque), `collar_options` (nome, descrição, imagem, preço, ativo), `embroidery_options` (fontes, linhas, posições, modelos e preços), `customers`, `addresses`, `orders`, `order_items` (com o **snapshot** da personalização e do preço), `payments` (ID do gateway e status, **sem dados de cartão**), `coupons`, `audit_logs`, `privacy_requests`.

## 6. Pendências com a proprietária

- Fotos oficiais de cada produto (frente, costas e detalhe do bordado) e do banner principal.
- Preços, tamanhos e tabela de medidas, tecidos, cores, prazos de produção e estoque.
- Opções reais de gola, fontes, cores de linha, posições e modelos de bordado, com os adicionais de cada um.
- Regras de frete (origem, frete grátis), cupons e parcelamento.
- Dados da empresa, contatos (WhatsApp, e-mail) e texto institucional.
- Depoimentos **reais**, com autorização das clientes.
- Escolha do gateway de pagamento e criação da conta (sandbox → produção).
