const express = require('express');
const app = express();
const http = require('http').createServer(app);
const io = require('socket.io')(http);
const path = require('path');

app.use(express.static(path.join(__dirname, 'public')));

// Estado global del Dragón
let gameState = {
    maxHp: 500,
    hp: 500
};

io.on('connection', (socket) => {
    // Al conectarse cualquier pantalla o celular, se envía el estado actual completo
    socket.emit('update-hp', gameState);

    // Evento para aplicar daño
    socket.on('apply-damage', (damage) => {
        const dmg = Number(damage) || 0;
        gameState.hp = Math.max(0, gameState.hp - dmg);
        io.emit('update-hp', gameState);
    });

    // Evento para FIJAR NUEVO HP MÁXIMO (Batalla Final)
    socket.on('set-max-hp', (newMax) => {
        const val = Number(newMax);
        if (!isNaN(val) && val > 0) {
            gameState.maxHp = val;
            gameState.hp = val; // Reinicia la vida al nuevo máximo configurado
            io.emit('update-hp', gameState);
        }
    });

    // Evento para reiniciar la vida al máximo actual
    socket.on('reset-hp', () => {
        gameState.hp = gameState.maxHp;
        io.emit('update-hp', gameState);
    });
});

const PORT = process.env.PORT || 3000;
http.listen(PORT, '0.0.0.0', () => {
    console.log(`Servidor de Tiamat corriendo en http://localhost:${PORT}`);
});