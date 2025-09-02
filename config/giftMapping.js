// config/giftMapping.js
/**
 * Mapeo completo de Gift ID a cantidad de coins
 * Basado en datos de 2025 - Los coins son la moneda base de TikTok
 */
export const GIFT_DIAMOND_MAP = {
    // === REGALOS BÁSICOS (1 coin) ===
    5655: 1,     // Rose
    5953: 1,     // TikTok Logo
    5564: 1,     // Ice Cream Cone
    5729: 1,     // Kiss
    5269: 1,     // Like/Heart Me
    5827: 1,     // Heart
    6101: 1,     // Music on Stage
    6102: 1,     // GG
    6103: 1,     // You're awesome
    6104: 1,     // Love you so much
    6105: 1,     // Thumbs Up
    6106: 1,     // Cake Slice
    6107: 1,     // Glow Stick
    6108: 1,     // Love you
    6109: 1,     // Candy Cane
    6110: 1,     // Flame heart
    6111: 1,     // Pumpkin
    6112: 1,     // Squirrel
    6113: 1,     // Wishing Bottle
    6114: 1,     // Go Popular
    6115: 1,     // Club Cheers
    6116: 1,     // Wink Charm

    // === REGALOS DE 2-5 COINS ===
    5487: 2,     // Team Bracelet
    5510: 5,     // Finger Heart
    6201: 5,     // Pomegranate
    6202: 5,     // Popcorn
    6203: 5,     // Sponge cake

    // === REGALOS DE 9-10 COINS ===
    6301: 9,     // Cheer You Up
    6302: 9,     // Club Power
    6401: 10,    // Rosa
    6402: 10,    // Friendship Necklace
    6403: 10,    // Journey Pass
    6404: 10,    // Fruit Plate
    6405: 10,    // Pho
    6406: 10,    // Heart Gaze

    // === REGALOS DE 20-30 COINS ===
    6064: 20,    // Perfume
    6501: 20,    // Sushi Set
    6601: 30,    // Doughnut
    6602: 30,    // Adventure

    // === REGALOS DE 99-100 COINS ===
    6999: 99,    // Paper Crane
    7001: 99,    // Little Crown
    7002: 99,    // Cap
    7003: 99,    // Hat and Mustache
    7004: 99,    // Like-Pop
    7005: 99,    // Love Painting
    7006: 99,    // Bubble Gum
    7007: 99,    // Mark of Love
    7008: 99,    // Rock the Stage
    7009: 99,    // Club Victory
    7010: 99,    // Level-up Sparks
    7011: 99,    // Greeting Heart
    7020: 100,   // Game Controller
    7021: 100,   // Super GG
    7022: 100,   // Tsar
    7023: 100,   // Confetti
    7024: 100,   // Hand Hearts
    7025: 100,   // Marvelous Confetti
    7026: 100,   // Singing Magic

    // === REGALOS DE 149-199 COINS ===
    7030: 149,   // Heart Rain
    7031: 149,   // Bowknot
    7032: 149,   // Big Shout Out
    7033: 149,   // Chatting Popcorn
    7034: 149,   // Mystery Mask
    7035: 149,   // Heart Balloons
    7040: 150,   // Potato Transformation
    7041: 199,   // Love Charger
    6658: 199,   // Sunglasses
    7042: 199,   // Hearts
    7043: 199,   // Garland Headpiece
    7044: 199,   // Love You
    7045: 199,   // Cheer For You
    7046: 199,   // Panther Paws
    7047: 199,   // Flower Festival
    7048: 199,   // Suitcase
    7049: 199,   // Driver Hat
    7050: 199,   // Sparklers
    7051: 199,   // Stinging Bee
    7052: 199,   // Massage for You
    7053: 199,   // Coffee Magic
    7054: 199,   // Meerkat
    7055: 199,   // Dancing Hands
    7056: 199,   // Potato in Paris
    7057: 199,   // Pinch Cheek
    7058: 199,   // Stroke Hair
    7059: 199,   // Cheering Crab
    7060: 199,   // Night Star
    7061: 199,   // Twinkling Star
    7062: 199,   // Wooly Hat
    7063: 199,   // Love Rain
    7064: 199,   // Floating Octopus
    7065: 199,   // Flower Headband

    // === REGALOS DE 200-299 COINS ===
    7070: 200,   // Rilakkuma's ear
    7071: 214,   // Rose Bear
    7072: 249,   // Pinch Face
    7073: 249,   // Candy Bouquet
    7074: 249,   // Star Goggles
    7075: 249,   // Cheer Mic
    7076: 249,   // Bubble Headphones

    // === REGALOS DE 299-300 COINS ===
    7100: 299,   // Gamer 2025
    7101: 299,   // Boxing Gloves
    6526: 299,   // Corgi
    7102: 299,   // Fruit Friends
    7103: 299,   // Naughty Chicken
    7104: 299,   // Play for You
    7105: 299,   // Rock Star
    7106: 299,   // Elephant trunk
    7107: 299,   // Butterfly for You
    7108: 299,   // Starlight Compass
    7109: 299,   // Puppy Kisses
    7110: 299,   // United Heart
    7111: 299,   // LIVE Ranking Crown
    7112: 299,   // Kicker Challenge
    7113: 299,   // TikTok Crown
    7114: 299,   // Rosie's Look
    7115: 299,   // Budding Heart
    7120: 300,   // Camping
    7121: 300,   // Feather Mask

    // === REGALOS DE 349-399 COINS ===
    7130: 349,   // Backing Monkey
    7131: 349,   // Kitten Headband
    7132: 349,   // Colorful Trailing
    7140: 399,   // Forever Rosa
    7141: 399,   // Magic Rhythm
    7142: 399,   // Relaxed Goose
    7143: 399,   // Tom's Hug
    7144: 399,   // Rosie the Rose Bean
    7145: 399,   // Jollie the Joy Bean
    7146: 399,   // Rocky the Rock Bean
    7147: 399,   // Sage the Smart Bean
    7148: 399,   // Sage's Slash
    7149: 399,   // Let butterfly dances
    7150: 399,   // Kitten Kneading
    7151: 399,   // Shoot the Apple
    7152: 399,   // Alien Buddy
    7153: 399,   // You Are Loved
    7154: 399,   // Rosie's Saxophone

    // === REGALOS DE 400-500 COINS ===
    7200: 400,   // Crystal Dreams
    7201: 400,   // Wishing Cake
    7202: 400,   // Mic Champ
    7203: 400,   // Bounce Speakers
    7210: 449,   // Beating Heart
    7211: 449,   // Encore Clap
    7220: 450,   // Fairy Mask
    7221: 450,   // Powerful Mind
    7222: 450,   // Hat of Joy
    7230: 499,   // Pink Dress
    7231: 499,   // Coral
    7232: 499,   // Im Just a Hamster
    7233: 499,   // Hands Up
    7240: 500,   // Eid Sheep
    7241: 500,   // Money Gun
    7242: 500,   // Shashlik
    7243: 500,   // You're Amazing
    7244: 500,   // VR Goggles
    7245: 500,   // DJ Glasses
    7246: 500,   // Manifesting
    7247: 500,   // Couch Potato
    7248: 500,   // Dragon Crown
    7249: 500,   // Star Map Polaris
    7250: 500,   // Racing Helmet
    7251: 500,   // XXXL Flowers
    7252: 500,   // Flower Show
    7253: 500,   // Bunny Hat
    7254: 500,   // Star Map
    7255: 500,   // Gem Gun

    // === REGALOS DE 600-1000 COINS ===
    7300: 600,   // Radiant Wings
    7301: 699,   // Swan
    7302: 700,   // Colorful Wings
    7303: 700,   // Sky Lantern
    7304: 800,   // Suncatcher
    7305: 899,   // Train
    7306: 900,   // Superstar
    7310: 999,   // Travel with You
    7311: 999,   // Lucky Airdrop Box
    7312: 999,   // Trending Figure
    6427: 1000,  // Galaxy/Planet
    7320: 1000,  // Watermelon Love
    7321: 1000,  // Blooming Ribbons
    7322: 1000,  // Silver Sports Car
    7323: 1000,  // Fairy Wings
    7324: 1000,  // Flamingo Groove
    7325: 1000,  // Shiny air balloon
    7326: 1000,  // Sparkle Dance

    // === REGALOS DE 1000+ COINS ===
    7330: 1088,  // Fireworks
    7340: 1200,  // Umbrella of Love
    7350: 1400,  // Vibrant Stage
    7360: 1500,  // Chasing the Dream
    7361: 1500,  // Lover's Lock
    7362: 1500,  // Greeting Card
    7363: 1500,  // Future Encounter
    7364: 1500,  // Under Control
    7365: 1500,  // Racing Debut
    7370: 1599,  // Blooming Heart
    7380: 1799,  // Here We Go
    7390: 1800,  // Love Drop
    7391: 1800,  // Nine-Tailed Fox
    7392: 1899,  // New Year Table
    7400: 1999,  // Rilakkuma Dance
    7401: 1999,  // Star of Red Carpet
    7402: 1999,  // Gift Box
    7403: 1999,  // Cooper Flies Home
    7404: 1999,  // Mystery Firework
    7410: 2000,  // Baby Dragon
    7420: 2150,  // Whale Diving
    7430: 2199,  // Jetski
    7431: 2199,  // Blow Rosie Kisses
    7432: 2199,  // Jollie's Heartland
    7433: 2199,  // Rocky's Punch
    7434: 2199,  // Sage's Coinbot
    7435: 2200,  // Santa's House
    7440: 2500,  // Animal Band
    7441: 2500,  // Xich lo
    7450: 2588,  // Fortune Rush
    6728: 2988,  // Motorcycle
    7460: 2988,  // Pink Dream
    7470: 2999,  // Grand Prix Stage
    7471: 2999,  // Illumination
    7472: 2999,  // Rhythmic Bear
    7473: 2999,  // lenossa's Community Cake
    7474: 2999,  // Level-up Spotlight
    7480: 3000,  // Meteor Shower
    7490: 3999,  // Gift Box (large)
    7491: 3999,  // Sakura Train
    7500: 4000,  // Cosy Nights
    7510: 4088,  // Neon Caravan
    7520: 4500,  // Your Concert
    7530: 4888,  // Private Jet
    7531: 4888,  // Leon the Kitten
    7532: 4888,  // Fiery Dragon
    7533: 4888,  // Signature Jet
    7540: 4999,  // Tom's Love
    7541: 4999,  // Sage's Venture
    7550: 5000,  // Flying Jets
    7560: 5500,  // Wolf
    7570: 5999,  // Devoted Heart
    7580: 6000,  // Future City
    7581: 6000,  // Sam in New City
    7582: 6000,  // Work Hard Play Harder
    7583: 6000,  // Strong Finish
    7590: 6599,  // Lili the Leopard
    7600: 6999,  // Celebration Time
    7601: 6999,  // Happy Party
    7610: 7000,  // Sports Car
    7620: 7999,  // Star Throne
    7630: 9699,  // Leon and Lili
    7640: 9999,  // Leo Star Sign
    7650: 10000, // Interstellar
    7651: 10000, // Sunset Speedway
    7652: 10000, // Luxury Yacht
    7653: 10000, // Henry
    7654: 10999, // Falcon
    7660: 12000, // Rilakkuma's summer vacation
    7661: 12000, // Red Lightning
    7662: 12000, // Mountains
    7670: 12999, // Level-up Spectacle
    7680: 14999, // Chrono Rewinder
    7681: 14999, // Fate Sphere
    7682: 14999, // Crystal Heart
    7690: 15000, // Rosa Nebula
    7691: 15000, // Future Journey
    7692: 15000, // Party On&On
    7700: 17000, // Amusement Park
    7710: 18000, // Diamond flight
    7720: 19999, // Fly Love
    7730: 20000, // TikTok Shuttle
    7731: 20000, // Premium Shuttle
    7740: 23999, // Infinite Heart
    7750: 25999, // Stellar Ark
    7751: 25999, // Light Castle
    7752: 25999, // Phoenix
    7753: 25999, // Adam's Dream
    7754: 25999, // Griffin
    7760: 26999, // Dragon Flame
    7770: 29999, // Lion
    7771: 29999, // Golden Car
    7780: 34000, // Leon and Lion

    // === REGALOS ÉPICOS (35000+ coins) ===
    7800: 34999, // TikTok Universe+
    7810: 39999, // TikTok Stars
    7811: 39999, // Thunder Falcon
    7820: 41999, // Fire Phoenix
    7830: 42999, // King Leonardo
    7831: 42999, // Magic Marcia
    7832: 42999, // Pegasus
    8999: 44999, // TikTok Universe (EL MÁS CARO)
};

/**
 * Obtiene los coins de un regalo
 */
export function getGiftDiamonds(giftId, fallback = 0) {
    return GIFT_DIAMOND_MAP[giftId] ?? fallback;
}

/**
 * Verifica si un regalo está mapeado
 */
export function isGiftMapped(giftId) {
    return giftId in GIFT_DIAMOND_MAP;
}

/**
 * Log para regalos no mapeados
 */
export function logUnmappedGift(giftId, giftName) {
    console.log(`⚠️ REGALO NO MAPEADO: ID ${giftId} (${giftName})`);
    console.log(`   Agrega: ${giftId}: X,    // ${giftName}`);
}

/**
 * Obtiene la categoría del regalo por valor de coins
 */
export function getGiftCategory(coins) {
    if (coins < 5) return 'BÁSICO';
    if (coins < 20) return 'BAJO';
    if (coins < 100) return 'MEDIO';
    if (coins < 300) return 'CARO';
    if (coins < 1000) return 'PREMIUM';
    if (coins < 5000) return 'LUJO';
    if (coins < 35000) return 'SUPER PREMIUM';
    return 'ÉPICO';
}

/**
 * Lista los regalos por categoría
 */
export function getGiftsByCategory(category) {
    return Object.entries(GIFT_DIAMOND_MAP)
        .filter(([_, coins]) => getGiftCategory(coins) === category)
        .map(([id, coins]) => ({ id: parseInt(id), coins }));
}

/**
 * Obtiene estadísticas del mapeo
 */
export function getMappingStats() {
    const gifts = Object.values(GIFT_DIAMOND_MAP);
    return {
        totalGifts: gifts.length,
        minCoins: Math.min(...gifts),
        maxCoins: Math.max(...gifts),
        avgCoins: gifts.reduce((a, b) => a + b, 0) / gifts.length,
        categories: {
            'BÁSICO': getGiftsByCategory('BÁSICO').length,
            'BAJO': getGiftsByCategory('BAJO').length,
            'MEDIO': getGiftsByCategory('MEDIO').length,
            'CARO': getGiftsByCategory('CARO').length,
            'PREMIUM': getGiftsByCategory('PREMIUM').length,
            'LUJO': getGiftsByCategory('LUJO').length,
            'SUPER PREMIUM': getGiftsByCategory('SUPER PREMIUM').length,
            'ÉPICO': getGiftsByCategory('ÉPICO').length,
        }
    };
}

/**
 * Busca regalos por nombre (útil para debugging)
 */
export function findGiftsByName(searchTerm) {
    const results = [];
    Object.entries(GIFT_DIAMOND_MAP).forEach(([id, coins]) => {
        // Aquí podrías agregar un mapeo de ID a nombre si lo necesitas
        results.push({ id: parseInt(id), coins });
    });
    return results;
}

/**
 * Convierte coins a valor USD aproximado
 */
export function coinsToUSD(coins) {
    // Basado en: 100 coins ≈ $1.33 USD
    return (coins * 1.33) / 100;
}