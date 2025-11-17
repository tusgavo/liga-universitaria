const express = require('express');
const router = express.Router();
const db = require('../db');
const { verificarToken, verificarAdmin } = require('../middleware/auth');

// Criar novo campeonato - APENAS ADMIN
router.post('/', verificarToken, verificarAdmin, (req, res) => {
    const { nome, modalidade, local, dataInicio, dataFim, participantes } = req.body;
    const query = 'INSERT INTO campeonatos (nome, modalidade, local, dataInicio, dataFim, participantes) VALUES (?, ?, ?, ?, ?, ?)';
    db.query(query, [nome, modalidade, local, dataInicio, dataFim, participantes], (err, results) => {
        if (err) return res.status(500).send(err);
        res.status(201).json({ id: results.insertId, nome, modalidade, local, dataInicio, dataFim, participantes });
    });
});

// Listar todos os campeonatos - PÚBLICO
router.get('/', (req, res) => {
    db.query('SELECT * FROM campeonatos', (err, results) => {
        if (err) return res.status(500).send(err);
        res.json(results);
    });
});

// Buscar campeonato por ID - PÚBLICO
router.get('/:id', (req, res) => {
    const query = `
        SELECT 
            c.*,
            GROUP_CONCAT(ca.atletica_id) as atleticasIds
        FROM campeonatos c
        LEFT JOIN campeonato_atletica ca ON c.id = ca.campeonato_id
        WHERE c.id = ?
        GROUP BY c.id
    `;
    
    db.query(query, [req.params.id], (err, results) => {
        if (err) {
            console.error('Erro ao buscar campeonato:', err);
            return res.status(500).send(err);
        }
        if (results.length === 0) {
            return res.status(404).send('Campeonato não encontrado.');
        }
        
        const campeonato = results[0];
        
        if (campeonato.atleticasIds) {
            campeonato.atleticasIds = campeonato.atleticasIds.split(',').map(id => parseInt(id, 10));
        } else {
            campeonato.atleticasIds = [];
        }
                
        res.json(campeonato);
    });
});

// Atualizar campeonato - APENAS ADMIN
router.put('/:id', verificarToken, verificarAdmin, (req, res) => {
    const { nome, modalidade, local, dataInicio, dataFim, participantes } = req.body;
    const query = 'UPDATE campeonatos SET nome = ?, modalidade = ?, local = ?, dataInicio = ?, dataFim = ?, participantes = ? WHERE id = ?';
    db.query(query, [nome, modalidade, local, dataInicio, dataFim, participantes, req.params.id], (err, results) => {
        if (err) return res.status(500).send(err);
        if (results.affectedRows === 0) return res.status(404).send('Campeonato não encontrado.');
        res.json({ id: req.params.id, nome, modalidade, local, dataInicio, dataFim, participantes });
    });
});

// Deletar campeonato - APENAS ADMIN
router.delete('/:id', verificarToken, verificarAdmin, (req, res) => {
    const query = 'DELETE FROM campeonatos WHERE id = ?';
    db.query(query, [req.params.id], (err, results) => {
        if (err) return res.status(500).send(err);
        if (results.affectedRows === 0) return res.status(404).send('Campeonato não encontrado.');
        res.status(204).send();
    });
});

module.exports = router;