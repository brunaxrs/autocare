
// ==========================================
// VARIÁVEIS
// ==========================================

let veiculos = [];
let clientes = [];


// ==========================================
// CARREGAR CLIENTES
// ==========================================

async function carregarClientes() {

    try {

        const resposta = await fetch("/api/clientes");

        if (!resposta.ok) {
            throw new Error("Erro ao consultar clientes.");
        }

        clientes = await resposta.json();

        preencherClientes();

    } catch (erro) {

        console.error("Erro ao carregar clientes:", erro);

        alert("Não foi possível carregar os clientes.");
    }
}


// ==========================================
// PREENCHER SELECT DE CLIENTES
// ==========================================

function preencherClientes() {

    const select = document.getElementById("cliente");

    select.innerHTML = `
        <option value="">Selecione um cliente</option>
    `;

    clientes.forEach(cliente => {

        const option = document.createElement("option");

        option.value = cliente.id_usuario;
        option.textContent = cliente.nome;

        select.appendChild(option);
    });
}


// ==========================================
// CARREGAR VEÍCULOS
// ==========================================

async function carregarVeiculos() {

    try {

        const resposta = await fetch("/api/veiculos");

        if (!resposta.ok) {
            throw new Error("Erro ao consultar veículos.");
        }

        veiculos = await resposta.json();

        mostrarVeiculos(veiculos);

    } catch (erro) {

        console.error("Erro ao carregar veículos:", erro);

        alert("Não foi possível carregar os veículos.");
    }
}


// ==========================================
// MOSTRAR VEÍCULOS NA TABELA
// ==========================================

function mostrarVeiculos(lista) {

    const tabela = document.getElementById("tabelaVeiculo");
    const mensagemVazia = document.getElementById("mensagemVazia");

    tabela.innerHTML = "";

    if (lista.length === 0) {

        mensagemVazia.style.display = "block";

        return;
    }

    mensagemVazia.style.display = "none";

    lista.forEach(veiculo => {

        const linha = document.createElement("tr");

        linha.innerHTML = `
            <td>${veiculo.placa}</td>
            <td>${veiculo.marca} / ${veiculo.modelo}</td>
            <td>${veiculo.ano_fabricacao}</td>
            <td>${veiculo.cliente}</td>
            <td>
                <button
                    class="btn btn-secondary"
                    onclick="editarVeiculo(${veiculo.id_veiculo})">
                    Editar
                </button>

                <button
                    class="btn btn-secondary"
                    onclick="excluirVeiculo(${veiculo.id_veiculo})">
                    Excluir
                </button>
            </td>
        `;

        tabela.appendChild(linha);
    });
}


// ==========================================
// BUSCAR VEÍCULOS
// ==========================================

function buscarVeiculos() {

    const texto = document
        .getElementById("inputBusca")
        .value
        .trim()
        .toLowerCase();

    if (!texto) {

        mostrarVeiculos(veiculos);

        return;
    }

    const resultado = veiculos.filter(veiculo => {

        const placa = veiculo.placa.toLowerCase();
        const cliente = veiculo.cliente.toLowerCase();

        return (
            placa.includes(texto) ||
            cliente.includes(texto)
        );
    });

    mostrarVeiculos(resultado);
}


// ==========================================
// LIMPAR BUSCA
// ==========================================

function limparBusca() {

    document.getElementById("inputBusca").value = "";

    mostrarVeiculos(veiculos);
}


// ==========================================
// NOVO VEÍCULO
// ==========================================

function novoVeiculo() {

    document.getElementById("formVeiculo").reset();

    document.getElementById("veiculoId").value = "";

    document.getElementById("tituloFormulario").textContent =
        "Cadastro de veículo";

    document.getElementById("tela-formulario").scrollIntoView({
        behavior: "smooth"
    });
}


// ==========================================
// SALVAR VEÍCULO
// ==========================================

async function salvarVeiculo(event) {

    event.preventDefault();

    const id = document.getElementById("veiculoId").value;

    const veiculo = {

        placa: document.getElementById("placa").value,

        marca: document.getElementById("marca").value,

        modelo: document.getElementById("modelo").value,

        ano_fabricacao:
            document.getElementById("ano").value,

        id_usuario:
            document.getElementById("cliente").value
    };

    try {

        let resposta;

        // EDITAR
        if (id) {

            resposta = await fetch(`/api/veiculos/${id}`, {

                method: "PUT",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify(veiculo)
            });

        }

        // CADASTRAR
        else {

            resposta = await fetch("/api/veiculos", {

                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify(veiculo)
            });
        }

        const dados = await resposta.json();

        if (!resposta.ok) {

            alert(
                dados.erro ||
                "Não foi possível salvar o veículo."
            );

            return;
        }

        alert(dados.mensagem);

        document.getElementById("formVeiculo").reset();

        document.getElementById("veiculoId").value = "";

        document.getElementById("tituloFormulario").textContent =
            "Cadastro de veículo";

        await carregarVeiculos();

    } catch (erro) {

        console.error("Erro:", erro);

        alert("Erro de comunicação com o servidor.");
    }
}


// ==========================================
// EDITAR VEÍCULO
// ==========================================

function editarVeiculo(id) {

    const veiculo = veiculos.find(
        veiculo => veiculo.id_veiculo === id
    );

    if (!veiculo) {

        alert("Veículo não encontrado.");

        return;
    }

    document.getElementById("veiculoId").value =
        veiculo.id_veiculo;

    document.getElementById("placa").value =
        veiculo.placa;

    document.getElementById("marca").value =
        veiculo.marca;

    document.getElementById("modelo").value =
        veiculo.modelo;

    document.getElementById("ano").value =
        veiculo.ano_fabricacao;

    document.getElementById("cliente").value =
        veiculo.id_usuario;

    document.getElementById("tituloFormulario").textContent =
        "Editar veículo";

    document.getElementById("tela-formulario").scrollIntoView({
        behavior: "smooth"
    });
}


// ==========================================
// CANCELAR FORMULÁRIO
// ==========================================

function cancelarFormulario() {

    document.getElementById("formVeiculo").reset();

    document.getElementById("veiculoId").value = "";

    document.getElementById("tituloFormulario").textContent =
        "Cadastro de veículo";
}


// ==========================================
// EXCLUIR VEÍCULO
// ==========================================

async function excluirVeiculo(id) {

    const confirmar = confirm(
        "Tem certeza que deseja excluir este veículo?"
    );

    if (!confirmar) {
        return;
    }

    try {

        const resposta = await fetch(
            `/api/veiculos/${id}`,
            {
                method: "DELETE"
            }
        );

        const dados = await resposta.json();

        if (!resposta.ok) {

            alert(
                dados.erro ||
                "Não foi possível excluir o veículo."
            );

            return;
        }

        alert(dados.mensagem);

        await carregarVeiculos();

    } catch (erro) {

        console.error("Erro:", erro);

        alert("Erro de comunicação com o servidor.");
    }
}


// ==========================================
// INICIAR A TELA
// ==========================================

carregarClientes();
carregarVeiculos();
