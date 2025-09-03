// server.js
import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import TikFinityConnector from './connection/tikfinityConnection.js';

// ES module dirname fix
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Configuración del servidor
const app = express();
const server = createServer(app);
const io = new Server(server, {
    cors: {
        origin: [
            "http://localhost:3000",
            "http://127.0.0.1:3000",
            "http://localhost:8080"
        ],
        methods: ["GET", "POST"],
        credentials: false
    }
});

// Instancia del conector TikTok
const tiktokConnector = new TikFinityConnector();

// Middleware
app.use(cors({
    origin: [
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://localhost:8080"
    ],
    methods: ["GET", "POST"],
    credentials: false
}));
app.use(express.json({ limit: '1mb' }));
app.use(express.static(path.join(__dirname, 'public')));

// Rutas principales
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// API endpoint para obtener estado
app.get('/api/status', (req, res) => {
    res.json({
        status: 'ok',
        connection: tiktokConnector.getStatus(),
        timestamp: new Date().toISOString()
    });
});

// Manejo de conexiones Socket.IO
io.on('connection', (socket) => {
    console.log(`🔌 Client connected: ${socket.id}`);

    // Enviar estado actual al cliente que se conecta
    socket.emit('connectionStatus', tiktokConnector.getStatus());

    // Conectar a TikTok Live
    socket.on('connectToTikTok', async (data) => {
        try {
            // Validación completa del input
            if (!data || typeof data !== 'object') {
                socket.emit('connectionError', {
                    message: 'Datos inválidos enviados',
                    username: '',
                    timestamp: Date.now()
                });
                return;
            }

            const { username } = data;

            if (!username || typeof username !== 'string') {
                socket.emit('connectionError', {
                    message: 'Username inválido o faltante',
                    username: '',
                    timestamp: Date.now()
                });
                return;
            }

            // Convertir a string por seguridad y limpiar
            const cleanUsername = username.toString().replace('@', '').trim();

            if (cleanUsername.length === 0) {
                socket.emit('connectionError', {
                    message: 'Username no puede estar vacío',
                    username: username,
                    timestamp: Date.now()
                });
                return;
            }

            if (cleanUsername.length > 50) {
                socket.emit('connectionError', {
                    message: 'Username muy largo (máximo 50 caracteres)',
                    username: username,
                    timestamp: Date.now()
                });
                return;
            }

            // Validar caracteres permitidos
            if (!/^[a-zA-Z0-9._]+$/.test(cleanUsername)) {
                socket.emit('connectionError', {
                    message: 'Username contiene caracteres inválidos',
                    username: username,
                    timestamp: Date.now()
                });
                return;
            }

            console.log(`🎯 Attempting to connect to @${cleanUsername}`);
            socket.emit('connectionStatus', {
                isConnecting: true,
                currentUsername: cleanUsername
            });

            await tiktokConnector.connect(cleanUsername);

        } catch (error) {
            console.error('❌ Connection failed:', error.message);
            socket.emit('connectionError', {
                message: error.message,
                username: data?.username || '',
                timestamp: Date.now()
            });
        }
    });

    // Desconectar de TikTok Live
    socket.on('disconnectFromTikTok', async () => {
        try {
            console.log(`🔌 Disconnect requested by ${socket.id}`);
            await tiktokConnector.disconnect();
            socket.emit('disconnected', { timestamp: Date.now() });
        } catch (error) {
            console.error('❌ Disconnect failed:', error.message);
            socket.emit('error', { message: error.message });
        }
    });

    // Obtener estado actual
    socket.on('getStatus', () => {
        socket.emit('connectionStatus', tiktokConnector.getStatus());
    });

    // Cliente desconectado
    socket.on('disconnect', () => {
        console.log(`🔌 Client disconnected: ${socket.id}`);
    });
});

// Event listeners para el conector TikTok
tiktokConnector.on('connected', (data) => {
    console.log(`✅ Broadcasting connection success for @${data.username}`);
    io.emit('connected', data);
    io.emit('connectionStatus', tiktokConnector.getStatus());
});

tiktokConnector.on('disconnected', (data) => {
    console.log('🔌 Broadcasting disconnection');
    io.emit('disconnected', data);
    io.emit('connectionStatus', tiktokConnector.getStatus());
});

tiktokConnector.on('connectionLost', (data) => {
    console.log('📡 Broadcasting connection lost');
    io.emit('connectionLost', data);
    io.emit('connectionStatus', tiktokConnector.getStatus());
});

tiktokConnector.on('connectionError', (data) => {
    console.log(`❌ Broadcasting connection error: ${data.error}`);
    io.emit('connectionError', data);
    io.emit('connectionStatus', tiktokConnector.getStatus());
});

tiktokConnector.on('streamEnd', (data) => {
    console.log(`🔴 Broadcasting stream end: ${data.reason}`);
    io.emit('streamEnd', data);
    io.emit('connectionStatus', tiktokConnector.getStatus());
});

tiktokConnector.on('error', (data) => {
    console.log(`🚨 Broadcasting error: ${data.error}`);
    io.emit('tiktokError', data);
});

tiktokConnector.on('reconnectionFailed', (data) => {
    console.log(`🛑 Broadcasting reconnection failure for @${data.username}`);
    io.emit('reconnectionFailed', data);
});

// Event listeners para eventos de TikTok Live
tiktokConnector.on('chat', (data) => {
    io.emit('tiktokEvent', data);
});

tiktokConnector.on('gift', (data) => {
    io.emit('tiktokEvent', data);
});

tiktokConnector.on('member', (data) => {
    io.emit('tiktokEvent', data);
});

tiktokConnector.on('like', (data) => {
    io.emit('tiktokEvent', data);
});

tiktokConnector.on('follow', (data) => {
    io.emit('tiktokEvent', data);
});

tiktokConnector.on('share', (data) => {
    io.emit('tiktokEvent', data);
});

tiktokConnector.on('stats', (data) => {
    io.emit('tiktokEvent', data);
});

// Error handling
process.on('uncaughtException', (error) => {
    console.error('🚨 Uncaught Exception:', error);
});

process.on('unhandledRejection', (reason, promise) => {
    console.error('🚨 Unhandled Rejection at:', promise, 'reason:', reason);
});

// Graceful shutdown
process.on('SIGINT', async () => {
    console.log('🛑 Shutting down gracefully...');

    try {
        await tiktokConnector.disconnect();
    } catch (error) {
        console.error('Error during shutdown:', error);
    }

    server.close(() => {
        console.log('✅ Server closed');
        process.exit(0);
    });
});

// Iniciar servidor
const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    console.log('🚀 TikTok Live Connector Server Started');
    console.log('=====================================');
    console.log(`📡 Server running on: http://localhost:${PORT}`);
    console.log(`🔌 Socket.IO ready for connections`);
    console.log(`🎯 Ready to connect to TikTok Live streams`);
    console.log('=====================================');
});