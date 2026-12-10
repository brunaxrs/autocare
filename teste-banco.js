
const conexao = require('./database');

async function testarConexao() {
    try {
        const [resultado] = await conexao.query('SELECT 1 AS teste');

        console.log('Conexão com o banco autocare realizada com sucesso!');
        console.log(resultado);

    } catch (erro) {
        console.error('Erro ao conectar com o banco:', erro.message);

    } finally {
        await conexao.end();
    }
}

testarConexao();
