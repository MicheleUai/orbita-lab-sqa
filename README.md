# Órbita Lab · SQA Portfolio

Demonstração acadêmica independente de uma lista de espera, construída para evidenciar engenharia de qualidade: isolamento, contrato de API, regressão, segurança e rastreabilidade de defeitos. Marca e dados fictícios; nenhuma inscrição real.

## Para recrutadores

- Arquitetura simples: HTML semântico, CSS responsivo e módulos JavaScript, sem framework ou dependências de produção.
- Mock API assíncrona em memória com validação própria, duplicidade, falha de rede simulada e rate limiting determinístico.
- Testes de contrato e regressão com node:test; lint estrito, formatação e auditoria compõem o quality gate.
- GitHub Actions: instalação reproduzível com lockfile e verificação em cada push/PR autorizado.
- Documentação de causas raízes, evidências e limitações em docs/defects.md e docs/validation.md.

## Executar localmente

Requisitos: Node 24.x, npm 11.x e Git.

```sh
npm ci
npm run check
npm run dev
```

Abra http://127.0.0.1:5173. Nenhuma variável de ambiente ou credencial é necessária. O servidor atende apenas public/ em loopback. Sem build ou deploy.

1. Clique em **Preencher exemplo fictício** e marque o consentimento demonstrativo.
2. Use o cenário automático: primeira tentativa = 201; repetição = 409; quarta tentativa na janela = 429.
3. Escolha os demais cenários para observar erros explícitos e recuperação da interface.
4. **Reiniciar demonstração** ou recarregar limpa todo o estado volátil. Nenhum dado é persistido.

## Arquitetura e contrato

```text
public/index.html -> script.js -> lead-submission.js -> mock-api.js
                         |                               |
                         +--------- validation.js -------+
```

A Mock API é um módulo local, não um endpoint HTTP: retorna objetos com status/code e usa atraso assíncrono de 300 ms. Não exige processo adicional nem executa fetch. O adapter controla concorrência e loading; a interface usa textContent e mensagens acessíveis.

| Cenário                            | Resultado             | Efeito                           |
| ---------------------------------- | --------------------- | -------------------------------- |
| Automático, primeiro envio         | 201 SIMULATED_CREATED | Marca estado fictício em memória |
| Repetição ou duplicidade forçada   | 409 DUPLICATE         | Não altera cadastro              |
| Dados inválidos ou fora do exemplo | 422 INVALID_DATA      | Não altera cadastro              |
| Falha de rede simulada             | Exceção tratada       | Sem tráfego de rede              |
| Limite natural/forçado             | 429 RATE_LIMITED      | Retorna retryAfter               |

São permitidas três tentativas por janela móvel de 60 segundos por instância. Falhas contam; chamadas simultâneas são recusadas. O relógio e atraso são injetáveis nos testes. Somente o conjunto fornecido em DEMO_VALUES é aceito; consentimento deve ser booleano verdadeiro.

## Segurança e SQA

- CSP bloqueia conexões, frames e submissões nativas. Fontes, CSS e scripts são locais.
- Sem banco, cookies, armazenamento persistente, serviços de CAPTCHA, trackers ou comunicação corporativa.
- O botão começa desativado até a inicialização JavaScript; erros mantêm o formulário utilizável.
- npm run audit verifica a árvore atual; npm run audit:history inspeciona todas as revisões alcançáveis, sem imprimir valores encontrados.
- O scanner contém assinaturas de detecção históricas; elas não são configuração nem dependência de runtime.
- Instalação npm e GitHub Actions requerem seus provedores públicos; isso é separado da aplicação, que não faz requisições externas.

## Estrutura

public/ contém interface, estilos, validação e mock; tests/ contém testes de regressão; scripts/ contém auditoria; docs/ contém projeto visual, defeitos e evidências; .github/workflows/check.yml define CI.

## Limitações e publicação do portfólio

O histórico herdado ainda contém referências corporativas, imagens e identificadores públicos. Removê-los do HEAD não saneia versões anteriores. Nenhum histórico foi reescrito, remoto acessado, push, merge ou deploy realizado. Revisar e autorizar saneamento ou criar uma exportação limpa antes de tornar o repositório público.

O rate limiting é didático, contornável ao reiniciar a aba; não é proteção distribuída de produção. Os testes não equivalem a certificação WCAG ou auditoria completa de segurança. Preserve o aviso de simulação e nunca use dados reais.
