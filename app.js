
const express = require("express");
const app = express();
const conexao = require("./database");

app.set("view engine", "ejs");
app.use(express.static("public"));
app.use(express.json());

// Páginas do AutoCare
app.get("/", (req, res) => {
    res.render("index");
});

app.get("/ordem", (req, res) => {
    res.render("ordem");
});

app.get("/pecas", (req, res) => {
    res.render("pecas");
});

app.get("/veiculo", (req, res) => {
    res.render("veiculo");
});

// API: consultar clientes
app.get("/api/clientes", async (req, res) => {
    try {
        const [clientes] = await conexao.query(
            "SELECT id_usuario, nome, cpf, telefone, endereco, email FROM cliente"
        );

        res.json(clientes);
    } catch (erro) {
        console.error("Erro ao consultar clientes:", erro.message);
        res.status(500).json({
            erro: "Não foi possível consultar os clientes."
        });
    }
});

 // API: cadastrar cliente
app.post("/api/clientes", async (req, res) => {
    try {
        const { nome, cpf, telefone, email, endereco } = req.body;

        // Verificar se todos os campos foram preenchidos
        const campos = [nome, cpf, telefone, email, endereco];

        if (campos.some(campo =>
            typeof campo !== "string" || !campo.trim()
        )) {
            return res.status(400).json({
                erro: "Preencha todos os campos do cliente."
            });
        }

        // Manter somente os números do CPF
        const cpfLimpo = cpf.replace(/\D/g, "");

        if (cpfLimpo.length !== 11) {
            return res.status(400).json({
                erro: "O CPF deve conter 11 números."
            });
        }

        // Verificar se o CPF já está cadastrado
        const [existentes] = await conexao.query(
            "SELECT id_usuario FROM cliente WHERE cpf = ?",
            [cpfLimpo]
        );

        if (existentes.length > 0) {
            return res.status(409).json({
                erro: "Já existe um cliente cadastrado com esse CPF."
            });
        }

        // Inserir o cliente no banco de dados
        const [resultado] = await conexao.query(
            `INSERT INTO cliente
            (nome, cpf, telefone, endereco, email)
            VALUES (?, ?, ?, ?, ?)`,
            [
                nome.trim(),
                cpfLimpo,
                telefone.trim(),
                endereco.trim(),
                email.trim()
            ]
        );

        res.status(201).json({
            mensagem: "Cliente cadastrado com sucesso!",
            id: resultado.insertId
        });

    } catch (erro) {
        console.error("Erro ao cadastrar cliente:", erro.message);

        res.status(500).json({
            erro: "Não foi possível cadastrar o cliente."
        });
    }
});

 // API: editar cliente
app.put("/api/clientes/:id", async (req, res) => {
    try {
        const id = Number(req.params.id);
        const { nome, cpf, telefone, email, endereco } = req.body;

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                erro: "ID de cliente inválido."
            });
        }

        const campos = [nome, cpf, telefone, email, endereco];

        if (campos.some(campo =>
            typeof campo !== "string" || !campo.trim()
        )) {
            return res.status(400).json({
                erro: "Preencha todos os campos do cliente."
            });
        }

        const cpfLimpo = cpf.replace(/\D/g, "");

        if (cpfLimpo.length !== 11) {
            return res.status(400).json({
                erro: "O CPF deve conter 11 números."
            });
        }

        // Verificar se o CPF pertence a outro cliente
        const [existentes] = await conexao.query(
            "SELECT id_usuario FROM cliente WHERE cpf = ? AND id_usuario <> ?",
            [cpfLimpo, id]
        );

        if (existentes.length > 0) {
            return res.status(409).json({
                erro: "Esse CPF já está cadastrado para outro cliente."
            });
        }

        const [resultado] = await conexao.query(
            `UPDATE cliente
             SET nome = ?, cpf = ?, telefone = ?, endereco = ?, email = ?
             WHERE id_usuario = ?`,
            [
                nome.trim(),
                cpfLimpo,
                telefone.trim(),
                endereco.trim(),
                email.trim(),
                id
            ]
        );

        if (resultado.affectedRows === 0) {
            const [clientes] = await conexao.query(
                "SELECT id_usuario FROM cliente WHERE id_usuario = ?",
                [id]
            );

            if (clientes.length === 0) {
                return res.status(404).json({
                    erro: "Cliente não encontrado."
                });
            }
        }

        res.json({
            mensagem: "Cliente atualizado com sucesso!"
        });

    } catch (erro) {
        console.error("Erro ao editar cliente:", erro.message);

        res.status(500).json({
            erro: "Não foi possível editar o cliente."
        });
    }
});
// API: excluir cliente
app.delete("/api/clientes/:id", async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                erro: "ID de cliente inválido."
            });
        }

        const [resultado] = await conexao.query(
            "DELETE FROM cliente WHERE id_usuario = ?",
            [id]
        );

        if (resultado.affectedRows === 0) {
            return res.status(404).json({
                erro: "Cliente não encontrado."
            });
        }

        res.json({
            mensagem: "Cliente excluído com sucesso!"
        });

    } catch (erro) {
        console.error("Erro ao excluir cliente:", erro.message);

        res.status(500).json({
            erro: "Não foi possível excluir o cliente."
        });
    }
});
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
// API: consultar veículos
// ==========================================

app.get("/api/veiculos", async (req, res) => {
    try {

        const [veiculos] = await conexao.query(`
            SELECT
                v.id_veiculo,
                v.id_usuario,
                v.marca,
                v.modelo,
                v.ano_fabricacao,
                v.placa,
                c.nome AS cliente
            FROM veiculo v
            INNER JOIN cliente c
                ON v.id_usuario = c.id_usuario
        `);

        res.json(veiculos);

    } catch (erro) {

        console.error("Erro ao consultar veículos:", erro.message);

        res.status(500).json({
            erro: "Não foi possível consultar os veículos."
        });
    }
});

// ==========================================
// API: cadastrar veículo
// ==========================================

app.post("/api/veiculos", async (req, res) => {
    try {

        const {
            placa,
            marca,
            modelo,
            ano_fabricacao,
            id_usuario
        } = req.body;

        const [resultado] = await conexao.query(
            `INSERT INTO veiculo
            (placa, marca, modelo, ano_fabricacao, id_usuario)
            VALUES (?, ?, ?, ?, ?)`,
            [
                placa,
                marca,
                modelo,
                ano_fabricacao,
                id_usuario
            ]
        );

        res.status(201).json({
            mensagem: "Veículo cadastrado com sucesso!",
            id_veiculo: resultado.insertId
        });

    } catch (erro) {

        console.error("Erro ao cadastrar veículo:", erro.message);

        res.status(500).json({
            erro: "Não foi possível cadastrar o veículo."
        });
    }
});
// ==========================================
// API: editar veículo
// ==========================================

app.put("/api/veiculos/:id", async (req, res) => {
    try {

        const id = req.params.id;

        const {
            placa,
            marca,
            modelo,
            ano_fabricacao,
            id_usuario
        } = req.body;

        await conexao.query(
            `UPDATE veiculo
             SET placa = ?,
                 marca = ?,
                 modelo = ?,
                 ano_fabricacao = ?,
                 id_usuario = ?
             WHERE id_veiculo = ?`,
            [
                placa,
                marca,
                modelo,
                ano_fabricacao,
                id_usuario,
                id
            ]
        );

        res.json({
            mensagem: "Veículo atualizado com sucesso!"
        });

    } catch (erro) {

        console.error("Erro ao editar veículo:", erro.message);

        res.status(500).json({
            erro: "Não foi possível editar o veículo."
        });
    }
});
// ==========================================
// API: excluir veículo
// ==========================================

app.delete("/api/veiculos/:id", async (req, res) => {
    try {

        const id = req.params.id;

        await conexao.query(
            `DELETE FROM veiculo
             WHERE id_veiculo = ?`,
            [id]
        );

        res.json({
            mensagem: "Veículo excluído com sucesso!"
        });

  } catch (erro) {

    console.error("Erro ao excluir veículo:", erro.message);

    if (erro.code === "ER_ROW_IS_REFERENCED_2") {

        return res.status(400).json({
            erro: "Não é possível excluir este veículo porque ele possui uma Ordem de Serviço vinculada."
        });
    }

    res.status(500).json({
        erro: "Não foi possível excluir o veículo."
    });
}
});
// ==========================================
// API: consultar peças
// ==========================================

app.get("/api/pecas", async (req, res) => {
    try {

        const [pecas] = await conexao.query(`
            SELECT
                id_peca,
                nome,
                valor,
                estoque
            FROM peca
        `);

        res.json(pecas);

    } catch (erro) {

        console.error("Erro ao consultar peças:", erro.message);

        res.status(500).json({
            erro: "Não foi possível consultar as peças."
        });
    }
});
// ==========================================
// API: cadastrar peça
// ==========================================

app.post("/api/pecas", async (req, res) => {

    try {

        const { nome, valor, estoque } = req.body;

        // Verificar se todos os campos foram preenchidos
        if (!nome || valor === undefined || estoque === undefined) {

            return res.status(400).json({
                erro: "Preencha todos os campos da peça."
            });
        }

        // Inserir a peça no banco de dados
        const [resultado] = await conexao.query(
            `INSERT INTO peca
             (nome, valor, estoque)
             VALUES (?, ?, ?)`,
            [
                nome.trim(),
                valor,
                estoque
            ]
        );

        res.status(201).json({
            mensagem: "Peça cadastrada com sucesso!",
            id_peca: resultado.insertId
        });

    } catch (erro) {

        console.error("Erro ao cadastrar peça:", erro.message);

        res.status(500).json({
            erro: "Não foi possível cadastrar a peça."
        });
    }
});

/* ==========================================
   API: consultar todas as peças
========================================== */




/* ==========================================
   API: editar peça
========================================== */

app.put("/api/pecas/:id", async (req, res) => {
    try {
        const { id } = req.params;
        const { nome, valor, estoque } = req.body;

        if (
            !nome?.trim() ||
            valor === undefined ||
            valor === "" ||
            estoque === undefined ||
            estoque === ""
        ) {
            return res.status(400).json({
                erro: "Preencha todos os campos da peça."
            });
        }

        const [resultado] = await conexao.query(
            `UPDATE peca
             SET nome = ?, valor = ?, estoque = ?
             WHERE id_peca = ?`,
            [nome.trim(), valor, estoque, id]
        );

        if (resultado.affectedRows === 0) {
            return res.status(404).json({
                erro: "Peça não encontrada."
            });
        }

        res.json({
            mensagem: "Peça atualizada com sucesso!"
        });

    } catch (erro) {
        console.error("Erro ao editar peça:", erro.message);

        res.status(500).json({
            erro: "Não foi possível editar a peça."
        });
    }
});


/* ==========================================
   API: excluir peça
========================================== */

app.delete("/api/pecas/:id", async (req, res) => {
    try {
        const { id } = req.params;

        const [resultado] = await conexao.query(
            "DELETE FROM peca WHERE id_peca = ?",
            [id]
        );

        if (resultado.affectedRows === 0) {
            return res.status(404).json({
                erro: "Peça não encontrada."
            });
        }

        res.json({
            mensagem: "Peça excluída com sucesso!"
        });

    } catch (erro) {
        console.error("Erro ao excluir peça:", erro.message);

        if (erro.code === "ER_ROW_IS_REFERENCED_2") {
            return res.status(409).json({
                erro: "Esta peça está vinculada a uma ordem de serviço e não pode ser excluída."
            });
        }

        res.status(500).json({
            erro: "Não foi possível excluir a peça."
        });
    }
});

/* ==========================================
   API: CONSULTAR ORDENS DE SERVIÇO
========================================== */

app.get("/api/ordens", async (req, res) => {
    try {
        const [ordens] = await conexao.query(`
            SELECT
                os.id_ordem,
                os.id_veiculo,
                os.descricao,
                os.data_abertura,
                os.data_fechamento,
                os.status,
                os.valor_total,
                v.id_usuario,
                v.marca,
                v.modelo,
                v.placa,
                c.nome AS cliente
            FROM ordem_servico os
            INNER JOIN veiculo v
                ON os.id_veiculo = v.id_veiculo
            INNER JOIN cliente c
                ON v.id_usuario = c.id_usuario
            ORDER BY os.id_ordem DESC
        `);

        for (const ordem of ordens) {
            const [pecas] = await conexao.query(`
                SELECT
                    p.id_peca,
                    p.nome,
                    p.valor,
                    p.estoque
                FROM utiliza u
                INNER JOIN peca p
                    ON u.id_peca = p.id_peca
                WHERE u.id_ordem = ?
            `, [ordem.id_ordem]);

            ordem.pecas = pecas;
        }

        res.json(ordens);

    } catch (erro) {
        console.error("Erro ao consultar ordens:", erro.message);
        res.status(500).json({
            erro: "Não foi possível consultar as ordens."
        });
    }
});


/* ==========================================
   API: CADASTRAR ORDEM DE SERVIÇO
========================================== */

app.post("/api/ordens", async (req, res) => {
    const conexaoTransacao = await conexao.getConnection();

    try {
        const {
            id_veiculo,
            descricao,
            data_abertura,
            status,
            pecas
        } = req.body;

        if (
            !id_veiculo ||
            !descricao?.trim() ||
            !data_abertura ||
            !["Aberta", "Concluída"].includes(status) ||
            !Array.isArray(pecas)
        ) {
            return res.status(400).json({
                erro: "Preencha os campos obrigatórios da ordem."
            });
        }

        const idsPecas = pecas.map(p => Number(p.id_peca));

        if (
            idsPecas.some(id => !Number.isInteger(id) || id <= 0) ||
            new Set(idsPecas).size !== idsPecas.length
        ) {
            return res.status(400).json({
                erro: "A lista de peças é inválida ou contém duplicatas."
            });
        }

        await conexaoTransacao.beginTransaction();

        const [veiculos] = await conexaoTransacao.query(
            "SELECT id_veiculo FROM veiculo WHERE id_veiculo = ?",
            [id_veiculo]
        );

        if (veiculos.length === 0) {
            await conexaoTransacao.rollback();
            return res.status(400).json({
                erro: "O veículo selecionado não existe."
            });
        }

        let valorTotal = 0;

        if (idsPecas.length > 0) {
            const [pecasBanco] = await conexaoTransacao.query(
                "SELECT id_peca, valor FROM peca WHERE id_peca IN (?)",
                [idsPecas]
            );

            if (pecasBanco.length !== idsPecas.length) {
                await conexaoTransacao.rollback();
                return res.status(400).json({
                    erro: "Uma ou mais peças não existem."
                });
            }

            valorTotal = pecasBanco.reduce(
                (total, peca) => total + Number(peca.valor),
                0
            );
        }

        const dataFechamento =
            status === "Concluída" ? data_abertura : null;

        const [resultado] = await conexaoTransacao.query(`
            INSERT INTO ordem_servico
                (id_veiculo, descricao, data_abertura,
                 data_fechamento, status, valor_total)
            VALUES (?, ?, ?, ?, ?, ?)
        `, [
            id_veiculo,
            descricao.trim(),
            data_abertura,
            dataFechamento,
            status,
            valorTotal
        ]);

        const idOrdem = resultado.insertId;

        for (const idPeca of idsPecas) {
            await conexaoTransacao.query(`
                INSERT INTO utiliza (id_peca, id_ordem)
                VALUES (?, ?)
            `, [idPeca, idOrdem]);
        }

        await conexaoTransacao.commit();

        res.status(201).json({
            mensagem: "Ordem de serviço cadastrada com sucesso!",
            id_ordem: idOrdem,
            valor_total: valorTotal
        });

    } catch (erro) {
        await conexaoTransacao.rollback();

        console.error("Erro ao cadastrar ordem:", erro.message);

        res.status(500).json({
            erro: "Não foi possível cadastrar a ordem."
        });

    } finally {
        conexaoTransacao.release();
    }
});


/* ==========================================
   API: EDITAR ORDEM DE SERVIÇO
========================================== */

app.put("/api/ordens/:id", async (req, res) => {
    const conexaoTransacao = await conexao.getConnection();

    try {
        const { id } = req.params;
        const {
            id_veiculo,
            descricao,
            data_abertura,
            status,
            pecas
        } = req.body;

        if (
            !Number.isInteger(Number(id)) ||
            Number(id) <= 0 ||
            !id_veiculo ||
            !descricao?.trim() ||
            !data_abertura ||
            !["Aberta", "Concluída"].includes(status) ||
            !Array.isArray(pecas)
        ) {
            return res.status(400).json({
                erro: "Dados inválidos para editar a ordem."
            });
        }

        const idsPecas = pecas.map(p => Number(p.id_peca));

        if (
            idsPecas.some(p => !Number.isInteger(p) || p <= 0) ||
            new Set(idsPecas).size !== idsPecas.length
        ) {
            return res.status(400).json({
                erro: "A lista de peças é inválida ou contém duplicatas."
            });
        }

        await conexaoTransacao.beginTransaction();

        const [ordens] = await conexaoTransacao.query(
            "SELECT id_ordem FROM ordem_servico WHERE id_ordem = ?",
            [id]
        );

        if (ordens.length === 0) {
            await conexaoTransacao.rollback();
            return res.status(404).json({
                erro: "Ordem de serviço não encontrada."
            });
        }

        const [veiculos] = await conexaoTransacao.query(
            "SELECT id_veiculo FROM veiculo WHERE id_veiculo = ?",
            [id_veiculo]
        );

        if (veiculos.length === 0) {
            await conexaoTransacao.rollback();
            return res.status(400).json({
                erro: "O veículo selecionado não existe."
            });
        }

        let valorTotal = 0;

        if (idsPecas.length > 0) {
            const [pecasBanco] = await conexaoTransacao.query(
                "SELECT id_peca, valor FROM peca WHERE id_peca IN (?)",
                [idsPecas]
            );

            if (pecasBanco.length !== idsPecas.length) {
                await conexaoTransacao.rollback();
                return res.status(400).json({
                    erro: "Uma ou mais peças não existem."
                });
            }

            valorTotal = pecasBanco.reduce(
                (total, peca) => total + Number(peca.valor),
                0
            );
        }

        const dataFechamento =
            status === "Concluída" ? data_abertura : null;

        await conexaoTransacao.query(`
            UPDATE ordem_servico
            SET id_veiculo = ?,
                descricao = ?,
                data_abertura = ?,
                data_fechamento = ?,
                status = ?,
                valor_total = ?
            WHERE id_ordem = ?
        `, [
            id_veiculo,
            descricao.trim(),
            data_abertura,
            dataFechamento,
            status,
            valorTotal,
            id
        ]);

        await conexaoTransacao.query(
            "DELETE FROM utiliza WHERE id_ordem = ?",
            [id]
        );

        for (const idPeca of idsPecas) {
            await conexaoTransacao.query(`
                INSERT INTO utiliza (id_peca, id_ordem)
                VALUES (?, ?)
            `, [idPeca, id]);
        }

        await conexaoTransacao.commit();

        res.json({
            mensagem: "Ordem de serviço atualizada com sucesso!",
            valor_total: valorTotal
        });

    } catch (erro) {
        await conexaoTransacao.rollback();

        console.error("Erro ao editar ordem:", erro.message);

        res.status(500).json({
            erro: "Não foi possível editar a ordem."
        });

    } finally {
        conexaoTransacao.release();
    }
});


/* ==========================================
   API: EXCLUIR ORDEM DE SERVIÇO
========================================== */

app.delete("/api/ordens/:id", async (req, res) => {
    const conexaoTransacao = await conexao.getConnection();

    try {
        const { id } = req.params;

        await conexaoTransacao.beginTransaction();

        const [ordens] = await conexaoTransacao.query(
            "SELECT id_ordem FROM ordem_servico WHERE id_ordem = ?",
            [id]
        );

        if (ordens.length === 0) {
            await conexaoTransacao.rollback();
            return res.status(404).json({
                erro: "Ordem de serviço não encontrada."
            });
        }

        await conexaoTransacao.query(
            "DELETE FROM utiliza WHERE id_ordem = ?",
            [id]
        );

        await conexaoTransacao.query(
            "DELETE FROM ordem_servico WHERE id_ordem = ?",
            [id]
        );

        await conexaoTransacao.commit();

        res.json({
            mensagem: "Ordem de serviço excluída com sucesso!"
        });

    } catch (erro) {
        await conexaoTransacao.rollback();

        console.error("Erro ao excluir ordem:", erro.message);

        res.status(500).json({
            erro: "Não foi possível excluir a ordem."
        });

    } finally {
        conexaoTransacao.release();
    }
});

console.log("ROTA POST /api/pecas CARREGADA");
app.listen(3000, "0.0.0.0", () => {
    console.log("Servidor rodando na porta 3000");
});
