# Record Conecta — painel interno

Painel interno da **Record Assessoria Contábil** para os colaboradores: login individual, dados compartilhados ao vivo e acesso por setor. Não tem relação com a calculadora da reforma tributária. Documentação completa em `README.md` e `DOCUMENTACAO.md` — leia antes de mudar algo.

## Como trabalhar aqui
- Idioma da interface e das respostas: **português do Brasil**. Dona do projeto: Daniela (Dani); sócio: Marcus.
- **Repositório público**: nunca versionar e-mails de acesso, senhas, chave `service_role` ou dados de clientes/colaboradores.

## Estrutura
- Site estático, **um único arquivo**: `index.html` (HTML + CSS + JS). Supabase via CDN (`@supabase/supabase-js@2`), com a URL e a chave anon no próprio arquivo — a segurança vem do RLS.
- PWA: `manifest.webmanifest`, `sw.js` e ícones. `site-antigo.html` é a página anterior, preservada. `celular*.html` e `teste.html` são versões de teste.
- Publicação: GitHub Pages ou qualquer host estático. Sem build.
- Backend: projeto Supabase `record-conecta-dashboard` (sa-east-1), separado do projeto do Record Dashboard — não misturar os dois.

## Regras de acesso (RLS — manter)
- Painel geral (calendário, reuniões, treinamentos, resultados, plano estratégico): todos os autenticados veem; qualquer um adiciona; editar/excluir só o autor ou a gerência.
- Dados sensíveis (performance, exigências, feedbacks): o colaborador vê só os dele/do setor; só a gerência cria/edita.
- Plano estratégico: todos veem, só a gerência edita. Gerência: acesso total.
- Responsáveis no plano estratégico: Dani / Marcus V. / Ambos.

## Próximo passo planejado
- Levar para dentro do Record Conecta a gestão dos estudos do planejamento tributário 2027 (hoje em planilhas).

## Identidade visual Record
- Navy `#142840` e dourado `#C9A84C` (algumas peças do Conecta usam `#C9AF74`); títulos Cormorant Garamond, corpo Montserrat.
- Logo sempre a partir dos PNGs oficiais — nunca recriar em SVG/código. O nome "RECORD ASSESSORIA CONTÁBIL" tem de aparecer inteiro.
- Não usar a marca "Negociês" em nada da Record.
