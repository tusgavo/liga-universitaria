const express = require('express');
const router = express.Router();
const db = require('../db');
const { verificarToken, verificarAtletica, verificarAdmin } = require('../middleware/auth');

// Criar novo atleta - APENAS ATLÉTICA (da própria atlética)
router.post('/', verificarToken, verificarAtletica, (req, res) => {
    const { nome, data_nascimento, curso, semestre, modalidade, telefone, cpf, rg } = req.body;
    const atletica_id = req.usuario.atletica_id;
    
    console.log('=== CRIAR ATLETA ===');
    console.log('Dados recebidos:', { nome, data_nascimento, curso, semestre, modalidade, telefone, cpf, rg });
    
    if (!nome || !data_nascimento || !curso || !semestre || !modalidade || !telefone || !cpf || !rg) {
        return res.status(400).json({ 
            error: 'Todos os campos são obrigatórios.',
            camposFaltando: {
                nome: !nome,
                data_nascimento: !data_nascimento,
                curso: !curso,
                semestre: !semestre,
                modalidade: !modalidade,
                telefone: !telefone,
                cpf: !cpf,
                rg: !rg
            }
        });
    }

    // Converter modalidade para string se for array
    const modalidadeStr = Array.isArray(modalidade) 
        ? modalidade.join(', ') 
        : modalidade;

    console.log('Modalidade processada:', modalidadeStr);

    const query = 'INSERT INTO atletas (nome, data_nascimento, curso, semestre, modalidade, telefone, cpf, rg, atletica_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)';
    db.query(query, [nome, data_nascimento, curso, semestre, modalidadeStr, telefone, cpf, rg, atletica_id], (err, results) => {
        if (err) {
            if (err.code === 'ER_DUP_ENTRY') {
                return res.status(400).json({ error: 'CPF já cadastrado.' });
            }
            console.error('Erro ao criar atleta:', err);
            return res.status(500).send(err);
        }
        
        console.log('Atleta criado com ID:', results.insertId);
        console.log('===================');
        
        res.status(201).json({ 
            id: results.insertId, 
            nome, 
            data_nascimento,
            curso, 
            semestre,
            modalidade: modalidadeStr,
            telefone,
            cpf, 
            rg,
            atletica_id 
        });
    });
});

// Listar atletas - FILTRADO POR ATLÉTICA OU TODOS (ADMIN)
router.get('/', verificarToken, (req, res) => {
    const { tipo, atletica_id } = req.usuario;
    
    console.log('=== LISTAR ATLETAS ===');
    console.log('Tipo de usuário:', tipo);
    console.log('Atlética ID:', atletica_id);
    
    let query = `
        SELECT 
            atletas.*,
            TIMESTAMPDIFF(YEAR, atletas.data_nascimento, CURDATE()) AS idade,
            atleticas.nome AS atletica_nome,
            atleticas.sigla AS atletica_sigla
        FROM atletas
        LEFT JOIN atleticas ON atletas.atletica_id = atleticas.id
    `;
    let params = [];
    
    if (tipo === 'atletica') {
        query += ' WHERE atletas.atletica_id = ?';
        params.push(atletica_id);
        console.log('Filtrando por atlética:', atletica_id);
    } else {
        console.log('Admin: retornando todos os atletas');
    }
    
    query += ' ORDER BY atletas.nome';
    
    db.query(query, params, (err, results) => {
        if (err) {
            console.error('Erro ao buscar atletas:', err);
            return res.status(500).json({ error: 'Erro ao buscar atletas.' });
        }
        console.log(`Retornando ${results.length} atletas`);
        console.log('======================');
        res.json(results);
    });
});

// Buscar atleta por ID - APENAS DA PRÓPRIA ATLÉTICA OU ADMIN
router.get('/:id', verificarToken, (req, res) => {
    const { tipo, atletica_id } = req.usuario;
    
    let query = `
        SELECT 
            atletas.*,
            TIMESTAMPDIFF(YEAR, atletas.data_nascimento, CURDATE()) AS idade
        FROM atletas 
        WHERE atletas.id = ?
    `;
    let params = [req.params.id];
    
    if (tipo === 'atletica') {
        query += ' AND atletica_id = ?';
        params.push(atletica_id);
    }
    
    db.query(query, params, (err, results) => {
        if (err) return res.status(500).send(err);
        if (results.length === 0) {
            return res.status(404).json({ error: 'Atleta não encontrado ou você não tem permissão para visualizá-lo.' });
        }
        res.json(results[0]);
    });
});

// Atualizar atleta - APENAS DA PRÓPRIA ATLÉTICA OU ADMIN
router.put('/:id', verificarToken, (req, res) => {
    const { nome, data_nascimento, curso, semestre, modalidade, telefone, cpf, rg } = req.body;
    const { tipo, atletica_id } = req.usuario;
    
    console.log('=== ATUALIZAR ATLETA ===');
    console.log('ID do atleta:', req.params.id);
    console.log('Dados recebidos:', { nome, data_nascimento, curso, semestre, modalidade, telefone, cpf, rg });
    
    if (!nome || !data_nascimento || !curso || !semestre || !modalidade || !telefone || !cpf || !rg) {
        return res.status(400).json({ 
            error: 'Todos os campos são obrigatórios.',
            camposFaltando: {
                nome: !nome,
                data_nascimento: !data_nascimento,
                curso: !curso,
                semestre: !semestre,
                modalidade: !modalidade,
                telefone: !telefone,
                cpf: !cpf,
                rg: !rg
            }
        });
    }
    
    // Converter modalidade para string se for array
    const modalidadeStr = Array.isArray(modalidade) 
        ? modalidade.join(', ') 
        : modalidade;

    console.log('Modalidade processada:', modalidadeStr);
    
    let query = 'UPDATE atletas SET nome = ?, data_nascimento = ?, curso = ?, semestre = ?, modalidade = ?, telefone = ?, cpf = ?, rg = ? WHERE id = ?';
    let params = [nome, data_nascimento, curso, semestre, modalidadeStr, telefone, cpf, rg, req.params.id];
    
    if (tipo === 'atletica') {
        query += ' AND atletica_id = ?';
        params.push(atletica_id);
    }
    
    db.query(query, params, (err, results) => {
        if (err) {
            if (err.code === 'ER_DUP_ENTRY') {
                return res.status(400).json({ error: 'CPF já cadastrado para outro atleta.' });
            }
            console.error('Erro ao atualizar atleta:', err);
            return res.status(500).send(err);
        }
        if (results.affectedRows === 0) {
            return res.status(404).json({ error: 'Atleta não encontrado ou você não tem permissão para atualizá-lo.' });
        }
        
        console.log('Atleta atualizado com sucesso');
        console.log('========================');
        
        res.json({ 
            id: req.params.id, 
            nome, 
            data_nascimento,
            curso, 
            semestre,
            modalidade: modalidadeStr,
            telefone,
            cpf, 
            rg 
        });
    });
});

// Deletar atleta - APENAS DA PRÓPRIA ATLÉTICA OU ADMIN
router.delete('/:id', verificarToken, (req, res) => {
    const { tipo, atletica_id } = req.usuario;
    
    console.log('=== DELETAR ATLETA ===');
    console.log('ID do atleta:', req.params.id);
    
    let query = 'DELETE FROM atletas WHERE id = ?';
    let params = [req.params.id];
    
    if (tipo === 'atletica') {
        query += ' AND atletica_id = ?';
        params.push(atletica_id);
    }
    
    db.query(query, params, (err, results) => {
        if (err) {
            console.error('Erro ao deletar atleta:', err);
            return res.status(500).send(err);
        }
        if (results.affectedRows === 0) {
            return res.status(404).json({ error: 'Atleta não encontrado ou você não tem permissão para deletá-lo.' });
        }
        
        console.log('Atleta deletado com sucesso');
        console.log('======================');
        
        res.status(204).send();
    });
});

module.exports = router;