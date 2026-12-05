// Tipos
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

// Busca um elemento e avisa se ele não existir (getElementById devolve null)
function obterElemento(id: string): HTMLElement {
  const elemento = document.getElementById(id);
  if (elemento === null) {
    throw new Error(`Elemento #${id} não encontrado.`);
  }
  return elemento;
}

// Busca um input
function obterInput(id: string): HTMLInputElement {
  const elemento = obterElemento(id);
  if (!(elemento instanceof HTMLInputElement)) {
    throw new Error(`#${id} não é um campo input.`);
  }
  return elemento;
}

// Busca um select
function obterSelect(id: string): HTMLSelectElement {
  const elemento = obterElemento(id);
  if (!(elemento instanceof HTMLSelectElement)) {
    throw new Error(`#${id} não é um campo select.`);
  }
  return elemento;
}

// Tarefas da tabela
const tarefas: string[] = [
  "Passeio",
  "Alimentação",
  "Escovação",
  "Brincadeira",
  "Limpeza do espaço",
  "Água e remédios",
];

// Lê os tempos da tabela
function lerTempos(prefixo: string): number[] {
  const tempos: number[] = [];
  for (let i = 0; i < tarefas.length; i++) {
    const valor = Number(obterInput(`${prefixo}${i}`).value);
    tempos.push(valor);
  }
  return tempos;
}

// Soma os tempos da tabela
function calcularTotal(tempos: number[]): number {
  let total = 0;
  for (const tempo of tempos) {
    total = total + tempo;
  }
  return total;
}

// Faz a média dos tempos
function calcularMedia(total: number, quantidade: number): number {
  return total / quantidade;
}

// Conta a quantidade de tarefas cumpridas
function contarCumpridas(planejados: number[], realizados: number[]): number {
  let cumpridas = 0;
  for (let i = 0; i < planejados.length; i++) {
    const planejado = planejados[i];
    const realizado = realizados[i];
    if (planejado !== undefined && realizado !== undefined && realizado >= planejado) {
      cumpridas++;
    }
  }
  return cumpridas;
}

// Classifica a rotina
function classificarRotina(cumpridas: number, quantidade: number): SituacaoRotina {
  if (cumpridas === quantidade) {
    return "completa";
  } else if (cumpridas >= quantidade / 2) {
    return "parcial";
  } else {
    return "a-organizar";
  }
}

// Retorna o rótulo da situação da rotina
function rotuloSituacao(situacao: SituacaoRotina): string {
  if (situacao === "completa") {
    return "Rotina completa";
  } else if (situacao === "parcial") {
    return "Rotina parcial";
  } else {
    return "Rotina a organizar";
  }
}

// Chave do localStorage
const CHAVE_PETS = "petcare-pets";
const LIMITE_PETS = 6;

// Pets e pet selecionado (situação atual)
const estado: Estado = {
  pets: [],
  idSelecionado: null,
};

// Salva os pets no localStorage
function salvarPets(pets: Pet[]): void {
  localStorage.setItem(CHAVE_PETS, JSON.stringify(pets));
}

// Confere se os valores são válidos
function converterEspecie(valor: unknown): Especie | undefined {
  if (valor === "Cachorro" || valor === "Gato" || valor === "Outro") {
    return valor;
  }
  return undefined;
}

function converterSituacao(valor: unknown): SituacaoRotina | null {
  if (valor === "completa" || valor === "parcial" || valor === "a-organizar") {
    return valor;
  }
  return null;
}

// Converte um dado do localStorage para Pet, ou devolve undefined se for inválido
function converterPet(valor: unknown): Pet | undefined {
  if (typeof valor !== "object" || valor === null) {
    return undefined;
  }
  if (!("id" in valor) || !("nome" in valor) || !("especie" in valor)) {
    return undefined;
  }
  if (typeof valor.id !== "number" || typeof valor.nome !== "string") {
    return undefined;
  }

  const especie = converterEspecie(valor.especie);
  if (especie === undefined) {
    return undefined;
  }

  const classificacao =
    "ultimaClassificacao" in valor
      ? converterSituacao(valor.ultimaClassificacao)
      : null;

  return {
    id: valor.id,
    nome: valor.nome,
    especie: especie,
    ultimaClassificacao: classificacao,
  };
}

// Carrega os pets do localStorage e apaga o item se estiver corrompido, devolvendo um array vazio
function recuperarPets(): Pet[] {
  const texto = localStorage.getItem(CHAVE_PETS);
  if (texto === null) {
    return [];
  }
  try {
    const dados: unknown = JSON.parse(texto);
    if (!Array.isArray(dados)) {
      return [];
    }

    const pets: Pet[] = [];
    for (const item of dados) {
      const pet = converterPet(item);
      if (pet !== undefined) {
        pets.push(pet);
      }
    }
    return pets;
  } catch {
    localStorage.removeItem(CHAVE_PETS);
    return [];
  }
}

// Verifica se há pet repetido (mesmo nome e mesma espécie)
function petJaExiste(pets: Pet[], nome: string, especie: Especie): boolean {
  for (const pet of pets) {
    if (pet.nome.toLowerCase() === nome.toLowerCase() && pet.especie === especie) {
      return true;
    }
  }
  return false;
}

// Valida o fomulário
function validarPet(nome: string, especie: Especie, pets: Pet[]): string {
  if (nome === "") {
    return "Digite o nome do pet.";
  } else if (nome.length < 2) {
    return "O nome precisa ter pelo menos 2 letras.";
  } else if (petJaExiste(pets, nome, especie)) {
    return `${nome} (${especie}) já está cadastrado.`;
  } else if (pets.length >= LIMITE_PETS) {
    return `Limite de ${LIMITE_PETS} pets atingido. Remova um para cadastrar outro.`;
  } else {
    return "";
  }
}

// Busca o pet selecionado, ou devolve undefined se não houver nenhum selecionado
function buscarPetSelecionado(): Pet | undefined {
  return estado.pets.find((pet) => pet.id === estado.idSelecionado);
}

// Cria o card do pet
function criarCardPet(pet: Pet): HTMLLIElement {
  const selecionado = pet.id === estado.idSelecionado;

  const item = document.createElement("li");
  item.className = selecionado
    ? "rounded-xl border-2 border-[#16834A] bg-[#E5F3E7] p-6"
    : "rounded-xl border-2 border-[#E5F3E7] bg-white p-6";

  const titulo = document.createElement("p");
  titulo.className = "text-lg font-bold text-[#174936]";
  titulo.textContent = pet.nome;

  const especie = document.createElement("p");
  especie.className = "text-sm text-[#647067]";
  especie.textContent = `Espécie: ${pet.especie}`;

  const resultado = document.createElement("p");
  resultado.className = "mt-3 text-sm font-medium text-[#16834A]";
  resultado.textContent =
    pet.ultimaClassificacao !== null
      ? `Última rotina: ${rotuloSituacao(pet.ultimaClassificacao)}`
      : "Rotina ainda não calculada";

  const botoes = document.createElement("div");
  botoes.className = "mt-5 grid grid-cols-2 gap-4";

  const botaoSelecionar = document.createElement("button");
  botaoSelecionar.type = "button";
  botaoSelecionar.textContent = selecionado ? "Selecionado" : "Selecionar";
  botaoSelecionar.disabled = selecionado;
  botaoSelecionar.className =
    "cursor-pointer rounded-lg bg-[#16834A] px-3 py-2 text-sm font-bold text-white transition-colors duration-300 hover:bg-[#174936] focus:outline-2 focus:outline-offset-2 focus:outline-[#174936] disabled:cursor-default disabled:bg-[#174936]";
  botaoSelecionar.addEventListener("click", () => selecionarPet(pet.id));

  const botaoRemover = document.createElement("button");
  botaoRemover.type = "button";
  botaoRemover.textContent = "Remover";
  botaoRemover.setAttribute("aria-label", `Remover ${pet.nome}`);
  botaoRemover.className =
    "cursor-pointer rounded-lg border border-[#b42318] bg-white px-3 py-2 text-sm font-bold text-[#b42318] transition-colors duration-300 hover:bg-[#b42318] hover:text-white focus:outline-2 focus:outline-offset-2 focus:outline-[#b42318]";
  botaoRemover.addEventListener("click", () => removerPet(pet.id));

  botoes.append(botaoSelecionar, botaoRemover);
  item.append(titulo, especie, resultado, botoes);
  return item;
}

// Renderiza a lista de pets
function renderizarPets(): void {
  const lista = obterElemento("listaPets");
  lista.textContent = "";

  for (const pet of estado.pets) {
    lista.appendChild(criarCardPet(pet));
  }

  const vazia = estado.pets.length === 0;
  obterElemento("listaVazia").hidden = !vazia;
  obterElemento("quantidadePets").textContent = `(${estado.pets.length})`;
}

// Cadastra pet
function cadastrarPet(evento: Event): void {
  evento.preventDefault();

  const campoNome = obterInput("nomePet");
  const mensagem = obterElemento("mensagemPet");
  const nome = campoNome.value.trim();
  const especie = converterEspecie(obterSelect("especie").value);

  if (especie === undefined) {
    mensagem.textContent = "Escolha uma espécie válida.";
    return;
  }

  const erro = validarPet(nome, especie, estado.pets);
  mensagem.textContent = erro;
  if (erro !== "") {
    campoNome.focus();
    return;
  }

  const novoPet: Pet = {
    id: Date.now(),
    nome: nome,
    especie: especie,
    ultimaClassificacao: null,
  };

  estado.pets = [...estado.pets, novoPet];
  estado.idSelecionado = novoPet.id;
  salvarPets(estado.pets);

  campoNome.value = "";
  renderizarPets();
}

// Seleciona um pet
function selecionarPet(id: number): void {
  estado.idSelecionado = id;
  renderizarPets();
}

// Remove um pet
function removerPet(id: number): void {
  const pet = estado.pets.find((p) => p.id === id);
  if (pet === undefined) {
    return;
  }
  if (!confirm(`Deseja remover ${pet.nome}?`)) {
    return;
  }

  estado.pets = estado.pets.filter((p) => p.id !== id);
  if (estado.idSelecionado === id) {
    const primeiro = estado.pets[0];
    estado.idSelecionado = primeiro !== undefined ? primeiro.id : null;
  }
  salvarPets(estado.pets);
  renderizarPets();
}

// Calcula a rotina do pet selecionado
function calcularRotina(): void {
  const pet = buscarPetSelecionado();

  if (pet === undefined) {
    obterElemento("resumoPet").textContent =
      'Cadastre e selecione um pet em "Meu pet" antes de calcular a rotina.';
    obterElemento("pet").scrollIntoView({ behavior: "smooth" });
    return;
  }

  const nome = pet.nome;
  const especie = pet.especie;

  const planejados = lerTempos("plan");
  const realizados = lerTempos("real");

  const total = calcularTotal(realizados);
  const media = calcularMedia(total, realizados.length);
  const cumpridas = contarCumpridas(planejados, realizados);
  const classificacao = classificarRotina(cumpridas, tarefas.length);
  
// Console
  console.log(`Pet: ${nome} (${especie})`);
  console.log(`Tempos planejados: ${planejados}`);
  console.log(`Tempos realizados: ${realizados}`);
  console.log(`Tempo total: ${total} min`);
  console.log(`Média por tarefa: ${media.toFixed(1)} min`);
  console.log(`Tarefas cumpridas: ${cumpridas} de ${tarefas.length}`);
  console.log(`Classificação: ${rotuloSituacao(classificacao)}`);

// Página
 obterElemento("resumoPet").textContent =
    `Resultado da rotina de ${nome} (${especie}):`;
  obterElemento("total").textContent = `${total} min`;
  obterElemento("media").textContent = `${media.toFixed(1)} min`;
  obterElemento("cumpridas").textContent = `${cumpridas} de ${tarefas.length}`;
  obterElemento("classificacao").textContent = rotuloSituacao(classificacao);

// Salva no pet
  estado.pets = estado.pets.map((p) =>
    p.id === pet.id ? { ...p, ultimaClassificacao: classificacao } : p
  );
  salvarPets(estado.pets);
  renderizarPets();
}

const CLASSES_BASE_STATUS =
  "inline-block min-w-[6.5rem] rounded-md px-2.5 py-1 text-center text-sm font-bold text-white";

// Define as classes (cores) do badge de acordo com o status
function classesStatus(concluida: boolean): string {
  return concluida
    ? `${CLASSES_BASE_STATUS} bg-[#16834A]`
    : `${CLASSES_BASE_STATUS} bg-[#b42318]`;
}

// Atualiza o badge ao editar os tempos, sem recarregar a página.
function atualizarStatusTarefa(indice: number): void {
  const campoPlanejado = obterInput(`plan${indice}`);
  const campoRealizado = obterInput(`real${indice}`);
  const planejado = campoPlanejado.valueAsNumber;
  const realizado = campoRealizado.valueAsNumber;
  const concluida =
    campoPlanejado.validity.valid &&
    campoRealizado.validity.valid &&
    Number.isFinite(planejado) &&
    Number.isFinite(realizado) &&
    realizado >= planejado;

  const badge = obterElemento(`status${indice}`);
  badge.textContent = concluida ? "Concluída" : "Incompleta";
  badge.className = classesStatus(concluida);
}

// Inicializa a página
function iniciar(): void {
  estado.pets = recuperarPets();
  const primeiro = estado.pets[0];
  if (primeiro !== undefined) {
    estado.idSelecionado = primeiro.id;
  }
  renderizarPets();

  obterElemento("formPet").addEventListener("submit", cadastrarPet);
  obterElemento("botaoCalcular").addEventListener("click", calcularRotina);

  for (let i = 0; i < tarefas.length; i++) {
    atualizarStatusTarefa(i);
    obterInput(`plan${i}`).addEventListener("input", () => atualizarStatusTarefa(i));
    obterInput(`real${i}`).addEventListener("input", () => atualizarStatusTarefa(i));
  }
}

iniciar();