// public/js/main.js

class TikTokGiftCompetition {
    constructor() {
        // Socket.IO connection
        this.socket = io();

        // Estados de la aplicación
        this.isConnected = false;
        this.isConnecting = false;
        this.isCompeting = false;

        // Configuración de competencia
        this.duration = 30;
        this.timeLeft = 0;
        this.timer = null;
        this.currentUsername = '';

        // Datos de participantes (Map para mejor rendimiento)
        this.competitors = new Map();

        // Elementos DOM
        this.elements = {};

        // Inicialización
        this.initializeElements();
        this.setupSocketListeners();
        this.setupEventListeners();

        console.log('🐭 TikTok Gift Competition Kawaii iniciada 💕');
    }

    // ========================================================================
    // INICIALIZACIÓN DE ELEMENTOS DOM
    // ========================================================================
    initializeElements() {
        this.elements = {
            // Inputs y controles
            usernameInput: document.getElementById('username'),
            durationInput: document.getElementById('duration'),
            connectBtn: document.getElementById('connectBtn'),
            disconnectBtn: document.getElementById('disconnectBtn'),
            startCompetitionBtn: document.getElementById('startCompetitionBtn'),
            stopCompetitionBtn: document.getElementById('stopCompetitionBtn'),
            competitionControls: document.getElementById('competitionControls'),

            // Estados y display
            connectionStatus: document.getElementById('connectionStatus'),
            competitionStatus: document.getElementById('competitionStatus'),
            timerDisplay: document.getElementById('timerDisplay'),

            // Ranking y resultados
            rankingList: document.getElementById('rankingList'),
            winnerSection: document.getElementById('winnerSection')
        };

        // Verificar que todos los elementos existen
        for (const [key, element] of Object.entries(this.elements)) {
            if (!element) {
                console.error(`❌ Elemento no encontrado: ${key}`);
            }
        }
    }

    // ========================================================================
    // CONFIGURACIÓN DE SOCKET.IO LISTENERS
    // ========================================================================
    setupSocketListeners() {
        // Conexión al servidor
        this.socket.on('connect', () => {
            console.log('🔌 Conectado al servidor TikTok Live');
            this.showToast('Conectado al servidor', 'success');
        });

        this.socket.on('disconnect', () => {
            console.log('🔌 Desconectado del servidor');
            this.updateConnectionStatus('disconnected', 'Desconectado del servidor 🐭');
            this.showToast('Desconectado del servidor', 'warning');
        });

        // Eventos de conexión TikTok
        this.socket.on('connected', (data) => {
            console.log('✅ Conectado a TikTok Live:', data);
            this.handleTikTokConnected(data);
        });

        this.socket.on('disconnected', (data) => {
            console.log('🔌 Desconectado de TikTok Live:', data);
            this.handleTikTokDisconnected();
        });

        this.socket.on('connectionError', (data) => {
            console.error('❌ Error de conexión TikTok:', data);
            this.handleConnectionError(data);
        });

        // Eventos de TikTok Live (EL MÁS IMPORTANTE)
        this.socket.on('tiktokEvent', (data) => {
            this.handleTikTokEvent(data);
        });

        // Eventos de estado
        this.socket.on('connectionLost', (data) => {
            console.log('📡 Conexión perdida:', data);
            this.showToast('Conexión perdida con TikTok', 'warning');
        });

        this.socket.on('streamEnd', (data) => {
            console.log('🔴 Stream terminado:', data);
            this.showToast('El stream ha terminado', 'info');
            this.handleStreamEnd();
        });
    }

    // ========================================================================
    // CONFIGURACIÓN DE EVENT LISTENERS
    // ========================================================================
    setupEventListeners() {
        // Botones de conexión
        this.elements.connectBtn.addEventListener('click', () => {
            this.connectToTikTok();
        });

        this.elements.disconnectBtn.addEventListener('click', () => {
            this.disconnectFromTikTok();
        });

        // Botones de competencia
        this.elements.startCompetitionBtn.addEventListener('click', () => {
            // Prevenir doble click
            if (this.elements.startCompetitionBtn.disabled) {
                return;
            }
            this.startCompetition();
        });

        this.elements.stopCompetitionBtn.addEventListener('click', () => {
            this.stopCompetition();
        });

        // Validación en tiempo real del username
        this.elements.usernameInput.addEventListener('input', (e) => {
            this.validateUsername(e.target);
        });

        // Atajos de teclado
        document.addEventListener('keydown', (e) => {
            if (e.ctrlKey && e.key === 'Enter' && !this.isCompeting) {
                this.startCompetition();
            } else if (e.key === 'Escape' && this.isCompeting) {
                this.stopCompetition();
            }
        });
    }

    // ========================================================================
    // MANEJO DE ESTADOS DE CONEXIÓN
    // ========================================================================
    updateConnectionStatus(status, message) {
        this.elements.connectionStatus.className = `status ${status}`;
        this.elements.connectionStatus.textContent = message;
    }

    handleTikTokDisconnected() {
        this.isConnected = false;
        this.isConnecting = false;

        this.updateConnectionStatus('disconnected', 'Desconectado de TikTok 🐭');
        this.showToast('Desconectado de TikTok Live', 'info');

        // Si había una competencia activa, cancelarla por seguridad
        if (this.isCompeting) {
            this.stopCompetition();
            this.showToast('Competencia cancelada por desconexión. Reinicia manualmente.', 'warning');
        }
    }

    handleConnectionError(data) {
        this.isConnecting = false;
        this.isConnected = false;

        let errorMessage = 'Error de conexión';

        if (data.error.includes('rate limit') || data.error.includes('429')) {
            errorMessage = 'Rate limit excedido. Espera antes de reintentar 🐭';
        } else if (data.error.includes('blocked')) {
            errorMessage = 'IP bloqueada. Usa VPN o espera 🐭';
        } else if (data.error.includes('offline') || data.error.includes('not live')) {
            errorMessage = 'El usuario no está en vivo actualmente 🐭';
        } else if (data.error.includes('timeout')) {
            errorMessage = 'Timeout de conexión. Verifica tu internet 🐭';
        }

        this.updateConnectionStatus('disconnected', errorMessage);
        this.showToast(errorMessage, 'error');

        // Rehabilitar controles
        this.resetControls();
    }

    handleStreamEnd() {
        // Si hay competencia activa, finalizarla
        if (this.isCompeting) {
            this.stopCompetition();
            this.showToast('El stream terminó, competencia finalizada', 'warning');
        }
    }

    // ========================================================================
    // VALIDACIÓN DE ENTRADA
    // ========================================================================
    validateUsername(input) {
        let value = input.value.trim();

        // Remover @ si está al inicio
        if (value.startsWith('@')) {
            value = value.substring(1);
            input.value = value;
        }

        // Validación básica
        const isValid = value.length > 0 && value.length <= 30 && /^[a-zA-Z0-9._]+$/.test(value);

        if (value.length > 0 && !isValid) {
            input.style.borderColor = '#ff4757';
            return false;
        } else {
            input.style.borderColor = '';
            return true;
        }
    }

    // ========================================================================
    // SISTEMA DE NOTIFICACIONES
    // ========================================================================
    showToast(message, type = 'info') {
        // Crear elemento de notificación
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 15px 20px;
            background: linear-gradient(135deg, #ffffff, #ffe8f5);
            border: 2px solid #ffb3d9;
            border-radius: 15px;
            box-shadow: 0 8px 25px rgba(255, 182, 193, 0.3);
            z-index: 1000;
            max-width: 350px;
            animation: slideInRight 0.3s ease;
            font-family: 'Comic Neue', cursive;
            font-weight: 600;
            color: #d63384;
        `;

        // Diferentes colores según el tipo
        switch (type) {
            case 'success':
                toast.style.borderColor = '#25f95a';
                toast.style.color = '#2e7d32';
                break;
            case 'error':
                toast.style.borderColor = '#ff4757';
                toast.style.color = '#c62828';
                break;
            case 'warning':
                toast.style.borderColor = '#ffa500';
                toast.style.color = '#ef6c00';
                break;
        }

        toast.textContent = message;

        // Agregar al DOM
        document.body.appendChild(toast);

        // Auto-remover después de 4 segundos
        setTimeout(() => {
            if (toast.parentNode) {
                toast.style.animation = 'slideOutRight 0.3s ease';
                setTimeout(() => {
                    toast.remove();
                }, 300);
            }
        }, 4000);

        // Remover al hacer click
        toast.addEventListener('click', () => {
            toast.remove();
        });
    }

    // ========================================================================
    // INICIO Y CONTROL DE COMPETENCIAS
    // ========================================================================
    async connectToTikTok() {
        const username = this.elements.usernameInput.value.trim().replace('@', '');

        if (!username) {
            this.showToast('Por favor ingresa un username', 'warning');
            return;
        }

        this.isConnecting = true;
        this.updateConnectionStatus('connecting', `Conectando a @${username}...`);
        this.toggleConnectionControls(false);

        this.socket.emit('connectToTikTok', { username });
    }

    startCompetition() {
        if (!this.isConnected) {
            this.showToast('Primero conecta a un stream de TikTok', 'warning');
            return;
        }

        const duration = parseInt(this.elements.durationInput.value);
        if (duration < 10 || duration > 300) {
            this.showToast('La duración debe estar entre 10 y 300 segundos', 'error');
            return;
        }

        // CRÍTICO: Detener cualquier competencia anterior
        this.stopCompetition();

        // Esperar un momento para asegurar limpieza completa
        setTimeout(() => {
            console.log('🏁 Iniciando nueva competencia...');

            // Reset competencia
            this.competitors.clear();
            this.duration = duration;
            this.timeLeft = duration;

            // Deshabilitar botón de inicio y habilitar de parada
            this.elements.startCompetitionBtn.disabled = true;
            this.elements.stopCompetitionBtn.disabled = false;

            this.startCompetitionTimer();

            console.log(`✅ Competencia iniciada: ${duration} segundos`);
        }, 100);
    }

    stopCompetition() {
        console.log('🛑 Deteniendo competencia...');

        // CRÍTICO: Detener timer PRIMERO
        if (this.timer) {
            clearInterval(this.timer);
            this.timer = null;
            console.log('⏰ Timer detenido');
        }

        // Cambiar estados
        const wasCompeting = this.isCompeting;
        this.isCompeting = false;
        document.body.classList.remove('competing');

        // Rehabilitar controles
        this.elements.startCompetitionBtn.disabled = false;
        this.elements.stopCompetitionBtn.disabled = true;

        // Solo mostrar resultados si había competencia activa
        if (wasCompeting) {
            if (this.competitors.size > 0) {
                console.log(`🏆 Finalizando competencia con ${this.competitors.size} participantes`);
                this.showWinner();
            } else {
                this.showEmptyResults();
            }
        }

        // Actualizar UI
        this.updateCompetitionStatus('Competencia finalizada', 'finished');

        if (wasCompeting) {
            this.showToast('Competencia finalizada', 'info');
        }

        console.log('✅ Competencia detenida completamente');
    }

    // ========================================================================
    // MANEJO DE EVENTOS TIKTOK EN TIEMPO REAL
    // ========================================================================
    handleTikTokEvent(data) {
        // Solo procesar eventos si hay competencia activa
        if (!this.isCompeting) {
            return;
        }

        // ============================================================================
        // LOGS COMPLETOS PARA DEBUGGING - AGREGAR ESTO
        // ============================================================================
        console.log('🔍 === EVENTO COMPLETO RECIBIDO ===');
        console.log('Tipo de evento:', data.type);
        console.log('Datos completos (JSON):', JSON.stringify(data, null, 2));

        if (data.type === 'gift') {
            console.log('💎 === ANÁLISIS DETALLADO DE REGALO ===');
            console.log('data.user completo:', JSON.stringify(data.user, null, 2));
            console.log('data.giftId:', data.giftId);
            console.log('data.giftName:', data.giftName);
            console.log('data.repeatCount:', data.repeatCount);
            console.log('data.diamondCount:', data.diamondCount);
            console.log('data.extendedGiftInfo completo:', JSON.stringify(data.extendedGiftInfo, null, 2));

            console.log('💎 === VERIFICACIÓN DE PROPIEDADES ESPECÍFICAS ===');
            console.log('data.user?.uniqueId:', data.user?.uniqueId);
            console.log('data.user?.nickname:', data.user?.nickname);
            console.log('data.user?.profilePicture:', data.user?.profilePicture);
            console.log('data.user?.profilePictureUrl:', data.user?.profilePictureUrl);
            console.log('data.user?.userDetails:', JSON.stringify(data.user?.userDetails, null, 2));
            console.log('data.extendedGiftInfo?.name:', data.extendedGiftInfo?.name);
            console.log('data.extendedGiftInfo?.diamond_count:', data.extendedGiftInfo?.diamond_count);
            console.log('data.extendedGiftInfo?.diamond_count (sin underscore):', data.extendedGiftInfo?.diamondCount);
        }

        if (data.type === 'chat') {
            console.log('💬 === ANÁLISIS DETALLADO DE CHAT ===');
            console.log('data.user completo:', JSON.stringify(data.user, null, 2));
            console.log('data.comment:', data.comment);
        }

        console.log('🔍 === FIN DEL ANÁLISIS ===\n');
        // ============================================================================

        // Tu código original continúa aquí
        console.log('Evento TikTok recibido:', data);

        switch (data.type) {
            case 'gift':
                this.handleRealGift(data);
                break;
            case 'chat':
                this.handleChatMessage(data);
                break;
            case 'like':
                this.handleLikeEvent(data);
                break;
            case 'follow':
                this.handleFollowEvent(data);
                break;
            case 'stats':
                this.handleStatsUpdate(data);
                break;
            default:
                // Otros eventos los ignoramos durante competencias
                break;
        }
    }

    handleRealGift(giftData) {
        console.log('🎁 === PROCESANDO REGALO EN handleRealGift ===');
        console.log('giftData completo recibido:', JSON.stringify(giftData, null, 2));

        // FILTRO CRÍTICO: Solo procesar regalos completados
        // Evita duplicación de regalos en streak
        if (giftData.giftType === 1 && !giftData.repeatEnd) {
            console.log('⏳ STREAK EN PROGRESO - NO PROCESAR (esperando repeatEnd: true)');
            console.log(`- repeatEnd: ${giftData.repeatEnd}`);
            console.log(`- giftType: ${giftData.giftType}`);
            console.log(`- repeatCount actual: ${giftData.repeatCount}`);
            console.log('🔄 Esperando evento final del streak...\n');
            return; // Salir sin procesar para evitar duplicación
        }

        const username = giftData.user?.uniqueId || 'Usuario Anónimo';
        const giftId = giftData.giftId;
        const giftName = giftData.extendedGiftInfo?.name || giftData.giftName || `Gift ${giftId}`;
        const repeatCount = giftData.repeatCount || 1;
        const coins = giftData.extendedGiftInfo?.diamond_count || 0;

        console.log('Variables extraídas:');
        console.log('- username:', username);
        console.log('- giftId:', giftId);
        console.log('- giftName:', giftName);
        console.log('- repeatCount:', repeatCount);
        console.log('- coins por regalo:', coins);
        console.log('- repeatEnd:', giftData.repeatEnd);
        console.log('- giftType:', giftData.giftType);
        console.log('- coins calculado desde:', coins === 0 ? 'NO HAY COINS' : 'extendedGiftInfo.diamond_count');

        // Si no hay valor, no procesar
        if (coins === 0) {
            console.log(`⚠️ Regalo sin valor: ${giftName} (ID: ${giftId})`);
            console.log('⚠️ RAZÓN: extendedGiftInfo?.diamond_count era 0 o undefined');
            return;
        }

        const totalValue = coins * repeatCount;
        console.log(`💰 REGALO PROCESADO FINAL: ${username} - ${giftName} x${repeatCount} = ${totalValue} monedas`);

        // ACTUALIZAR SIEMPRE - sin filtros de streaming
        if (this.competitors.has(username)) {
            const currentValue = this.competitors.get(username);
            this.competitors.set(username, {
                ...currentValue,
                totalCoins: currentValue.totalCoins + totalValue,
                giftCount: currentValue.giftCount + 1,
                lastGift: { name: giftName, count: repeatCount, coins: totalValue }
            });
            console.log(`📈 Usuario existente actualizado: ${currentValue.totalCoins} + ${totalValue} = ${currentValue.totalCoins + totalValue}`);
        } else {
            this.competitors.set(username, {
                username: username,
                nickname: giftData.user?.nickname || username,
                profilePicture: this.getBestAvatar(giftData.user),
                totalCoins: totalValue,
                giftCount: 1,
                lastGift: { name: giftName, count: repeatCount, coins: totalValue }
            });
            console.log(`🆕 Nuevo usuario agregado con ${totalValue} monedas`);
        }

        // Actualizar ranking inmediatamente
        this.updateRanking();
        console.log(`✅ ${username} contribuyó ${totalValue} monedas (EVENTO FINAL)`);
        console.log('🎁 === FIN PROCESAMIENTO REGALO ===\n');
    }


    getBestAvatar(user) {
        console.log('🖼️ === ANÁLISIS COMPLETO DE AVATAR ===');
        console.log('user objeto completo:', JSON.stringify(user, null, 2));

        // Opción 1: userDetails.userDetails.profilePictureUrls[0] (mejor calidad desde gifts)
        if (user?.userDetails?.userDetails?.profilePictureUrls?.length > 0) {
            const bestUrl = user.userDetails.userDetails.profilePictureUrls[0];
            console.log('✅ Usando userDetails.profilePictureUrls[0] (mejor calidad):', bestUrl);
            return bestUrl;
        }

        // Opción 2: userDetails.profilePictureUrl (desde TikFinity directo)
        if (user?.userDetails?.profilePictureUrl && user.userDetails.profilePictureUrl.trim() !== '') {
            console.log('✅ Usando userDetails.profilePictureUrl:', user.userDetails.profilePictureUrl);
            return user.userDetails.profilePictureUrl;
        }

        // Opción 3: profilePictureUrl principal (eventos de chat)
        if (user?.profilePictureUrl && user.profilePictureUrl.trim() !== '') {
            console.log('✅ Usando profilePictureUrl:', user.profilePictureUrl);
            return user.profilePictureUrl;
        }

        // Opción 4: profilePicture (fallback)
        if (user?.profilePicture && user.profilePicture.trim() !== '') {
            console.log('✅ Usando profilePicture:', user.profilePicture);
            return user.profilePicture;
        }

        // Fallback final
        const fallback = `https://i.pravatar.cc/100?u=${user?.uniqueId || user?.userDetails?.uniqueId || 'default'}`;
        console.log('⚠️ Usando fallback para:', user?.uniqueId || user?.userDetails?.uniqueId);
        console.log('🖼️ === FIN ANÁLISIS AVATAR ===\n');
        return fallback;
    }

    handleChatMessage(chatData) {
        // Durante competencia, solo registramos participación sin mostrar chats
        const username = chatData.user?.uniqueId;
        if (username && !this.competitors.has(username)) {
            // Registrar usuario que participó en chat (con 0 monedas)
            this.competitors.set(username, {
                username: username,
                nickname: chatData.user?.nickname || username,
                profilePicture: this.getBestAvatar(chatData.user),
                totalCoins: 0,
                giftCount: 0,
                lastGift: null
            });
            console.log(`💬 Usuario de chat registrado: ${username}`);
        }
    }

    handleLikeEvent(likeData) {
        // Opcional: registrar likes pero no afectan el ranking principal
        console.log(`❤️ ${likeData.user?.uniqueId} envió ${likeData.likeCount} likes`);
    }

    handleFollowEvent(followData) {
        console.log(`🤝 ${followData.user?.uniqueId} siguió al streamer`);
    }

    handleStatsUpdate(statsData) {
        console.log(`📊 Viewers: ${statsData.viewerCount}`);
    }

    // ========================================================================
    // SISTEMA DE TIMER Y COMPETENCIA
    // ========================================================================
    startCompetitionTimer() {
        // CRÍTICO: Asegurar que no hay timer previo
        if (this.timer) {
            clearInterval(this.timer);
            this.timer = null;
            console.log('⚠️ Timer previo encontrado y limpiado');
        }

        this.isCompeting = true;
        document.body.classList.add('competing');

        console.log(`⏰ Iniciando timer: ${this.timeLeft} segundos`);

        // Actualizar display inmediatamente
        this.updateTimerDisplay();

        this.timer = setInterval(() => {
            this.timeLeft--;
            this.updateTimerDisplay();

            console.log(`⏰ Tiempo restante: ${this.timeLeft}s`);

            // Avisos de tiempo
            if (this.timeLeft === 10) {
                this.showToast('¡10 segundos restantes!', 'warning');
            } else if (this.timeLeft === 5) {
                this.showToast('¡5 segundos finales!', 'error');
            }

            // Finalizar competencia cuando llegue a 0
            if (this.timeLeft <= 0) {
                console.log('⏰ Tiempo agotado - finalizando competencia');
                this.stopCompetition();
            }
        }, 1000);

        this.updateCompetitionStatus('🔥 ¡Competencia Activa!', 'active');
        this.showToast(`¡Competencia iniciada! ${this.duration} segundos`, 'success');
    }

    updateTimerDisplay() {
        const minutes = Math.floor(this.timeLeft / 60);
        const seconds = this.timeLeft % 60;
        this.elements.timerDisplay.textContent =
            `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;

        // Efectos visuales según tiempo restante
        if (this.timeLeft <= 10) {
            this.elements.timerDisplay.style.color = '#ff4757';
            this.elements.timerDisplay.style.animation = 'pulse 1s infinite';
        } else if (this.timeLeft <= 30) {
            this.elements.timerDisplay.style.color = '#ffa500';
        } else {
            this.elements.timerDisplay.style.color = '#ff1493';
            this.elements.timerDisplay.style.animation = 'none';
        }
    }

    // ========================================================================
    // SISTEMA DE RANKING DINÁMICO
    // ========================================================================
    updateRanking() {
        // Convertir Map a array y ordenar por monedas
        const sortedCompetitors = Array.from(this.competitors.values())
            .filter(competitor => competitor.totalCoins > 0) // Solo mostrar quienes enviaron regalos
            .sort((a, b) => b.totalCoins - a.totalCoins)
            .slice(0, 3); // Solo Top 3

        // Limpiar ranking actual
        this.elements.rankingList.innerHTML = '';

        if (sortedCompetitors.length === 0) {
            this.elements.rankingList.innerHTML = `
                <div class="empty-state">
                    <p>Esperando regalos de los ratoncitos generosos 💰</p>
                </div>
            `;
            return;
        }

        // Crear elementos del ranking
        sortedCompetitors.forEach((competitor, index) => {
            const position = index + 1;
            let rankClass = '';
            let medal = '';

            switch (position) {
                case 1:
                    rankClass = 'first';
                    medal = '🥇';
                    break;
                case 2:
                    rankClass = 'second';
                    medal = '🥈';
                    break;
                case 3:
                    rankClass = 'third';
                    medal = '🥉';
                    break;
            }

            const rankItem = document.createElement('div');
            rankItem.className = `rank-item ${rankClass}`;
            rankItem.innerHTML = `
                <span class="rank-position">${medal}</span>
                <span class="rank-user">
                    <img src="${competitor.profilePicture}" 
                         alt="${competitor.username}" 
                         class="avatar"
                         onerror="this.src='https://i.pravatar.cc/100?u=${competitor.username}'">
                    <span title="@${competitor.username}">
                        ${competitor.nickname || competitor.username}
                    </span>
                </span>
                <span class="rank-value" title="${competitor.giftCount} regalos">
                    ${competitor.totalCoins} 💰
                </span>
            `;

            this.elements.rankingList.appendChild(rankItem);
        });
    }

    // ========================================================================
    // CONTROL DE UI Y ESTADOS
    // ========================================================================
    updateCompetitionStatus(message, status) {
        this.elements.competitionStatus.textContent = message;
        this.elements.competitionStatus.className = `competition-status ${status}`;
    }

    toggleControls(enabled) {
        this.elements.startCompetitionBtn.disabled = !enabled;
        this.elements.stopCompetitionBtn.disabled = enabled;
    }

    resetControls() {
        // Limpiar timer si existe
        if (this.timer) {
            clearInterval(this.timer);
            this.timer = null;
        }

        // Reset estados
        this.isCompeting = false;
        this.timeLeft = 0;

        // Reset UI
        this.elements.startCompetitionBtn.disabled = false;
        this.elements.stopCompetitionBtn.disabled = true;

        this.elements.timerDisplay.textContent = '--:--';
        this.elements.timerDisplay.style.color = '#ff1493';
        this.elements.timerDisplay.style.animation = 'none';

        this.updateCompetitionStatus('Esperando nueva competencia...', 'waiting');

        // Limpiar winner section
        this.elements.winnerSection.innerHTML = '';

        // Remover efectos visuales
        document.body.classList.remove('competing');

        console.log('🔄 Controles reseteados completamente');
    }


    toggleConnectionControls(connecting) {
        this.elements.connectBtn.disabled = connecting;
        this.elements.disconnectBtn.disabled = !connecting && !this.isConnected;
        this.elements.usernameInput.disabled = connecting || this.isConnected;

        if (this.isConnected) {
            this.elements.competitionControls.style.display = 'block';
        } else {
            this.elements.competitionControls.style.display = 'none';
        }
    }

    disconnectFromTikTok() {
        if (this.isCompeting) {
            this.stopCompetition();
        }
        this.socket.emit('disconnectFromTikTok');
    }

    // ========================================================================
    // SISTEMA DE ANUNCIO DE GANADORES
    // ========================================================================
    showWinner() {
        if (this.competitors.size === 0) {
            this.showEmptyResults();
            return;
        }

        // Obtener el ganador (mayor cantidad de monedas)
        const winner = Array.from(this.competitors.values())
            .filter(competitor => competitor.totalCoins > 0)
            .sort((a, b) => b.totalCoins - a.totalCoins)[0];

        if (!winner) {
            this.showEmptyResults();
            return;
        }

        // Crear anuncio de ganador
        const winnerHTML = `
            <div class="winner-announcement">
                <h2>🎉 ¡RATONCITO GANADOR! 🎉</h2>
                <h3>@${winner.username}</h3>
                <div class="winner-details">
                    <img src="${winner.profilePicture}" 
                         alt="${winner.username}" 
                         class="winner-avatar"
                         onerror="this.src='https://i.pravatar.cc/100?u=${winner.username}'">
                    <div class="winner-stats">
                        <p><strong>${winner.totalCoins} 💰</strong> Monedas totales</p>
                        <p><strong>${winner.giftCount}</strong> Regalos enviados</p>
                        ${winner.lastGift ? `<p>Último regalo: <strong>${winner.lastGift.name}</strong></p>` : ''}
                    </div>
                </div>
                <p class="winner-message">¡Gracias por apoyar tanto al streamer ratoncito! 🐭💕</p>
                <button class="close-winner" onclick="window.tiktokCompetition.resetForNewCompetition(); this.parentElement.remove()">Cerrar</button>
            </div>
        `;

        this.elements.winnerSection.innerHTML = winnerHTML;

        // Auto-cerrar después de 10 segundos
        setTimeout(() => {
            const announcement = this.elements.winnerSection.querySelector('.winner-announcement');
            if (announcement) {
                this.resetForNewCompetition();
                announcement.remove();
            }
        }, 10000);

        console.log(`🏆 Ganador: @${winner.username} con ${winner.totalCoins} monedas`);
    }

    showEmptyResults() {
        const emptyHTML = `
            <div class="empty-results">
                <div class="empty-icon">🐭💔</div>
                <h3>Sin participantes</h3>
                <p>No hubo regalos durante la competencia</p>
                <p class="suggestion">Intenta con un streamer más activo 💕</p>
            </div>
        `;

        this.elements.winnerSection.innerHTML = emptyHTML;

        // Auto-cerrar después de 5 segundos
        setTimeout(() => {
            this.elements.winnerSection.innerHTML = '';
        }, 5000);
    }

    // ========================================================================
    // ACTUALIZACIÓN DE CONEXIÓN CON AUTO-START
    // ========================================================================
    handleTikTokConnected(data) {
        this.isConnected = true;
        this.isConnecting = false;
        this.currentUsername = data.username;

        this.updateConnectionStatus('connected', `💕 Conectado a @${data.username}`);
        this.showToast(`Conectado exitosamente a @${data.username}!`, 'success');
        this.toggleConnectionControls(false);

        console.log(`✅ Conectado a @${data.username} - Room: ${data.roomId}`);
    }

    resetForNewCompetition() {
        // Limpiar datos de competidores
        this.competitors.clear();

        // Limpiar ranking visual
        this.elements.rankingList.innerHTML = `
        <div class="empty-state">
            <p>Inicia una competencia para ver el ranking de ratoncitos 🐭</p>
        </div>
    `;

        console.log('🔄 Datos limpiados para nueva competencia');
    }

    // ========================================================================
    // FUNCIONES DE UTILIDAD
    // ========================================================================
    formatTime(seconds) {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }

    formatDiamonds(count) {
        if (count >= 1000) {
            return `${(count / 1000).toFixed(1)}K`;
        }
        return count.toString();
    }

    getRandomKawaiiMessage() {
        const messages = [
            '¡Qué ratoncito tan generoso! 🐭💕',
            '¡Increíble regalo! 💰✨',
            '¡Los ratoncitos aman este stream! 🐭❤️',
            '¡Tanta generosidad kawaii! 💝',
            '¡Este stream está en fuego! 🔥💕'
        ];
        return messages[Math.floor(Math.random() * messages.length)];
    }

    // ========================================================================
    // LIMPIEZA Y RESET
    // ========================================================================
    cleanup() {
        console.log('🧹 Limpiando aplicación...');

        // Limpiar timers PRIMERO
        if (this.timer) {
            clearInterval(this.timer);
            this.timer = null;
            console.log('⏰ Timer principal limpiado');
        }

        // Reset estados
        this.isConnected = false;
        this.isConnecting = false;
        this.isCompeting = false;
        this.timeLeft = 0;
        this.competitors.clear();

        // Reset UI
        this.resetControls();
        this.elements.rankingList.innerHTML = `
        <div class="empty-state">
            <p>Inicia una competencia para ver el ranking de ratoncitos 🐭</p>
        </div>
    `;

        // Remover efectos visuales
        document.body.classList.remove('competing');

        console.log('✅ Limpieza completa realizada');
    }

    getTimerStatus() {
        return {
            hasTimer: this.timer !== null,
            isCompeting: this.isCompeting,
            timeLeft: this.timeLeft,
            duration: this.duration
        };
    }

    // ========================================================================
    // ESTADÍSTICAS Y DEBUG
    // ========================================================================
    getCompetitionStats() {
        return {
            participants: this.competitors.size,
            totalCoins: Array.from(this.competitors.values())
                .reduce((total, comp) => total + comp.totalCoins, 0),
            totalGifts: Array.from(this.competitors.values())
                .reduce((total, comp) => total + comp.giftCount, 0),
            timeRemaining: this.timeLeft,
            isActive: this.isCompeting
        };
    }

    logStats() {
        if (this.isCompeting) {
            const stats = this.getCompetitionStats();
            console.log('📊 Competition Stats:', stats);
        }
    }
}

// ============================================================================
// ESTILOS ADICIONALES PARA GANADORES
// ============================================================================
const additionalStyles = document.createElement('style');
additionalStyles.textContent = `
    .winner-announcement {
        position: absolute;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        width: 90%;
        text-align: center;
        padding: 30px;
        background: linear-gradient(135deg, #fff3cd, #ffe8a3);
        border: 3px solid #ffc107;
        border-radius: 25px;
        z-index: 100;
        box-shadow: 0 15px 40px rgba(0,0,0,0.3);
        animation: popupIn 0.5s ease-out;
        font-family: 'Comic Neue', cursive;
    }

    .winner-announcement::before {
        content: "🐭👑✨";
        position: absolute;
        top: -20px;
        left: 50%;
        transform: translateX(-50%);
        font-size: 35px;
        animation: celebration 1s ease-in-out infinite;
    }

    .winner-details {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 20px;
        margin: 20px 0;
    }

    .winner-avatar {
        width: 80px;
        height: 80px;
        border-radius: 50%;
        border: 4px solid #ffd700;
        animation: sparkle-avatar 1.5s ease-in-out infinite;
        box-shadow: 0 4px 15px rgba(255, 215, 0, 0.5);
    }

    .winner-stats {
        text-align: left;
    }

    .winner-stats p {
        margin: 8px 0;
        color: #856404;
        font-weight: 600;
    }

    .winner-message {
        color: #d63384;
        font-weight: 600;
        margin: 20px 0;
    }

    .close-winner {
        padding: 10px 20px;
        background: linear-gradient(135deg, #ff69b4, #ff1493);
        color: white;
        border: none;
        border-radius: 15px;
        font-family: 'Comic Neue', cursive;
        font-weight: 600;
        cursor: pointer;
        transition: transform 0.2s ease;
    }

    .close-winner:hover {
        transform: translateY(-2px);
    }

    .empty-results {
        text-align: center;
        padding: 30px;
        background: linear-gradient(135deg, #ffe8ee, #ffd6e0);
        border-radius: 20px;
        border: 2px solid #ffaab3;
        color: #c62828;
        font-family: 'Comic Neue', cursive;
    }

    .empty-icon {
        font-size: 50px;
        margin-bottom: 15px;
    }

    .suggestion {
        font-style: italic;
        color: #ad1457;
        margin-top: 15px;
    }

    @keyframes popupIn {
        0% {
            transform: translate(-50%, -50%) scale(0.3);
            opacity: 0;
        }
        100% {
            transform: translate(-50%, -50%) scale(1);
            opacity: 1;
        }
    }

    @keyframes celebration {
        0%, 100% { transform: translateX(-50%) scale(1); }
        50% { transform: translateX(-50%) scale(1.2); }
    }

    @keyframes sparkle-avatar {
        0%, 100% { transform: rotate(0deg) scale(1); }
        25% { transform: rotate(-5deg) scale(1.05); }
        75% { transform: rotate(5deg) scale(1.05); }
    }

    .pulse {
        animation: pulse 1s infinite;
    }

    @keyframes pulse {
        0%, 100% { opacity: 1; }
        50% { opacity: 0.7; }
    }
`;
document.head.appendChild(additionalStyles);

// ============================================================================
// INICIALIZACIÓN DE LA APLICACIÓN
// ============================================================================
document.addEventListener('DOMContentLoaded', () => {
    window.tiktokCompetition = new TikTokGiftCompetition();

    console.log('🐭 TikTok Gift Competition Kawaii loaded successfully! 💕');

    // Log estadísticas cada 30 segundos durante competencias
    setInterval(() => {
        if (window.tiktokCompetition && window.tiktokCompetition.isCompeting) {
            window.tiktokCompetition.logStats();
        }
    }, 30000);

    // Cleanup al cerrar ventana
    window.addEventListener('beforeunload', () => {
        if (window.tiktokCompetition) {
            window.tiktokCompetition.cleanup();
        }
    });
});

// Agregar estilos de animación para toasts
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOutRight {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);