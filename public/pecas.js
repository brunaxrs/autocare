// ==========================================
// VARIÁVEIS
// ==========================================

let pecas = [];


// ==========================================
// CARREGAR PEÇAS
// ==========================================

async function carregarPecas() {

    try {

        const resposta = await fetch("/api/pecas");

        if (!resposta.ok) {
            throw new Error("Erro ao consultar peças.");
        }

        pecas = await resposta.json();

        mostrarPecas(pecas);

    } catch (erro) {

        console.error("Erro ao carregar peças:", erro);

        alert("Não foi possível carregar as peças.");
    }
}


// ==========================================
// MOSTRAR PEÇAS NA TABELA
// ==========================================

function mostrarPecas(lista) {

    const tabela = document.getElementById("tabelaPecas");
    const mensagemVazia = document.getElementById("mensagemVazia");

    tabela.innerHTML = "";

    if (lista.length === 0) {

        mensagemVazia.style.display = "block";

        return;
    }

    mensagemVazia.style.display = "none";

    lista.forEach(peca => {

        const linha = document.createElement("tr");

        linha.innerHTML = `
            <td>${peca.nome}</td>
            <td>R$ ${Number(peca.valor).toFixed(2)}</td>
            <td>${peca.estoque}</td>
            <td>
                <button
                    class="btn btn-secondary"
                    onclick="editarPeca(${peca.id_peca})">
                    Editar
                </button>

                <button
                    class="btn btn-secondary"
                    onclick="excluirPeca(${peca.id_peca})">
                    Excluir
                </button>
            </td>
        `;

        tabela.appendChild(linha);
    });
}


// ==========================================
// BUSCAR PEÇAS
// ==========================================

function buscarPecas() {

    const texto = document
        .getElementById("inputBusca")
        .value
        .trim()
        .toLowerCase();

    if (!texto) {

        mostrarPecas(pecas);

        return;
    }

    const resultado = pecas.filter(peca => {

        const nome = peca.nome.toLowerCase();

        return nome.includes(texto);
    });

    mostrarPecas(resultado);
}


// ==========================================
// LIMPAR BUSCA
// ==========================================

function limparBusca() {

    document.getElementById("inputBusca").value = "";

    mostrarPecas(pecas);
}


// ==========================================
// NOVA PEÇA
// ==========================================

function novaPeca() {

    document.getElementById("formPeca").reset();

    document.getElementById("pecaId").value = "";

    document.getElementById("tituloFormulario").textContent =
        "Cadastro de peças";

    document.getElementById("tela-formulario").scrollIntoView({
        behavior: "smooth"
    });
}


// ==========================================
// SALVAR PEÇA
// ==========================================

async function salvarPeca(event) {

    event.preventDefault();

    const id = document.getElementById("pecaId").value;

    const peca = {

        nome: document.getElementById("nome").value,

        valor: document.getElementById("valorUnitario").value,

        estoque: document.getElementById("estoque").value
    };

    try {

        let resposta;

        // EDITAR
        if (id) {

            resposta = await fetch(`/api/pecas/${id}`, {

                method: "PUT",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify(peca)
            });

        }

        // CADASTRAR
        else {

            resposta = await fetch("/api/pecas", {

                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify(peca)
            });
        }

        const texto = await resposta.text();

        console.log("STATUS:", resposta.status);
        console.log("RESPOSTA DO SERVIDOR:", texto);

        if (!resposta.ok) {

            alert(
                "Erro do servidor: " +
                resposta.status +
                "\n" +
                texto
            );

            return;
        }

        const dados = JSON.parse(texto);

        alert(dados.mensagem);

        document.getElementById("formPeca").reset();

        document.getElementById("pecaId").value = "";

        document.getElementById("tituloFormulario").textContent =
            "Cadastro de peças";

        await carregarPecas();

    } catch (erro) {

        console.error("ERRO COMPLETO:", erro);

        alert("Erro: " + erro.message);
    }
}


/* ==========================================
   EDITAR PEÇA
========================================== */

function editarPeca(id) {
    const peca = pecas.find(item => item.id_peca === id);

    if (!peca) {
        alert("Peça não encontrada.");
        return;
    }

    document.getElementById("pecaId").value = peca.id_peca;
    document.getElementById("nome").value = peca.nome;
    document.getElementById("valorUnitario").value = peca.valor;
    document.getElementById("estoque").value = peca.estoque;

    document.getElementById("tituloFormulario").textContent =
        "Editar peça";

    document.getElementById("tela-formulario").scrollIntoView({
        behavior: "smooth"
    });
}


/* ==========================================
   EXCLUIR PEÇA
========================================== */

async function excluirPeca(id) {
    const confirmar = confirm(
        "Tem certeza de que deseja excluir esta peça?"
    );

    if (!confirmar) {
        return;
    }

    try {
        const resposta = await fetch(`/api/pecas/${id}`, {
            method: "DELETE"
        });

        const dados = await resposta.json();

        if (!resposta.ok) {
            alert(dados.erro || "Não foi possível excluir a peça.");
            return;
        }

        alert(dados.mensagem);

        await carregarPecas();

    } catch (erro) {
        console.error("Erro ao excluir peça:", erro);

        alert("Não foi possível conectar ao servidor.");
    }
}

// ==========================================
// INICIAR A TELA
// ==========================================

carregarPecas();