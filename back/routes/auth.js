const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const db = require('../db');

// Adicione logs para debug
router.post('/login', (req, res) => {
    const { email, senha } = req.body;
    
    console.log('=== TENTATIVA DE LOGIN ===');
    console.log('Email:', email);
    console.log('Senha recebida:', senha);

    const query = 'SELECT * FROM usuarios WHERE email = ?';
    db.query(query, [email], (err, results) => {
        if (err) {
            console.error('Erro no banco:', err);
            return res.status(500).send(err);
        }

        if (results.length === 0) {
            console.log('Usuário não encontrado');
            return res.status(401).json({ error: 'Credenciais inválidas.' });
        }

        const usuario = results[0];
        console.log('Senha no banco:', usuario.senha);

        if (senha !== usuario.senha) {
            console.log('Senha incorreta');
            return res.status(401).json({ error: 'Credenciais inválidas.' });
        }

        console.log('Login bem-sucedido!');

        // IMPORTANTE: Verifique se JWT_SECRET está definido
        const JWT_SECRET = process.env.JWT_SECRET || 'seu_secret_jwt_aqui_muito_seguro';
        
        console.log('JWT_SECRET configurado:', JWT_SECRET ? 'SIM' : 'NÃO');

        // Gerar token JWT com expiração de 24h
        const token = jwt.sign(
            { 
                id: usuario.id, 
                email: usuario.email, 
                tipo: usuario.tipo,
                atletica_id: usuario.atletica_id 
            },
            JWT_SECRET,
            { expiresIn: '24h' } // 24 horas
        );

        console.log('Token gerado:', token.substring(0, 50) + '...');
        console.log('Expira em: 24 horas');
        console.log('========================');

        res.json({
            token,
            usuario: {
                id: usuario.id,
                nome: usuario.nome,
                email: usuario.email,
                tipo: usuario.tipo,
                atletica_id: usuario.atletica_id
            }
        });
    });
});

// Rota de registro (SEM CRIPTOGRAFIA)
router.post('/registrar', (req, res) => {
    const { email, senha, tipo, atletica_id, nome } = req.body;

    console.log('=== REGISTRO DE USUÁRIO ===');
    console.log('Email:', email);
    console.log('Tipo:', tipo);
    console.log('Atlética ID:', atletica_id);

    if (!email || !senha || !tipo || !nome) {
        return res.status(400).json({ error: 'Todos os campos são obrigatórios.' });
    }

    // INSERIR SENHA DIRETAMENTE (SEM HASH)
    const query = 'INSERT INTO usuarios (email, senha, tipo, atletica_id, nome) VALUES (?, ?, ?, ?, ?)';
    db.query(query, [email, senha, tipo, atletica_id || null, nome], (err, results) => {
        if (err) {
            if (err.code === 'ER_DUP_ENTRY') {
                console.log('Email já cadastrado');
                return res.status(400).json({ error: 'Email já cadastrado.' });
            }
            console.error('Erro ao registrar:', err);
            return res.status(500).send(err);
        }

        console.log('Usuário registrado com ID:', results.insertId);
        console.log('==========================');

        res.status(201).json({ 
            id: results.insertId, 
            email, 
            tipo,
            nome,
            atletica_id 
        });
    });
});

module.exports = router;