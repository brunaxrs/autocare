
// ==========================================
// VARIÁVEIS
// ==========================================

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

        mostrarClientes(clientes);

    } catch (erro) {
        console.error("Erro:", erro);
        alert("Não foi possível carregar os clientes.");
    }
}


// ==========================================
// MOSTRAR CLIENTES NA TABELA
// ==========================================

function mostrarClientes(lista) {

    const tabela = document.getElementById("tabelaClientes");
    const mensagemVazia = document.getElementById("mensagemVazia");

    tabela.innerHTML = "";

    if (lista.length === 0) {
        mensagemVazia.style.display = "block";
        return;
    }

    mensagemVazia.style.display = "none";

    lista.forEach(cliente => {

        const linha = document.createElement("tr");

        linha.innerHTML = `
            <td>${cliente.nome}</td>
            <td>${cliente.cpf}</td>
            <td>${cliente.telefone}</td>
            <td>${cliente.email}</td>
            <td>
                <button
                    class="btn btn-secondary"
                    onclick="editarCliente(${cliente.id_usuario})">
                    Editar
                </button>

                <button
                    class="btn btn-secondary"
                    onclick="excluirCliente(${cliente.id_usuario})">
                    Excluir
                </button>
            </td>
        `;

        tabela.appendChild(linha);
    });
}


// ==========================================
// BUSCAR CLIENTE
// ==========================================

function buscarClientes() {

    const texto = document
        .getElementById("inputBusca")
        .value
        .trim()
        .toLowerCase();

    if (!texto) {
        mostrarClientes(clientes);
        return;
    }

    const resultado = clientes.filter(cliente => {

        const nome = cliente.nome.toLowerCase();
        const cpf = cliente.cpf.toString();

        return nome.includes(texto) || cpf.includes(texto);
    });

    mostrarClientes(resultado);
}


// ==========================================
// LIMPAR BUSCA
// ==========================================

function limparBusca() {

    document.getElementById("inputBusca").value = "";

    mostrarClientes(clientes);
}


// ==========================================
// NOVO CLIENTE
// ==========================================

function novoCliente() {

    document.getElementById("formCliente").reset();

    document.getElementById("clienteId").value = "";

    document.getElementById("tituloFormulario").textContent =
        "Cadastro de cliente";

    document.getElementById("tela-formulario").scrollIntoView({
        behavior: "smooth"
    });
}


// ==========================================
// EDITAR CLIENTE
// ==========================================

function editarCliente(id) {

    const cliente = clientes.find(
        cliente => cliente.id_usuario === id
    );

    if (!cliente) {
        alert("Cliente não encontrado.");
        return;
    }

    document.getElementById("clienteId").value =
        cliente.id_usuario;

    document.getElementById("nome").value =
        cliente.nome;

    document.getElementById("cpf").value =
        cliente.cpf;

    document.getElementById("telefone").value =
        cliente.telefone;

    document.getElementById("email").value =
        cliente.email;

    document.getElementById("endereco").value =
        cliente.endereco;

    document.getElementById("tituloFormulario").textContent =
        "Editar cliente";

    document.getElementById("tela-formulario").scrollIntoView({
        behavior: "smooth"
    });
}


// ==========================================
// SALVAR CLIENTE
// ==========================================

document
    .getElementById("formCliente")
    .addEventListener("submit", async function (event) {

        event.preventDefault();

        const id = document.getElementById("clienteId").value;

        const cliente = {
            nome: document.getElementById("nome").value,
            cpf: document.getElementById("cpf").value,
            telefone: document.getElementById("telefone").value,
            email: document.getElementById("email").value,
            endereco: document.getElementById("endereco").value
        };

        try {

            let resposta;

            if (id) {

                resposta = await fetch(`/api/clientes/${id}`, {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(cliente)
                });

            } else {

                resposta = await fetch("/api/clientes", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(cliente)
                });
            }

            const dados = await resposta.json();

            if (!resposta.ok) {
                alert(
                    dados.erro ||
                    "Não foi possível salvar o cliente."
                );
                return;
            }

            alert(dados.mensagem);

            document.getElementById("formCliente").reset();

            document.getElementById("clienteId").value = "";

            document.getElementById("tituloFormulario").textContent =
                "Cadastro de cliente";

            await carregarClientes();

        } catch (erro) {

            console.error("Erro:", erro);

            alert("Erro de comunicação com o servidor.");
        }
    });


// ==========================================
// CANCELAR FORMULÁRIO
// ==========================================

function cancelarFormulario() {

    document.getElementById("formCliente").reset();

    document.getElementById("clienteId").value = "";

    document.getElementById("tituloFormulario").textContent =
        "Cadastro de cliente";
}


// ==========================================
// EXCLUIR CLIENTE
// ==========================================

async function excluirCliente(id) {

    const confirmar = confirm(
        "Tem certeza que deseja excluir este cliente?"
    );

    if (!confirmar) {
        return;
    }

    try {

        const resposta = await fetch(`/api/clientes/${id}`, {
            method: "DELETE"
        });

        const dados = await resposta.json();

        if (!resposta.ok) {
            alert(
                dados.erro ||
                "Não foi possível excluir o cliente."
            );
            return;
        }

        alert(dados.mensagem);

        await carregarClientes();

    } catch (erro) {

        console.error("Erro:", erro);

        alert("Erro de comunicação com o servidor.");
    }
}


// ==========================================
// INICIAR A TELA
// ==========================================

carregarClientes();