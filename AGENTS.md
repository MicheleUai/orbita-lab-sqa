# Órbita Lab — demonstração acadêmica SQA

## Escopo autorizado

- Trabalhar na branch develop deste projeto acadêmico independente.
- Usar HTML, CSS e JavaScript puro; KISS, sem backend de produção.
- Mock API local em memória; nenhum tráfego de cadastro, CAPTCHA ou fonte remota.
- Marca fictícia e dados de exemplo explícitos. Não usar dados pessoais reais.
- Não acessar serviços corporativos, fazer deploy, push, merge ou reescrever histórico.
- Commits locais autorizados: Conventional Commits, no máximo 200 linhas adicionadas + removidas, incluindo documentação. Binários devem ser discriminados.
- Preservar alterações do usuário: os flags locais de cadastro desativado são substituídos pelo isolamento permanente da demonstração, nunca reativados.

## Qualidade

- Executar npm ci e npm run check. Não ignorar testes, lint, hooks ou regras de segurança.
- Validar novamente na Mock API; limitar tentativas, impedir concorrência e tratar todas as falhas sem falso sucesso.
- Sucesso deve ser rotulado como simulação, sem matrícula ou comunicação real.
- Não persistir dados no navegador, logs, URLs ou repositório. Estado somente volátil por instância.
- HTML semântico, labels e erros associados, foco, teclado, redução de movimento e layout responsivo.
- CSP com connect-src 'none'; todas as dependências de execução servidas localmente.
- Auditar árvore e histórico sem imprimir credenciais. Achados históricos não são apagados sem autorização.
- Testes de regressão devem detectar acesso externo e falhas do contrato; substituir testes corporativos por equivalentes locais, sem skips.
- Não alegar cobertura, segurança total ou validação de navegador que não tenham sido medidos.

## Referências

Leia docs/design-system.md, docs/defects.md e README.md. Instruções comerciais herdadas não se aplicam a esta demonstração.
