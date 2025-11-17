const express = require('express');
const router = express.Router();
const db = require('../db');
const path = require('path');
const multer = require('multer');
// REMOVER: const bcrypt = require('bcryptjs');
const { verificarToken, verificarAdmin } = require('../middleware/auth');

// Storage para logos de atléticas
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '..', 'uploads', 'atleticas'));
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname || '');
    cb(null, `${Date.now()}${ext}`);
  },
});

const fileFilter = (req, file, cb) => {
  if (!file.mimetype || !file.mimetype.startsWith('image/')) {
    return cb(new Error('Arquivo de imagem inválido'), false);
  }
  cb(null, true);
};

const upload = multer({ storage, fileFilter });

// Criar nova atlética - APENAS ADMIN (com criação automática de usuário)
router.post('/', verificarToken, verificarAdmin, async (req, res) => {
    console.log('=== CRIAR ATLÉTICA ===');
    console.log('Body completo:', JSON.stringify(req.body, null, 2));
    
    const { 
        nome, 
        sigla, 
        instituicao,
        estado,
        cidade,
        dataFundacao, 
        cores, 
        logoUrl, 
        modalidades, 
        usuario 
    } = req.body;
    
    // Validação - campos da atlética
    if (!nome || !sigla || !instituicao || !estado || !cidade || !dataFundacao || !cores) {
        console.log('ERRO: Campos da atlética faltando');
        return res.status(400).json({ 
            error: 'Todos os campos da atlética são obrigatórios.',
            camposFaltando: {
                nome: !nome,
                sigla: !sigla,
                instituicao: !instituicao,
                estado: !estado,
                cidade: !cidade,
                dataFundacao: !dataFundacao,
                cores: !cores
            }
        });
    }
    
    // Validação - campos do usuário
    if (!usuario || !usuario.nome || !usuario.email || !usuario.senha) {
        console.log('ERRO: Campos do usuário faltando');
        return res.status(400).json({ 
            error: 'Todos os campos do usuário são obrigatórios.',
            camposFaltando: {
                'usuario.nome': !usuario?.nome,
                'usuario.email': !usuario?.email,
                'usuario.senha': !usuario?.senha
            }
        });
    }

    try {
        // 1. Verificar se o email já existe
        const checkEmailQuery = 'SELECT id FROM usuarios WHERE email = ?';
        db.query(checkEmailQuery, [usuario.email], async (err, results) => {
            if (err) {
                console.error('Erro ao verificar email:', err);
                return res.status(500).send(err);
            }
            
            if (results.length > 0) {
                return res.status(400).json({ error: 'Email já cadastrado.' });
            }

            // 2. Criar a atlética
            const insertAtleticaQuery = `
                INSERT INTO atleticas 
                (nome, sigla, universidade, estado, cidade, dataFundacao, cores, logo, modalidades, responsavel) 
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            `;
            
            const modalidadesStr = typeof modalidades === 'string' 
                ? modalidades 
                : Array.isArray(modalidades) 
                    ? modalidades.join(', ') 
                    : '';
            
            db.query(insertAtleticaQuery, [
                nome,
                sigla,
                instituicao,
                estado,
                cidade,
                dataFundacao,
                cores,
                logoUrl || null,
                modalidadesStr,
                usuario.nome
            ], (err, results) => {
                if (err) {
                    console.error('Erro ao inserir atlética:', err);
                    return res.status(500).json({ error: 'Erro ao criar atlética.', details: err.message });
                }
                
                const atletica_id = results.insertId;
                console.log('Atlética criada com ID:', atletica_id);

                // 3. SENHA SEM CRIPTOGRAFIA
                const senha = usuario.senha; // Senha em texto plano

                // 4. Criar o usuário para a atlética
                const insertUsuarioQuery = 'INSERT INTO usuarios (email, senha, tipo, atletica_id, nome) VALUES (?, ?, ?, ?, ?)';
                db.query(insertUsuarioQuery, [usuario.email, senha, 'atletica', atletica_id, usuario.nome], (err, userResults) => {
                    if (err) {
                        console.error('Erro ao criar usuário:', err);
                        db.query('DELETE FROM atleticas WHERE id = ?', [atletica_id]);
                        return res.status(500).json({ error: 'Erro ao criar usuário da atlética.', details: err.message });
                    }

                    console.log('Usuário criado com ID:', userResults.insertId);
                    console.log('======================');

                    res.status(201).json({ 
                        atletica: {
                            id: atletica_id, 
                            nome, 
                            sigla,
                            instituicao,
                            estado,
                            cidade,
                            dataFundacao,
                            cores,
                            logoUrl: logoUrl || null,
                            modalidades: modalidadesStr
                        },
                        usuario: {
                            id: userResults.insertId,
                            nome: usuario.nome,
                            email: usuario.email,
                            tipo: 'atletica'
                        },
                        message: 'Atlética e usuário criados com sucesso!'
                    });
                });
            });
        });
    } catch (error) {
        console.error('Erro ao criar atlética:', error);
        res.status(500).json({ error: 'Erro ao processar criação da atlética.' });
    }
});

// Listar todas as atléticas - PÚBLICO
router.get('/', (req, res) => {
    db.query('SELECT * FROM atleticas', (err, results) => {
        if (err) return res.status(500).send(err);
        
        // Mapeia universidade -> instituicao para o frontend
        results = results.map(atletica => ({
            id: atletica.id,
            nome: atletica.nome,
            sigla: atletica.sigla,
            instituicao: atletica.universidade,
            estado: atletica.estado,
            cidade: atletica.cidade,
            dataFundacao: atletica.dataFundacao,
            cores: atletica.cores,
            logoUrl: atletica.logo,
            modalidades: atletica.modalidades || '',
            responsavel: atletica.responsavel
        }));
        
        res.json(results);
    });
});

// Buscar atlética por ID - PÚBLICO
router.get('/:id', (req, res) => {
    const query = 'SELECT * FROM atleticas WHERE id = ?';
    db.query(query, [req.params.id], (err, results) => {
        if (err) return res.status(500).send(err);
        if (results.length === 0) return res.status(404).send('Atlética não encontrada.');
        
        const atletica = results[0];
        
        // Mapeia para o formato do frontend
        res.json({
            id: atletica.id,
            nome: atletica.nome,
            sigla: atletica.sigla,
            instituicao: atletica.universidade,
            estado: atletica.estado,
            cidade: atletica.cidade,
            dataFundacao: atletica.dataFundacao,
            cores: atletica.cores,
            logoUrl: atletica.logo,
            modalidades: atletica.modalidades || '',
            responsavel: atletica.responsavel
        });
    });
});

// Atualizar atlética - APENAS ADMIN
router.put('/:id', verificarToken, verificarAdmin, (req, res) => {
    console.log('=== ATUALIZAR ATLÉTICA ===');
    console.log('ID:', req.params.id);
    console.log('Body completo:', JSON.stringify(req.body, null, 2));
    
    const { 
        nome, 
        sigla, 
        instituicao,
        estado,
        cidade,
        dataFundacao, 
        cores, 
        logoUrl, 
        modalidades 
    } = req.body;
    
    console.log('Campos extraídos:', { nome, sigla, instituicao, estado, cidade, dataFundacao, cores, logoUrl, modalidades });
    
    // Validação
    if (!nome || !instituicao || !estado || !cidade || !cores) {
        console.log('ERRO: Campos obrigatórios faltando');
        return res.status(400).json({ 
            error: 'Nome, instituição, estado, cidade e cores são obrigatórios.',
            camposFaltando: {
                nome: !nome,
                instituicao: !instituicao,
                estado: !estado,
                cidade: !cidade,
                cores: !cores
            }
        });
    }
    
    // modalidades pode ser string ou array
    const modalidadesStr = typeof modalidades === 'string' 
        ? modalidades 
        : Array.isArray(modalidades) 
            ? modalidades.join(', ') 
            : '';
    
    // Atualiza TODOS os campos
    const query = `
        UPDATE atleticas 
        SET nome = ?, sigla = ?, universidade = ?, estado = ?, cidade = ?, dataFundacao = ?, cores = ?, logo = ?, modalidades = ?
        WHERE id = ?
    `;
    
    db.query(query, [
        nome, 
        sigla, 
        instituicao, 
        estado,
        cidade,
        dataFundacao, 
        cores, 
        logoUrl || null, 
        modalidadesStr, 
        req.params.id
    ], (err, results) => {
        if (err) {
            console.error('Erro ao atualizar atlética:', err);
            return res.status(500).json({ error: 'Erro ao atualizar atlética.', details: err.message });
        }
        if (results.affectedRows === 0) {
            return res.status(404).send('Atlética não encontrada.');
        }
        
        console.log('Atlética atualizada com sucesso');
        console.log('==========================');
        
        res.json({ 
            id: req.params.id, 
            nome,
            sigla,
            instituicao,
            estado,
            cidade,
            dataFundacao,
            cores,
            logoUrl: logoUrl || null,
            modalidades: modalidadesStr
        });
    });
});

// Deletar atlética - APENAS ADMIN
router.delete('/:id', verificarToken, verificarAdmin, (req, res) => {
    const query = 'DELETE FROM atleticas WHERE id = ?';
    db.query(query, [req.params.id], (err, results) => {
        if (err) return res.status(500).send(err);
        if (results.affectedRows === 0) return res.status(404).send('Atlética não encontrada.');
        res.status(204).send();
    });
});

// Atualizar logo - ADMIN ou PRÓPRIA ATLÉTICA
router.put('/:id/logo', verificarToken, upload.single('logo'), (req, res) => {
  const id = req.params.id;
  
  if (req.usuario.tipo !== 'admin' && req.usuario.atletica_id != id) {
    return res.status(403).json({ error: 'Sem permissão para atualizar esta atlética.' });
  }

  if (!req.file) return res.status(400).json({ error: 'Envie o arquivo no campo "logo".' });

  const logoPath = `/uploads/atleticas/${req.file.filename}`;
  const sql = 'UPDATE atleticas SET logo = ? WHERE id = ?';

  db.query(sql, [logoPath, id], (err, result) => {
    if (err) return res.status(500).send(err);
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Atlética não encontrada.' });

    const fullUrl = `${req.protocol}://${req.get('host')}${logoPath}`;
    res.status(200).json({ id, logo: logoPath, logoUrl: fullUrl });
  });
});

module.exports = router;
