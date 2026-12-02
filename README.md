# Aurora Loja — demonstração do agente

Loja Angular sintética para demonstrar três cenários do AURORA Projetos:
comparar regras de troca, descobrir regras de fechamento de contas e implementar
um cupom a partir do TechDocs consultado pelo MCP. Não há pagamentos ou dados
reais. O fechamento de contas usa um serviço Python local opcional; os demais
simuladores continuam funcionando sem ele.

## Abrir e executar

Requisitos: Node.js 20.19+ ou 22.12+ (inclusive 24), npm e VS Code com Copilot.
Para consulta ao TechDocs: Python, runtime AURORA confiável, Docker e o
Backstage/MCP locais em execução. Use versões compatíveis com Angular 20.

Na raiz do projeto `aurora-loja-demo`, execute:

```powershell
npm install
npm start
```

Abra o endereço local exibido pelo Angular. Abra também
`aurora-loja-demo.code-workspace` no VS Code e escolha **AURORA Projetos** no
Copilot Chat. O workspace inclui este projeto e o runtime `..\aurora`. Se usar
outro local, configure a raiz confiável `AURORA_HOME`. A cópia do perfil está em
`.github\agents`; as permissões e aprovações efetivas continuam sendo as do
ambiente do Copilot.

```powershell
npm run build
npm test -- --watch=false --browsers=ChromeHeadless
```

O segundo comando requer Google Chrome ou Chromium disponível para o Karma.
Se necessário, defina `CHROME_BIN` com o caminho do navegador instalado.

### Cenário 02 — fechamento de contas

Para usar o painel **Fechamento de contas**, abra outro terminal na raiz do
projeto irmão `aurora-agent-lab` e execute:

```powershell
python -B -m aurora_lab.legacy_api
```

O serviço atende somente em `127.0.0.1:8765`, executa o cálculo Python original
e não registra contas. Abra a loja em `localhost` ou `127.0.0.1` por HTTP.
Se o serviço não estiver disponível, o painel informa o erro.

## Cenário 03 — da documentação para o código

O cartão **Cupom de desconto** é intencionalmente apenas uma casca visual:
campo e botão estão desabilitados, sem lógica de cupom. Isso não representa
uma medição objetiva de percentual de implementação. A especificação completa
do exercício está publicada no TechDocs local, entidade
`component:default/legacy-accounts`, página `loja-cupom-desconto`, alias
`regras-cupom` em `.aurora.json`. O componente é compartilhado apenas por
limitação do laboratório; os cupons não são regras de fechamento de contas.

Para a apresentação, use um novo chat e envie:

```text
No projeto aurora-loja-demo, consulte o alias regras-cupom via conector
TechDocs com --refresh. Confirme que a aquisição foi backstage-techdocs-mcp,
leia todas as regras CUP-01 a CUP-07 sem truncamento e cite origem, revisão,
seções e linhas. Depois consulte o grafo local por cupom. Analise o código e
os testes, explique o que já existe, apresente uma proposta de implementação
e testes, e identifique lacunas. Não altere arquivos nesta etapa.
```

Depois de revisar a proposta, peça explicitamente ao agente para implementar
e testar. Uma falha de aquisição obrigatória bloqueia o exercício: não use
uma cópia antiga como se fosse o TechDocs atualizado. O conector guarda um
snapshot local; use-o apenas se a política de dados da organização permitir.

## Exercício adicional — descobrir e documentar o cálculo de pedidos

O código funcional está em `src\app\legacy-order.ts`; a interface usa esse
cálculo em `src\app\app.ts` e `src\app\app.html`. Os testes de caracterização
estão em `src\app\legacy-order.spec.ts` e `src\app\app.spec.ts`.

Para facilitar a apresentação: com 1 unidade e cliente comum, o total é
R$ 144,90. Com 2 unidades e VIP, o total é R$ 233,82. Valores são sintéticos.
Os testes também cobrem limites, frete após desconto e arredondamento.

Em outro chat, envie:

```text
No projeto aurora-loja-demo, analise o cálculo legado de pedidos em
src\app\legacy-order.ts, a interface que o utiliza e os testes existentes.
Execute os testes locais. Documente entradas, validações, regras, ordem dos
cálculos, arredondamento e fronteiras; cite arquivo e linha. Diferencie o que
foi confirmado nos testes do que foi inferido do código e do que precisa de
validação pelo negócio. Inclua matriz preservar/revisar/decidir e critérios
de paridade. Entregue em Markdown no chat sem alterar código ou testes.
```

Para persistir o resultado, peça que o salve em
`docs\legado\calculo-pedido.md`, marcado como pendente de validação pelo
negócio. Para publicar, faça um pedido separado e explícito no Backstage local,
componente `legacy-accounts`, página `loja-calculo-legado`; não sobrescreva
uma página existente. A documentação do legado ainda não foi gerada ou
publicada: essa é a etapa a ser demonstrada pelo agente.

## Limites

O MCP é uma interface de consulta; a fonte publicada é o TechDocs do
Backstage local. A página de cupom não é um componente independente do Catalog.
O projeto não cria ou modifica outros componentes e não publica em ambientes
corporativos. Os cálculos são didáticos, sem garantia de adequação a produção.
