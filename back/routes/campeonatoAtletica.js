const express = require('express');
const router = express.Router();
const db = require('../db');
const { verificarToken, verificarAdmin } = require('../middleware/auth');

// Adicionar atléticas a um campeonato - APENAS ADMIN
router.post('/', verificarToken, verificarAdmin, (req, res) => {
    const { campeonato_id, atletica_ids } = req.body;

    if (!Array.isArray(atletica_ids) || atletica_ids.length === 0) {
        return res.status(400).json({ error: 'Forneça uma lista de IDs de atléticas.' });
    }

    const checkQuery = 'SELECT id FROM atleticas WHERE id IN (?)';
    db.query(checkQuery, [atletica_ids], (err, results) => {
        if (err) return res.status(500).send(err);
        if (results.length !== atletica_ids.length) {
            return res.status(400).json({ error: 'Uma ou mais atléticas não existem.' });
        }

        const values = atletica_ids.map(atletica_id => [campeonato_id, atletica_id]);
        const insertQuery = 'INSERT INTO campeonato_atletica (campeonato_id, atletica_id) VALUES ?';
        db.query(insertQuery, [values], (err2) => {
            if (err2) return res.status(500).send(err2);
            res.status(201).json({ message: 'Atléticas adicionadas ao campeonato com sucesso.' });
        });
    });
});

module.exports = router;