
/* ==========================================
   VARIÁVEIS
========================================== */

let ordens = [];
let clientes = [];
let veiculos = [];
let pecasDisponiveis = [];


/* ==========================================
   CARREGAR DADOS INICIAIS
========================================== */

async function carregarDados() {
    try {
        const [resClientes, resVeiculos, resPecas] =
            await Promise.all([
                fetch("/api/clientes"),
                fetch("/api/veiculos"),
                fetch("/api/pecas")
            ]);

        if (!resClientes.ok || !resVeiculos.ok || !resPecas.ok) {
            throw new Error("Erro ao carregar os dados.");
        }

        clientes = await resClientes.json();
        veiculos = await resVeiculos.json();
        pecasDisponiveis = await resPecas.json();

        preencherClientes();
        preencherVeiculos();
        await carregarOrdens();

    } catch (erro) {
        console.error("Erro ao carregar dados:", erro);
        alert("Não foi possível carregar os dados da Ordem de Serviço.");
    }
}


/* ==========================================
   CLIENTES E VEÍCULOS
========================================== */

function preencherClientes() {
    const select = document.getElementById("cliente");

    select.innerHTML = '<option value="">Selecione um cliente</option>';

    clientes.forEach(cliente => {
        const option = document.createElement("option");

        option.value = cliente.id_usuario;
        option.textContent = cliente.nome;

        select.appendChild(option);
    });

    select.onchange = preencherVeiculos;
}

function preencherVeiculos() {
    const selectCliente = document.getElementById("cliente");
    const selectVeiculo = document.getElementById("veiculo");

    const idCliente = selectCliente.value;

    selectVeiculo.innerHTML =
        '<option value="">Selecione um veículo</option>';

    const veiculosDoCliente = veiculos.filter(
        veiculo => String(veiculo.id_usuario) === String(idCliente)
    );

    veiculosDoCliente.forEach(veiculo => {
        const option = document.createElement("option");

        option.value = veiculo.id_veiculo;
        option.textContent =
            `${veiculo.placa} - ${veiculo.marca} ${veiculo.modelo}`;

        selectVeiculo.appendChild(option);
    });
}


/* ==========================================
   CONSULTAR ORDENS
========================================== */

async function carregarOrdens() {
    try {
        const resposta = await fetch("/api/ordens");

        if (!resposta.ok) {
            throw new Error("Erro ao consultar ordens.");
        }

        ordens = await resposta.json();
        mostrarOrdens(ordens);

    } catch (erro) {
        console.error("Erro ao consultar ordens:", erro);
        alert("Não foi possível consultar as ordens de serviço.");
    }
}

function mostrarOrdens(lista) {
    const tabela = document.getElementById("tabelaOrdens");
    const mensagem = document.getElementById("mensagemVazia");

    tabela.innerHTML = "";

    if (lista.length === 0) {
        mensagem.style.display = "block";
        return;
    }

    mensagem.style.display = "none";

    lista.forEach(ordem => {
        const linha = document.createElement("tr");

        const data = ordem.data_abertura
            ? String(ordem.data_abertura).slice(0, 10).split("-").reverse().join("/")
            : "-";

        linha.innerHTML = `
            <td>${ordem.id_ordem}</td>
            <td>${ordem.cliente || "-"}</td>
            <td>${ordem.placa || "-"}</td>
            <td>${ordem.descricao || "-"}</td>
            <td>${data}</td>
            <td>${ordem.status}</td>
            <td>R$ ${Number(ordem.valor_total || 0).toFixed(2).replace(".", ",")}</td>
            <td>
                <button type="button" class="btn btn-secondary"
                    onclick="editarOrdem(${ordem.id_ordem})">
                    Editar
                </button>
                <button type="button" class="btn btn-secondary"
                    onclick="excluirOrdem(${ordem.id_ordem})">
                    Excluir
                </button>
            </td>
        `;

        tabela.appendChild(linha);
    });
}


/* ==========================================
   BUSCAR ORDENS
========================================== */

function buscarOrdens() {
    const texto = document
        .getElementById("inputBusca")
        .value.trim().toLowerCase();

    const resultado = ordens.filter(ordem =>
        String(ordem.id_ordem).includes(texto) ||
        String(ordem.cliente || "").toLowerCase().includes(texto) ||
        String(ordem.placa || "").toLowerCase().includes(texto)
    );

    mostrarOrdens(resultado);
}

function limparBusca() {
    document.getElementById("inputBusca").value = "";
    mostrarOrdens(ordens);
}


/* ==========================================
   NOVA ORDEM
========================================== */

function novaOrdem() {
    document.getElementById("formOrdem").reset();
    document.getElementById("ordemId").value = "";

    document.getElementById("cliente").value = "";
    preencherVeiculos();

    document.getElementById("data").value =
        new Date().toLocaleDateString("en-CA");

    document.getElementById("status").value = "Aberta";
    document.getElementById("valorTotal").value = "";

    document.getElementById("listaPecas").innerHTML = "";

    const titulo = document.getElementById("tituloFormulario");
    if (titulo) titulo.textContent = "Cadastro de Ordem de Serviço";

    adicionarPeca();

    document.getElementById("tela-formulario").scrollIntoView({
        behavior: "smooth"
    });
}


/* ==========================================
   ADICIONAR E REMOVER PEÇAS
========================================== */

function adicionarPeca(idSelecionado = "") {
    const lista = document.getElementById("listaPecas");
    const linha = document.createElement("li");

    linha.className = "item-peca";

    const select = document.createElement("select");
    select.className = "select-peca";
    select.required = true;

    select.innerHTML = '<option value="">Selecione uma peça</option>';

    pecasDisponiveis.forEach(peca => {
        const option = document.createElement("option");

        option.value = peca.id_peca;
        option.textContent =
            `${peca.nome} — R$ ${Number(peca.valor).toFixed(2).replace(".", ",")}`;

        select.appendChild(option);
    });

    select.value = idSelecionado;

    select.onchange = calcularTotal;

    const botaoRemover = document.createElement("button");
    botaoRemover.type = "button";
    botaoRemover.className = "btn btn-secondary btn-remover";
    botaoRemover.textContent = "Remover";

    botaoRemover.onclick = () => {
        linha.remove();
        calcularTotal();
    };

    linha.appendChild(select);
    linha.appendChild(botaoRemover);
    lista.appendChild(linha);

    calcularTotal();
}

function calcularTotal() {
    const selecoes = document.querySelectorAll(".select-peca");
    let total = 0;

    selecoes.forEach(select => {
        const peca = pecasDisponiveis.find(
            item => String(item.id_peca) === String(select.value)
        );

        if (peca) {
            total += Number(peca.valor);
        }
    });

    document.getElementById("valorTotal").value =
        `R$ ${total.toFixed(2).replace(".", ",")}`;
}


/* ==========================================
   SALVAR ORDEM
========================================== */

async function salvarOrdem(event) {
    event.preventDefault();

    const id = document.getElementById("ordemId").value;

    const pecasSelecionadas = [
        ...document.querySelectorAll(".select-peca")
    ]
        .filter(select => select.value !== "")
        .map(select => ({
            id_peca: Number(select.value)
        }));

    const ordem = {
        id_veiculo: Number(document.getElementById("veiculo").value),
        descricao: document.getElementById("descricao").value.trim(),
        data_abertura: document.getElementById("data").value,
        status: document.getElementById("status").value,
        pecas: pecasSelecionadas
    };

    if (!ordem.id_veiculo) {
        alert("Selecione um veículo.");
        return;
    }

    if (!ordem.descricao) {
        alert("Informe a descrição do serviço.");
        return;
    }

    if (pecasSelecionadas.length === 0) {
        alert("Adicione pelo menos uma peça à ordem.");
        return;
    }

    try {
        const resposta = await fetch(
            id ? `/api/ordens/${id}` : "/api/ordens",
            {
                method: id ? "PUT" : "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(ordem)
            }
        );

        const dados = await resposta.json();

        if (!resposta.ok) {
            alert(dados.erro || "Não foi possível salvar a ordem.");
            return;
        }

        alert(dados.mensagem || "Ordem de Serviço salva com sucesso!");

        document.getElementById("formOrdem").reset();
        document.getElementById("ordemId").value = "";
        document.getElementById("listaPecas").innerHTML = "";

        preencherVeiculos();
        calcularTotal();

        const titulo = document.getElementById("tituloFormulario");
        if (titulo) titulo.textContent = "Cadastro de Ordem de Serviço";

        await carregarOrdens();

    } catch (erro) {
        console.error("Erro ao salvar ordem:", erro);
        alert("Erro de comunicação com o servidor.");
    }
}


/* ==========================================
   EDITAR ORDEM
========================================== */

async function editarOrdem(id) {
    const ordem = ordens.find(
        item => String(item.id_ordem) === String(id)
    );

    if (!ordem) {
        alert("Ordem de Serviço não encontrada.");
        return;
    }

    document.getElementById("ordemId").value = ordem.id_ordem;

    const veiculo = veiculos.find(
        item => String(item.id_veiculo) === String(ordem.id_veiculo)
    );

    document.getElementById("cliente").value =
        veiculo ? veiculo.id_usuario : "";

    preencherVeiculos();

    document.getElementById("veiculo").value = ordem.id_veiculo;
    document.getElementById("descricao").value = ordem.descricao || "";

    document.getElementById("data").value =
        ordem.data_abertura
            ? String(ordem.data_abertura).slice(0, 10)
            : "";

    document.getElementById("status").value = ordem.status;

    document.getElementById("listaPecas").innerHTML = "";

    if (ordem.pecas && ordem.pecas.length > 0) {
        ordem.pecas.forEach(peca => adicionarPeca(peca.id_peca));
    } else {
        adicionarPeca();
    }

    calcularTotal();

    const titulo = document.getElementById("tituloFormulario");
    if (titulo) titulo.textContent = "Editar Ordem de Serviço";

    document.getElementById("tela-formulario").scrollIntoView({
        behavior: "smooth"
    });
}


/* ==========================================
   CANCELAR FORMULÁRIO
========================================== */

function cancelarFormulario() {
    document.getElementById("formOrdem").reset();
    document.getElementById("ordemId").value = "";
    document.getElementById("listaPecas").innerHTML = "";

    preencherVeiculos();
    calcularTotal();

    const titulo = document.getElementById("tituloFormulario");
    if (titulo) titulo.textContent = "Cadastro de Ordem de Serviço";
}


/* ==========================================
   EXCLUIR ORDEM
========================================== */

async function excluirOrdem(id) {
    if (!confirm("Tem certeza de que deseja excluir esta Ordem de Serviço?")) {
        return;
    }

    try {
        const resposta = await fetch(`/api/ordens/${id}`, {
            method: "DELETE"
        });

        const dados = await resposta.json();

        if (!resposta.ok) {
            alert(dados.erro || "Não foi possível excluir a ordem.");
            return;
        }

        alert(dados.mensagem || "Ordem excluída com sucesso!");
        await carregarOrdens();

    } catch (erro) {
        console.error("Erro ao excluir ordem:", erro);
        alert("Erro de comunicação com o servidor.");
    }
}


/* ==========================================
   INICIAR TELA
========================================== */

carregarDados();
