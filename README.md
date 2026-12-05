# PetCare (TypeScript)

Projeto educativo de uma aplicação web que organiza uma rotina fictícia de cuidados com pets. Esta versão é a evolução do PetCare em JavaScript: o código foi migrado para TypeScript e ganhou uma nova função, o status das tarefas em tempo real.

Conteúdo apenas didático. Não substitui orientações de profissionais de saúde animal.

**Integrantes:** Lucas Azevedo e Maria Luiza
**Turma:** TSI 2026.2 - IFRN
**Tema (Encontro 23):** Ideia 21 - Cuidados com animais de estimação


## O que mudou em relação ao projeto anterior

- O código, antes em `script.js` e `login.js`, foi migrado para `script.ts` e `login.ts` e é compilado para a pasta `dist/`.
- No HTML, os scripts agora usam `type="module"` e os eventos são ligados no TypeScript com `addEventListener`.
- Os dados ganharam tipos: `interface Pet`, `interface Estado` e unions literais.
- A classificação da rotina deixou de ser texto solto e virou o tipo `SituacaoRotina` (`"completa" | "parcial" | "a-organizar"`).
- O acesso ao DOM passa por funções (`obterElemento`, `obterInput`, `obterSelect`) que tratam `null`.
- O `localStorage` é conferido antes de virar `Pet` (função `converterPet`).
- A execução agora é via Docker, em `http://localhost:8080`.
- Nova funcionalidade: status Concluída/Incompleta de cada tarefa, atualizado ao digitar.

Foram preservados: tema, textos, visual em Tailwind, as seis tarefas, o total, a média, a contagem de tarefas cumpridas, a classificação, o cadastro de pets (máximo de 6), o login e os avisos educativos.


## Como executar

Docker Desktop aberto.

1. Na pasta do projeto, suba os containers:
   ```
   docker compose up -d
   ```
2. Gere o CSS do Tailwind:
   ```
   docker compose exec typescript npm run css:build
   ```
3. Abra http://localhost:8080 no navegador.
4. Clique em "Acessar rotina", entre com `admin` / `1234`, cadastre um pet e preencha as tarefas.

É obrigatório abrir por `localhost`: scripts `type="module"` não funcionam abrindo o arquivo direto (`file://`).

Para verificar os tipos do TypeScript (deve terminar sem erros):

```
docker compose exec typescript npm run check
```


## Páginas

- `index.html`: apresentação do projeto, números fictícios e botões para o login.
- `login.html`: usuário `admin` e senha `1234` (demonstração). Se estiverem corretos, leva para `rotina.html`.
- `rotina.html`: tem três seções — cadastro/seleção de pets, tabela de tarefas do dia (com status) e resultados (total, média, tarefas cumpridas e classificação).


## Nova funcionalidade: status das tarefas

Cada linha da tabela de tarefas tem um badge **Concluída** (verde) ou **Incompleta** (vermelho), atualizado a cada alteração nos campos de tempo, sem recarregar a página.

- Fica **Concluída** quando o tempo realizado é maior ou igual ao planejado e os dois campos são números válidos.
- Campo vazio ou inválido deixa a tarefa **Incompleta**.
- As cores são definidas no TypeScript (função `classesStatus`), não no HTML.
- O badge usa `role="status"` e `aria-live="polite"` para leitores de tela.


## Modelagem em TypeScript

```ts
type Especie = "Cachorro" | "Gato" | "Outro";
type SituacaoRotina = "completa" | "parcial" | "a-organizar";

interface Pet {
  readonly id: number;
  nome: string;
  especie: Especie;
  ultimaClassificacao: SituacaoRotina | null;
}

interface Estado {
  pets: Pet[];
  idSelecionado: number | null;
}
```


## Decisões

- Sem `any` e sem `as`: o DOM é tratado com `instanceof`.
- `JSON.parse` devolve `any`, então o `localStorage` é lido como `unknown` e só vira `Pet` depois de conferido (`converterPet`).
- A classificação é uma union (`SituacaoRotina`) e o texto da tela vem de `rotuloSituacao`.
- Os pets são atualizados sem mutação (spread, `map` e `filter`).
- O DOM é atualizado com `textContent` e `createElement`, sem `innerHTML`.
- As cores do status ficam no TypeScript (classes do Tailwind), não em CSS escrito no HTML.


## Testes

| # | Ação | Resultado esperado |
|---|---|---|
| 1 | Login com `admin` / `1234` | abre a página da rotina
| 2 | Login com senha errada | "Usuário ou senha incorretos. Tente novamente."
| 3 | Cadastrar pet com nome vazio | "Digite o nome do pet."
| 4 | Cadastrar pet com 1 letra | "O nome precisa ter pelo menos 2 letras."
| 5 | Cadastrar "Thor" (Cachorro) duas vezes | na segunda: "Thor (Cachorro) já está cadastrado."
| 6 | Cadastrar 7 pets | no sétimo: "Limite de 6 pets atingido. Remova um para cadastrar outro."
| 7 | Cadastrar pet válido e recarregar a página | o pet continua na lista
| 8 | Selecionar outro pet | o card muda de destaque e o botão mostra "Selecionado" 
| 9 | Remover um pet | pede confirmação e o pet some da lista
| 10 | Abrir a rotina com os valores iniciais | Passeio, Alimentação, Brincadeira e Água e remédios **Concluída**; Escovação e Limpeza do espaço **Incompleta**
| 11 | Mudar o realizado de "Escovação" de 5 para 10 | o badge vira **Concluída** (verde), sem recarregar
| 12 | Apagar o tempo realizado de uma tarefa | o badge vira **Incompleta** (vermelho)
| 13 | "Calcular rotina" sem pet selecionado | mensagem pedindo para cadastrar e selecionar um pet
| 14 | Calcular com os valores iniciais e um pet selecionado | total 90 min, média 15,0 min, 4 de 6 cumpridas, "Rotina parcial"
| 15 | Calcular e olhar o card do pet | mostra "Última rotina: Rotina parcial"


## Limitações

- Login apenas demonstrativo: usuário e senha ficam visíveis no código, e a página da rotina pode ser aberta direto.
- Sem banco de dados: os pets ficam só no `localStorage`. O status das tarefas e os tempos digitados não são salvos.
- No cálculo da rotina, um campo de tempo vazio conta como `0` minuto.
- Valores de tempo e números da página inicial são fictícios.