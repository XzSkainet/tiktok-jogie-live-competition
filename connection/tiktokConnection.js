//connection/tiktokConnection.js
import { TikTokLiveConnection, WebcastEvent, ControlEvent } from 'tiktok-live-connector';
import { EventEmitter } from 'events';

class TikTokConnector extends EventEmitter {
    constructor() {
        super();
        this.connection = null;
        this.reconnectManager = new ReconnectionManager();
        this.isConnecting = false;
        this.isConnected = false;
        this.currentUsername = null;
        this.connectionMetrics = new ConnectionMetrics();
        this.userAgents = [
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/119.0.0.0 Safari/537.36',
            'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:121.0) Gecko/20100101 Firefox/121.0',
            'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.2 Safari/605.1.15'
        ];
    }

    /**
     * Obtiene un User-Agent aleatorio para evitar detección
     */
    getRandomUserAgent() {
        return this.userAgents[Math.floor(Math.random() * this.userAgents.length)];
    }

    /**
     * Conecta a un stream de TikTok Live con configuración segura
     * @param {string} username - Username del streamer (sin @)
     */
    async connect(username) {
        // VALIDACIÓN CRÍTICA: Verificar rate limiting
        if (!this.connectionMetrics.shouldAllowConnection()) {
            const nextAllowedTime = this.connectionMetrics.getNextAllowedTime();
            throw new Error(`Rate limit exceeded. Next connection allowed at: ${new Date(nextAllowedTime).toLocaleString()}`);
        }

        // Evitar conexiones múltiples
        if (this.isConnecting) {
            throw new Error('Connection already in progress');
        }

        if (this.isConnected && this.currentUsername === username) {
            throw new Error(`Already connected to ${username}`);
        }

        this.isConnecting = true;
        this.currentUsername = username;
        this.connectionMetrics.recordAttempt();

        try {
            // Desconectar conexión anterior si existe
            if (this.connection) {
                await this.disconnect();
            }

            // CONFIGURACIÓN CORREGIDA para evitar rate limits
            this.connection = new TikTokLiveConnection(username, {
                // Opciones básicas seguras
                processInitialData: true,
                enableExtendedGiftInfo: true,
                fetchRoomInfoOnConnect: true,        // ACTIVADO para mejor estabilidad

                // CRÍTICO: Polling MUY conservador (20 segundos en lugar de 5)
                requestPollingIntervalMs: 20000,

                // Timeouts mucho más largos para evitar reconexiones prematuras
                webClientOptions: {
                    timeout: 60000,                  // 60 segundos (duplicado)
                    headers: {
                        'User-Agent': this.getRandomUserAgent(),
                        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
                        'Accept-Language': 'en-US,en;q=0.9,es;q=0.8',
                        'Accept-Encoding': 'gzip, deflate, br',
                        'Connection': 'keep-alive',
                        'Sec-Fetch-Dest': 'document',
                        'Sec-Fetch-Mode': 'navigate',
                        'Sec-Fetch-Site': 'none'
                    }
                },
                wsClientOptions: {
                    timeout: 50000,                  // 50 segundos
                    headers: {
                        'User-Agent': this.getRandomUserAgent(),
                        'Accept-Language': 'en-US,en;q=0.9'
                    }
                },

                // Opciones adicionales para 2.0.3
                signApiKey: undefined,
                disableWebsocketUpgrade: false,
                enableDynatraceRUM: false,
                disableEulerFallbacks: false
            });

            this.setupEventHandlers();

            // Conectar con timeout extendido (75 segundos)
            const connectPromise = this.connection.connect();
            const timeoutPromise = new Promise((_, reject) =>
                setTimeout(() => reject(new Error('Connection timeout after 75 seconds')), 75000)
            );

            const state = await Promise.race([connectPromise, timeoutPromise]);

            this.isConnected = true;
            this.isConnecting = false;
            this.reconnectManager.reset();
            this.connectionMetrics.recordSuccess();

            this.emit('connected', {
                username,
                roomId: state.roomId,
                timestamp: Date.now()
            });

            console.log(`✅ Connected to ${username} (Room: ${state.roomId})`);
            return state;

        } catch (error) {
            this.isConnecting = false;
            this.isConnected = false;
            this.connectionMetrics.recordError(error);

            console.error(`❌ Failed to connect to ${username}:`, error.message);

            this.emit('connectionError', {
                username,
                error: error.message,
                timestamp: Date.now()
            });

            throw error;
        }
    }

    /**
     * Desconecta del stream actual
     */
    async disconnect() {
        if (this.connection) {
            try {
                // Intentar desconexión con timeout
                const disconnectPromise = Promise.resolve(this.connection.disconnect());
                const timeoutPromise = new Promise((_, reject) =>
                    setTimeout(() => reject(new Error('Disconnect timeout')), 10000)
                );

                await Promise.race([disconnectPromise, timeoutPromise]);
                console.log(`🔌 Disconnected from ${this.currentUsername}`);
            } catch (error) {
                console.error('Error during disconnect:', error.message);
                // Forzar limpieza aunque falle la desconexión
            } finally {
                // Asegurar limpieza completa
                try {
                    if (this.connection) {
                        this.connection.removeAllListeners();
                    }
                } catch (cleanupError) {
                    console.error('Error during cleanup:', cleanupError.message);
                }
            }
        }

        // Reset de estados
        this.isConnected = false;
        this.isConnecting = false;
        this.currentUsername = null;
        this.connection = null;

        this.emit('disconnected', { timestamp: Date.now() });
    }

    /**
     * Configura todos los event handlers para la conexión
     */
    setupEventHandlers() {
        if (!this.connection) return;

        // === CONTROL EVENTS ===
        this.connection.on(ControlEvent.CONNECTED, (state) => {
            console.log(`🎯 WebSocket connected to room ${state.roomId}`);
        });

        this.connection.on(ControlEvent.DISCONNECTED, async () => {
            console.log('🔌 Connection lost');
            this.isConnected = false;

            this.emit('connectionLost', { timestamp: Date.now() });

            // Intentar reconexión automática con delays más largos
            if (this.currentUsername && !this.isConnecting) {
                await this.handleReconnection();
            }
        });

        this.connection.on(ControlEvent.STREAM_END, ({ action }) => {
            console.log('🔴 Stream ended:', action === 3 ? 'By user' : 'By platform');
            this.emit('streamEnd', {
                reason: action === 3 ? 'user_ended' : 'platform_ended',
                timestamp: Date.now()
            });

            // No intentar reconexión si el stream terminó
            this.disconnect();
        });

        this.connection.on(ControlEvent.ERROR, async (error) => {
            console.error('🚨 Connection error:', error);

            this.connectionMetrics.recordError(error);

            this.emit('error', {
                error: error.message,
                timestamp: Date.now()
            });

            // Manejar diferentes tipos de error con delays más largos
            if (error.message.includes('429') || error.message.includes('rate limit')) {
                console.log('⏰ Rate limit detected, extending backoff to 5 minutes');
                this.reconnectManager.setRateLimitMode(300000); // 5 minutos
            } else if (error.message.includes('blocked') || error.message.includes('403')) {
                console.log('🚫 IP/Access blocked, stopping reconnection attempts');
                this.reconnectManager.disable();
            } else if (error.message.includes('LIVE_NOT_FOUND') || error.message.includes('offline')) {
                console.log('📴 User not live, waiting 10 minutes before retry');
                this.reconnectManager.setLongDelay(600000); // 10 minutos
            }
        });

        // === WEBCAST EVENTS === (sin cambios, funcionan bien)
        this.connection.on(WebcastEvent.CHAT, (data) => {
            const chatData = {
                type: 'chat',
                user: {
                    uniqueId: data.user?.uniqueId || 'Unknown',
                    userId: data.user?.userId || '',
                    nickname: data.user?.nickname || data.user?.uniqueId || 'Unknown',
                    profilePicture: data.user?.profilePictureUrl || '',
                    followRole: data.user?.followRole || 0,
                    badges: data.user?.userBadges || []
                },
                message: data.comment || '',
                timestamp: Date.now()
            };

            this.emit('chat', chatData);
        });

        this.connection.on(WebcastEvent.GIFT, (data) => {
            const giftData = {
                type: 'gift',
                user: {
                    uniqueId: data.user?.uniqueId || 'Unknown',
                    userId: data.user?.userId || '',
                    nickname: data.user?.nickname || data.user?.uniqueId || 'Unknown',
                    profilePicture: data.user?.profilePictureUrl || ''
                },
                giftId: data.giftId,
                giftName: data.giftName || `Gift ${data.giftId}`,
                giftType: data.giftType || 0,
                repeatCount: data.repeatCount || 1,
                repeatEnd: data.repeatEnd || false,

                // Para 2.0.3 - diamondCount será 0 (bug conocido)
                diamondCount: data.diamondCount || 0,

                // Información adicional que podría estar disponible
                extendedGiftInfo: data.extendedGiftInfo || null,

                isStreaking: data.giftType === 1 && !data.repeatEnd,
                timestamp: Date.now()
            };

            this.emit('gift', giftData);
        });

        this.connection.on(WebcastEvent.MEMBER, (data) => {
            const memberData = {
                type: 'member',
                user: {
                    uniqueId: data.user?.uniqueId || 'Unknown',
                    nickname: data.user?.nickname || data.user?.uniqueId || 'Unknown',
                    profilePicture: data.user?.profilePictureUrl || '',
                    followRole: data.user?.followRole || 0,
                    badges: data.user?.userBadges || []
                },
                memberCount: data.memberCount || 0,
                timestamp: Date.now()
            };

            this.emit('member', memberData);
        });

        this.connection.on(WebcastEvent.LIKE, (data) => {
            const likeData = {
                type: 'like',
                user: {
                    uniqueId: data.user?.uniqueId || 'Unknown',
                    nickname: data.user?.nickname || data.user?.uniqueId || 'Unknown'
                },
                likeCount: data.likeCount || 1,
                totalLikeCount: data.totalLikeCount || 0,
                timestamp: Date.now()
            };

            this.emit('like', likeData);
        });

        this.connection.on(WebcastEvent.FOLLOW, (data) => {
            const followData = {
                type: 'follow',
                user: {
                    uniqueId: data.user?.uniqueId || 'Unknown',
                    nickname: data.user?.nickname || data.user?.uniqueId || 'Unknown',
                    profilePicture: data.user?.profilePictureUrl || ''
                },
                timestamp: Date.now()
            };

            this.emit('follow', followData);
        });

        this.connection.on(WebcastEvent.SHARE, (data) => {
            const shareData = {
                type: 'share',
                user: {
                    uniqueId: data.user?.uniqueId || 'Unknown',
                    nickname: data.user?.nickname || data.user?.uniqueId || 'Unknown'
                },
                timestamp: Date.now()
            };

            this.emit('share', shareData);
        });

        this.connection.on(WebcastEvent.ROOM_USER, (data) => {
            const statsData = {
                type: 'stats',
                viewerCount: data.viewerCount || 0,
                totalUserCount: data.totalUserCount || 0,
                topGifters: data.topGifters || [],
                timestamp: Date.now()
            };

            this.emit('stats', statsData);
        });
    }

    /**
     * Maneja la lógica de reconexión con backoff exponencial MUY conservador
     */
    async handleReconnection() {
        if (!this.currentUsername || this.reconnectManager.isDisabled()) {
            return;
        }

        // Verificar si aún podemos hacer conexiones
        if (!this.connectionMetrics.shouldAllowConnection()) {
            console.log('🚫 Rate limit still active, skipping reconnection attempt');
            return;
        }

        try {
            await this.reconnectManager.attemptReconnect(async () => {
                await this.connect(this.currentUsername);
            });
        } catch (error) {
            console.error('🔄 Reconnection failed:', error.message);

            if (this.reconnectManager.hasReachedMaxAttempts()) {
                console.log('🛑 Max reconnection attempts reached. Stopping.');
                this.emit('reconnectionFailed', {
                    username: this.currentUsername,
                    attempts: this.reconnectManager.getAttempts(),
                    timestamp: Date.now()
                });
            }
        }
    }

    /**
     * Obtiene el estado actual de la conexión
     */
    getStatus() {
        return {
            isConnected: this.isConnected,
            isConnecting: this.isConnecting,
            currentUsername: this.currentUsername,
            connectionAttempts: this.connectionMetrics.getAttempts(),
            reconnectAttempts: this.reconnectManager.getAttempts(),
            canConnect: this.connectionMetrics.shouldAllowConnection(),
            nextAllowedConnection: this.connectionMetrics.getNextAllowedTime()
        };
    }
}

/**
 * ACTUALIZADO: Maneja reconexión con delays MUY conservadores
 */
class ReconnectionManager {
    constructor() {
        this.reconnectAttempts = 0;
        this.maxAttempts = 3;                    // REDUCIDO: Solo 3 intentos
        this.baseDelay = 10000;                  // AUMENTADO: 10 segundos inicial
        this.maxDelay = 900000;                  // AUMENTADO: 15 minutos máximo
        this.disabled = false;
        this.rateLimitMode = false;
        this.rateLimitDelay = 300000;            // 5 minutos por defecto
    }

    async attemptReconnect(connectionFn) {
        if (this.disabled || this.reconnectAttempts >= this.maxAttempts) {
            throw new Error('Reconnection disabled or max attempts reached');
        }

        let delay = this.calculateDelay();

        console.log(`🔄 Reconnection attempt ${this.reconnectAttempts + 1}/${this.maxAttempts} in ${Math.round(delay/1000)} seconds`);

        await this.sleep(delay);
        this.reconnectAttempts++;

        try {
            await connectionFn();
            this.reset(); // Reset on success
        } catch (error) {
            console.error(`🔄 Reconnection attempt ${this.reconnectAttempts} failed:`, error.message);
            throw error;
        }
    }

    calculateDelay() {
        if (this.rateLimitMode) {
            return Math.min(this.rateLimitDelay, this.maxDelay);
        }

        // Backoff exponencial MUY conservador con jitter
        const exponentialDelay = Math.min(
            this.baseDelay * Math.pow(3, this.reconnectAttempts), // Factor 3 en lugar de 2
            this.maxDelay
        );

        // Jitter aleatorio para evitar patrones (hasta 30 segundos)
        const jitter = Math.random() * 30000;
        return exponentialDelay + jitter;
    }

    setRateLimitMode(customDelay = 300000) {
        this.rateLimitMode = true;
        this.rateLimitDelay = customDelay;
        console.log(`⏰ Rate limit mode active: ${customDelay/1000} seconds delay`);
    }

    setLongDelay(delayMs) {
        this.rateLimitMode = true;
        this.rateLimitDelay = delayMs;
    }

    disable() {
        this.disabled = true;
        console.log('🚫 Reconnection manager disabled');
    }

    reset() {
        this.reconnectAttempts = 0;
        this.disabled = false;
        this.rateLimitMode = false;
        this.baseDelay = 10000;
        this.rateLimitDelay = 300000;
    }

    hasReachedMaxAttempts() {
        return this.reconnectAttempts >= this.maxAttempts;
    }

    getAttempts() {
        return this.reconnectAttempts;
    }

    isDisabled() {
        return this.disabled;
    }

    sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}

/**
 * ACTUALIZADO: Métricas MUY conservadoras para prevenir bloqueos
 */
class ConnectionMetrics {
    constructor() {
        this.connectionAttempts = 0;
        this.successfulConnections = 0;
        this.rateLimitErrors = 0;
        this.lastConnectionTime = null;
        this.hourlyAttempts = new Map();
        this.dailyAttempts = new Map();
        this.errorHistory = [];
    }

    recordAttempt() {
        const now = new Date();
        const hour = now.getHours();
        const day = now.toDateString();

        this.connectionAttempts++;
        this.hourlyAttempts.set(hour, (this.hourlyAttempts.get(hour) || 0) + 1);
        this.dailyAttempts.set(day, (this.dailyAttempts.get(day) || 0) + 1);
        this.lastConnectionTime = now.getTime();

        // Limpiar datos antiguos
        this.cleanupOldData();

        console.log(`📊 Connection attempts - Hour: ${this.hourlyAttempts.get(hour)}, Day: ${this.dailyAttempts.get(day)}`);
    }

    recordSuccess() {
        this.successfulConnections++;
    }

    recordError(error) {
        // Asegurar que error existe y tiene message
        const errorMessage = error?.message || error?.toString() || 'Unknown error';

        this.errorHistory.push({
            message: errorMessage,
            timestamp: Date.now()
        });

        // Verificar que errorMessage existe antes de usar includes
        if (errorMessage && (errorMessage.includes('429') || errorMessage.includes('rate limit'))) {
            this.rateLimitErrors++;
        }

        // Mantener solo los últimos 20 errores
        if (this.errorHistory.length > 20) {
            this.errorHistory = this.errorHistory.slice(-20);
        }
    }

    shouldAllowConnection() {
        const now = Date.now();

        // CRÍTICO: Mínimo 5 minutos entre conexiones
        if (this.lastConnectionTime && (now - this.lastConnectionTime < 300000)) {
            return false;
        }

        // Límites por hora MUY conservadores
        const currentHour = new Date().getHours();
        const attemptsThisHour = this.hourlyAttempts.get(currentHour) || 0;
        if (attemptsThisHour >= 5) {  // MÁXIMO 5 por hora
            return false;
        }

        // Límites diarios
        const today = new Date().toDateString();
        const attemptsToday = this.dailyAttempts.get(today) || 0;
        if (attemptsToday >= 20) {  // MÁXIMO 20 por día
            return false;
        }

        // Si hay muchos rate limit errors, ser más restrictivo
        if (this.rateLimitErrors >= 3) {
            const lastHour = Date.now() - 3600000; // 1 hora
            const recentRateErrors = this.errorHistory.filter(e =>
                e.timestamp > lastHour &&
                (e.message.includes('429') || e.message.includes('rate limit'))
            ).length;

            if (recentRateErrors >= 2) {
                return false;
            }
        }

        return true;
    }

    getNextAllowedTime() {
        if (!this.lastConnectionTime) {
            return Date.now();
        }
        return this.lastConnectionTime + 300000; // 5 minutos después
    }

    cleanupOldData() {
        const currentHour = new Date().getHours();
        const today = new Date().toDateString();

        // Mantener solo hora actual y anterior
        for (const [hour, _] of this.hourlyAttempts.entries()) {
            if (hour !== currentHour && hour !== (currentHour - 1 + 24) % 24) {
                this.hourlyAttempts.delete(hour);
            }
        }

        // Mantener solo últimos 3 días
        const threeDaysAgo = new Date();
        threeDaysAgo.setDate(threeDaysAgo.getDate() - 3);

        for (const [day, _] of this.dailyAttempts.entries()) {
            if (new Date(day) < threeDaysAgo) {
                this.dailyAttempts.delete(day);
            }
        }
    }

    getAttempts() {
        return this.connectionAttempts;
    }

    getSuccessfulConnections() {
        return this.successfulConnections;
    }

    getRateLimitErrors() {
        return this.rateLimitErrors;
    }
}

export default TikTokConnector;