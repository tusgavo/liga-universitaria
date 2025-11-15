const express = require('express');
const router = express.Router();
const db = require('../db');

// Criar atlética
router.post('/', (req, res) => {
  const { nome, universidade, cidade, estado, responsavel, modalidades } = req.body;

  if (!nome || !universidade || !cidade || !estado || !responsavel) {
    return res.status(400).json({ erro: 'Preencha todos os campos obrigatórios.' });
  }

  const query = `
    INSERT INTO atleticas (nome, universidade, cidade, estado, responsavel, modalidades)
    VALUES (?, ?, ?, ?, ?, ?)
  `;

  db.query(
    query,
    [nome, universidade, cidade, estado, responsavel, JSON.stringify(modalidades || [])],
    (err, result) => {
      if (err) return res.status(500).json({ erro: err });

      res.status(201).json({
        id: result.insertId,
        nome,
        universidade,
        cidade,
        estado,
        responsavel,
        modalidades: modalidades || []
      });
    }
  );
});

// Listar todas
router.get('/', (req, res) => {
  db.query('SELECT * FROM atleticas', (err, results) => {
    if (err) return res.status(500).json({ erro: err });

    const atleticas = results.map(row => ({
      ...row,
      modalidades: JSON.parse(row.modalidades)
    }));

    res.json(atleticas);
  });
});

// Buscar por ID
router.get('/:id', (req, res) => {
  db.query('SELECT * FROM atleticas WHERE id = ?', [req.params.id], (err, results) => {
    if (err) return res.status(500).json({ erro: err });

    if (results.length === 0) {
      return res.status(404).json({ erro: 'Atlética não encontrada.' });
    }

    const row = results[0];
    row.modalidades = JSON.parse(row.modalidades);

    res.json(row);
  });
});

// Atualizar
router.put('/:id', (req, res) => {
  const { nome, universidade, cidade, estado, responsavel, modalidades } = req.body;

  const query = `
    UPDATE atleticas
    SET nome=?, universidade=?, cidade=?, estado=?, responsavel=?, modalidades=?
    WHERE id=?
  `;

  db.query(
    query,
    [
      nome,
      universidade,
      cidade,
      estado,
      responsavel,
      JSON.stringify(modalidades || []),
      req.params.id
    ],
    (err) => {
      if (err) return res.status(500).json({ erro: err });

      res.json({ mensagem: 'Atlética atualizada com sucesso!' });
    }
  );
});

// Deletar
router.delete('/:id', (req, res) => {
  db.query('DELETE FROM atleticas WHERE id = ?', [req.params.id], err => {
    if (err) return res.status(500).json({ erro: err });

    res.json({ mensagem: 'Atlética removida com sucesso!' });
  });
});

module.exports = router;
