
const mysql = require('mysql2');

const conexao = mysql.createPool({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'autocare',
    port: 3306
});

module.exports = conexao.promise();
