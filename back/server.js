const express = require('express');
const cors = require('cors');
const app = express();
const atleticasRoutes = require('./routes/atleticas');
const campeonatosRoutes = require('./routes/campeonato');

app.use(cors());
app.use(express.json());
app.use('/atleticas', atleticasRoutes);
app.use('/campeonatos', campeonatosRoutes);

const PORT = 4200;
app.listen(PORT, () => {
  console.log(`Servidor rodando na porta ${PORT}`);
});
