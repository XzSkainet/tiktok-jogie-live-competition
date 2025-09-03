// connection/tikfinityConnection.js
import { EventEmitter } from 'events';
import WebSocket from 'ws';

class TikFinityConnector extends EventEmitter {
    constructor() {
        super();
        this.ws = null;
        this.isConnecting = false;
        this.isConnected = false;
        this.currentUsername = null;
        this.reconnectAttempts = 0;
        this.maxReconnectAttempts = 3;
        this.reconnectDelay = 5000;

        // URL CORRECTA según tu TikFinity
        this.tikfinityUrl = 'ws://localhost:21213/';

        console.log('TikFinity Connector initialized');
    }

    async connect(username) {
        if (this.isConnecting) {
            throw new Error('Connection already in progress');
        }

        if (this.isConnected && this.currentUsername === username) {
            throw new Error(`Already connected to ${username}`);
        }

        this.isConnecting = true;
        this.currentUsername = username;

        try {
            await this.connectToTikFinity();
            // TikFinity se conecta automáticamente al stream actual
            // No necesitas enviar comandos adicionales como con tiktok-live-connector
        } catch (error) {
            this.isConnecting = false;
            this.isConnected = false;
            throw error;
        }
    }

    async connectToTikFinity() {
        return new Promise((resolve, reject) => {
            try {
                console.log(`Connecting to TikFinity at ${this.tikfinityUrl}`);
                this.ws = new WebSocket(this.tikfinityUrl);

                // Timeout de conexión
                const timeout = setTimeout(() => {
                    if (this.ws.readyState !== WebSocket.OPEN) {
                        this.ws.terminate();
                        reject(new Error('TikFinity no responde. Asegúrate de que la app esté abierta y conectada a un stream.'));
                    }
                }, 10000);

                this.ws.on('open', () => {
                    clearTimeout(timeout);
                    console.log('Connected to TikFinity WebSocket');

                    this.isConnected = true;
                    this.isConnecting = false;
                    this.reconnectAttempts = 0;

                    this.emit('connected', {
                        username: this.currentUsername,
                        roomId: `tikfinity_${Date.now()}`,
                        timestamp: Date.now()
                    });

                    resolve();
                });

                this.ws.on('message', (data) => {
                    try {
                        const parsedData = JSON.parse(data.toString());
                        console.log('TikFinity event received:', parsedData);
                        this.handleTikFinityMessage(parsedData);
                    } catch (error) {
                        console.error('Error parsing TikFinity message:', error);
                    }
                });

                this.ws.on('close', (code, reason) => {
                    clearTimeout(timeout);
                    console.log(`TikFinity WebSocket closed: ${code} - ${reason}`);
                    this.handleDisconnection();
                });

                this.ws.on('error', (error) => {
                    clearTimeout(timeout);
                    console.error('TikFinity WebSocket error:', error);

                    if (error.code === 'ECONNREFUSED') {
                        reject(new Error('TikFinity desktop app no está ejecutándose o no está en el puerto 21213'));
                    } else {
                        reject(error);
                    }
                });

            } catch (error) {
                reject(error);
            }
        });
    }

    handleTikFinityMessage(parsedData) {
        // El formato es: {"event": "eventType", "data": {...}}
        const eventType = parsedData.event;
        const eventData = parsedData.data;

        switch (eventType) {
            case 'gift':
                this.handleGiftEvent(eventData);
                break;
            case 'chat':
                this.handleChatEvent(eventData);
                break;
            case 'like':
                this.handleLikeEvent(eventData);
                break;
            case 'follow':
                this.handleFollowEvent(eventData);
                break;
            case 'share':
                this.handleShareEvent(eventData);
                break;
            case 'roomUser':
                this.handleRoomUserEvent(eventData);
                break;
            case 'member':
                this.handleMemberEvent(eventData);
                break;
            case 'subscribe':
                this.handleSubscribeEvent(eventData);
                break;
            default:
                console.log(`Unknown TikFinity event: ${eventType}`, eventData);
        }
    }

    handleGiftEvent(data) {
        // TikFinity usa estructura de tiktok-live-connector
        const transformedGift = {
            type: 'gift',
            user: {
                uniqueId: data.user?.uniqueId || data.uniqueId,
                userId: data.user?.userId || data.userId,
                nickname: data.user?.nickname || data.nickname,
                profilePicture: data.user?.profilePictureUrl || '',
                profilePictureUrl: data.user?.profilePictureUrl || '',
                userDetails: data.user || data
            },
            giftId: data.giftId,
            giftName: data.giftName,
            giftType: data.giftType,
            repeatCount: data.repeatCount || 1,
            repeatEnd: data.repeatEnd,
            diamondCount: data.diamondCount || 0,
            // Formato específico que espera tu main.js
            extendedGiftInfo: data.extendedGiftInfo || {
                name: data.giftName,
                diamond_count: data.diamondCount || 0,
                image: data.giftPictureUrl || ''
            },
            timestamp: Date.now()
        };

        console.log(`💎 Gift: ${data.user?.uniqueId || data.uniqueId} sent ${data.giftName} x${data.repeatCount || 1}`);
        this.emit('gift', transformedGift);
    }

    handleChatEvent(data) {
        const transformedChat = {
            type: 'chat',
            user: {
                uniqueId: data.uniqueId,
                userId: data.userId,
                nickname: data.nickname,
                profilePicture: data.profilePictureUrl || '',
                profilePictureUrl: data.profilePictureUrl || ''
            },
            comment: data.comment,
            timestamp: Date.now()
        };

        this.emit('chat', transformedChat);
    }

    handleLikeEvent(data) {
        const transformedLike = {
            type: 'like',
            user: {
                uniqueId: data.uniqueId,
                userId: data.userId,
                nickname: data.nickname
            },
            likeCount: data.likeCount || 1,
            totalLikes: data.totalLikeCount || 0,
            timestamp: Date.now()
        };

        this.emit('like', transformedLike);
    }

    handleFollowEvent(data) {
        const transformedFollow = {
            type: 'follow',
            user: {
                uniqueId: data.uniqueId,
                userId: data.userId,
                nickname: data.nickname,
                profilePicture: data.profilePictureUrl || ''
            },
            timestamp: Date.now()
        };

        console.log(`🤝 New follower: ${data.uniqueId}`);
        this.emit('follow', transformedFollow);
    }

    handleShareEvent(data) {
        const transformedShare = {
            type: 'share',
            user: {
                uniqueId: data.uniqueId,
                nickname: data.nickname
            },
            timestamp: Date.now()
        };

        this.emit('share', transformedShare);
    }

    handleRoomUserEvent(data) {
        const stats = {
            type: 'stats',
            viewerCount: data.viewerCount || 0,
            timestamp: Date.now()
        };

        this.emit('stats', stats);
    }

    handleMemberEvent(data) {
        const transformedMember = {
            type: 'member',
            user: {
                uniqueId: data.uniqueId,
                userId: data.userId,
                nickname: data.nickname,
                profilePicture: data.profilePictureUrl || ''
            },
            timestamp: Date.now()
        };

        this.emit('member', transformedMember);
    }

    handleSubscribeEvent(data) {
        const transformedSubscribe = {
            type: 'subscribe',
            user: {
                uniqueId: data.uniqueId,
                nickname: data.nickname
            },
            timestamp: Date.now()
        };

        console.log(`⭐ New subscriber: ${data.uniqueId}`);
        this.emit('subscribe', transformedSubscribe);
    }

    handleDisconnection() {
        this.isConnected = false;
        this.isConnecting = false;

        this.emit('disconnected', {
            timestamp: Date.now()
        });

        // Auto-reconexión
        if (this.currentUsername && this.reconnectAttempts < this.maxReconnectAttempts) {
            console.log(`Attempting reconnection ${this.reconnectAttempts + 1}/${this.maxReconnectAttempts}`);

            setTimeout(async () => {
                try {
                    this.reconnectAttempts++;
                    await this.connect(this.currentUsername);
                } catch (error) {
                    console.error('Reconnection failed:', error);
                    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
                        this.emit('reconnectionFailed', {
                            username: this.currentUsername,
                            attempts: this.reconnectAttempts,
                            timestamp: Date.now()
                        });
                    }
                }
            }, this.reconnectDelay);
        }
    }

    async disconnect() {
        console.log('Disconnecting from TikFinity...');

        this.isConnected = false;
        this.isConnecting = false;
        const username = this.currentUsername;
        this.currentUsername = null;
        this.reconnectAttempts = 0;

        if (this.ws) {
            try {
                this.ws.close();
            } catch (error) {
                console.error('Error during disconnect:', error);
            }
            this.ws = null;
        }

        this.emit('disconnected', {
            reason: 'manual',
            username,
            timestamp: Date.now()
        });
    }

    getStatus() {
        return {
            isConnected: this.isConnected,
            isConnecting: this.isConnecting,
            currentUsername: this.currentUsername,
            reconnectAttempts: this.reconnectAttempts,
            wsState: this.ws ? this.ws.readyState : null
        };
    }

    // Método para testear la conexión a TikFinity
    async testTikFinityConnection() {
        try {
            const testWs = new WebSocket(this.tikfinityUrl);

            return new Promise((resolve, reject) => {
                const timeout = setTimeout(() => {
                    testWs.terminate();
                    reject(new Error('TikFinity no responde en puerto 21213. Verifica que la app esté abierta.'));
                }, 5000);

                testWs.on('open', () => {
                    clearTimeout(timeout);
                    testWs.close();
                    resolve(true);
                });

                testWs.on('error', (error) => {
                    clearTimeout(timeout);
                    if (error.code === 'ECONNREFUSED') {
                        reject(new Error('TikFinity desktop app no está ejecutándose'));
                    } else {
                        reject(error);
                    }
                });
            });
        } catch (error) {
            throw new Error(`Error testing TikFinity: ${error.message}`);
        }
    }
}

export default TikFinityConnector;