const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const app = express();
const atleticasRoutes = require('./routes/atleticas');
const campeonatosRoutes = require('./routes/campeonato');
const campeonatoAtleticaRoutes = require('./routes/campeonatoAtletica');
const atletasRoutes = require('./routes/atletas');
const authRoutes = require('./routes/auth');

// Garante a pasta de uploads
const uploadsRoot = path.join(__dirname, 'uploads');
const uploadsAtleticas = path.join(uploadsRoot, 'atleticas');
fs.mkdirSync(uploadsAtleticas, { recursive: true });

// Servir arquivos estáticos
app.use('/uploads', express.static(uploadsRoot));

app.use(cors());
app.use(express.json());

// Rotas
app.use('/auth', authRoutes);
app.use('/atleticas', atleticasRoutes);
app.use('/campeonatos', campeonatosRoutes);
app.use('/campeonato-atletica', campeonatoAtleticaRoutes);
app.use('/atletas', atletasRoutes);

// Middleware de erro global
app.use((err, req, res, next) => {
    console.error('Erro não tratado:', err);
    res.status(500).json({ 
        error: 'Erro interno do servidor', 
        message: err.message 
    });
});

const PORT = 4200;
app.listen(PORT, () => {
  console.log(`Servidor rodando na porta ${PORT}`);
});
