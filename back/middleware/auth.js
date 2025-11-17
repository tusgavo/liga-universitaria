const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'seu_secret_jwt_aqui_muito_seguro';

const verificarToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    
    console.log('=== VERIFICAR TOKEN ===');
    console.log('Authorization header:', authHeader);
    
    if (!authHeader) {
        console.log('ERRO: Token não fornecido');
        return res.status(401).json({ error: 'Token não fornecido.' });
    }

    const token = authHeader.split(' ')[1]; // Bearer TOKEN
    
    console.log('Token extraído:', token ? token.substring(0, 50) + '...' : 'NULO');

    if (!token) {
        console.log('ERRO: Token inválido no header');
        return res.status(401).json({ error: 'Token inválido.' });
    }

    jwt.verify(token, JWT_SECRET, (err, decoded) => {
        if (err) {
            console.log('ERRO na verificação do token:');
            console.log('- Tipo:', err.name);
            console.log('- Mensagem:', err.message);
            
            if (err.name === 'TokenExpiredError') {
                console.log('- Token expirado em:', err.expiredAt);
                return res.status(401).json({ error: 'Token expirado.' });
            }
            
            console.log('======================');
            return res.status(403).json({ error: 'Token inválido.' });
        }

        console.log('Token válido! Usuário:', decoded.email);
        console.log('Tipo:', decoded.tipo);
        console.log('Atlética ID:', decoded.atletica_id);
        console.log('======================');

        req.usuario = decoded;
        next();
    });
};

// Middleware para verificar se é administrador
const verificarAdmin = (req, res, next) => {
    if (req.usuario.tipo !== 'admin') {
        return res.status(403).json({ error: 'Acesso negado. Apenas administradores.' });
    }
    next();
};

// Middleware para verificar se é atlética
const verificarAtletica = (req, res, next) => {
    if (req.usuario.tipo !== 'atletica') {
        return res.status(403).json({ error: 'Acesso negado. Apenas atléticas.' });
    }
    next();
};

module.exports = { verificarToken, verificarAdmin, verificarAtletica };