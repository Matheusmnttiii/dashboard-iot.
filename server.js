const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors');

const app = express();
app.use(cors());

// Conecta ao banco SQLite (cria o arquivo iot_data.db na sua pasta)
const db = new sqlite3.Database('./iot_data.db');

// Cria a tabela no banco de dados
db.serialize(() => {
  db.run(`CREATE TABLE IF NOT EXISTS leituras (
    id INTEGER PRIMARY KEY AUTOINCREMENT, 
    temperatura REAL, 
    umidade REAL, 
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);
});

// 🤖 O SENSOR VIRTUAL: Gera dados falsos a cada 5 segundos e salva no banco
setInterval(() => {
  const temp = (Math.random() * (35 - 20) + 20).toFixed(2); // Temperatura entre 20 e 35 graus
  const umid = (Math.random() * (80 - 40) + 40).toFixed(2); // Umidade entre 40 e 80%
  
  db.run("INSERT INTO leituras (temperatura, umidade) VALUES (?, ?)", [temp, umid]);
  console.log(`Nova leitura salva: ${temp}°C | Umidade: ${umid}%`);
}, 5000);

// 🌐 A API: Rota que o Frontend vai chamar para pegar os dados
app.get('/api/dados', (req, res) => {
  // Pega as últimas 15 leituras do banco
  db.all("SELECT * FROM leituras ORDER BY id DESC LIMIT 15", [], (err, rows) => {
    if (err) return res.status(500).send(err.message);
    res.json(rows.reverse()); // Inverte para o gráfico ficar na ordem certa do tempo
  });
});

// Liga o servidor
app.listen(3000, () => {
  console.log('🚀 Servidor Backend rodando na porta 3000!');
});