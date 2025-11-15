const express = require('express');
const router = express.Router();
const db = require('../db'); // Adicione esta linha para importar a conexão

// Criar novo campeonato
router.post('/', (req, res) => {
    const { nome, modalidade, local, dataInicio, dataFim, participantes } = req.body; // Adicione participantes
    const query = 'INSERT INTO campeonatos (nome, modalidade, local, dataInicio, dataFim, participantes) VALUES (?, ?, ?, ?, ?, ?)';
    db.query(query, [nome, modalidade, local, dataInicio, dataFim, participantes], (err, results) => {
        if (err) return res.status(500).send(err);
        res.status(201).json({ id: results.insertId, nome, modalidade, local, dataInicio, dataFim, participantes }); // Adicione participantes
    });
});

// Listar todos os campeonatos
router.get('/', (req, res) => {
    db.query('SELECT * FROM campeonatos', (err, results) => {
        if (err) return res.status(500).send(err);
        res.json(results);
    });
});

// Buscar campeonato por ID
router.get('/:id', (req, res) => {
    const query = 'SELECT * FROM campeonatos WHERE id = ?';
    db.query(query, [req.params.id], (err, results) => {
        if (err) return res.status(500).send(err);
        if (results.length === 0) return res.status(404).send('Campeonato não encontrado.');
        res.json(results[0]);
    });
});

// Atualizar campeonato
router.put('/:id', (req, res) => {
    const { nome, modalidade, local, dataInicio, dataFim, participantes } = req.body; // Adicione participantes
    const query = 'UPDATE campeonatos SET nome = ?, modalidade = ?, local = ?, dataInicio = ?, dataFim = ?, participantes = ? WHERE id = ?';
    db.query(query, [nome, modalidade, local, dataInicio, dataFim, participantes, req.params.id], (err, results) => {
        if (err) return res.status(500).send(err);
        if (results.affectedRows === 0) return res.status(404).send('Campeonato não encontrado.');
        res.json({ id: req.params.id, nome, modalidade, local, dataInicio, dataFim, participantes }); // Adicione participantes
    });
});

// Deletar campeonato
router.delete('/:id', (req, res) => {
    const query = 'DELETE FROM campeonatos WHERE id = ?';
    db.query(query, [req.params.id], (err, results) => {
        if (err) return res.status(500).send(err);
        if (results.affectedRows === 0) return res.status(404).send('Campeonato não encontrado.');
        res.status(204).send();
    });
});

module.exports = router;