const assetImages = {
    hotels: [
        'https://images.unsplash.com/photo-1566073771259-6a8506099945?q=80&w=800',
        'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?q=80&w=800',
        'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?q=80&w=800',
        'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?q=80&w=800',
        'https://images.unsplash.com/photo-1445019980597-93fa8acb246c?q=80&w=800'
    ],
    food: [
        'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?q=80&w=800',
        'https://images.unsplash.com/photo-1552566626-52f8b828add9?q=80&w=800',
        'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?q=80&w=800',
        'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?q=80&w=800',
        'https://images.unsplash.com/photo-1504674900247-0877df9cc836?q=80&w=800'
    ],
    activities: [
        'https://images.unsplash.com/photo-1533240332313-0dbf2f459ea4?q=80&w=800',
        'https://images.unsplash.com/photo-1501555088652-021faa106b9b?q=80&w=800',
        'https://images.unsplash.com/photo-1530789253388-582c481c54b0?q=80&w=800',
        'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?q=80&w=800',
        'https://images.unsplash.com/photo-1506744038136-46273834b3fb?q=80&w=800'
    ],
    transport: [
        'https://images.unsplash.com/photo-1449965024614-23b772437dc9?q=80&w=800',
        'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?q=80&w=800',
        'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?q=80&w=800',
        'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?q=80&w=800',
        'https://images.unsplash.com/photo-1559136555-9303baea8ebd?q=80&w=800'
    ]
};

const cuisineMap = {
    indian: 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?q=80&w=800',
    chinese: 'https://images.unsplash.com/photo-1563245372-f21724e3856d?q=80&w=800',
    italian: 'https://images.unsplash.com/photo-1473093295043-cdd812d0e601?q=80&w=800',
    american: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?q=80&w=800',
    mexican: 'https://images.unsplash.com/photo-1565299585323-38d6b0865b47?q=80&w=800',
    thai: 'https://images.unsplash.com/photo-1559314809-0d155014e29e?q=80&w=800',
    japanese: 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?q=80&w=800',
    french: 'https://images.unsplash.com/photo-1608897013039-887f214b985c?q=80&w=800'
};

const foodTypeMap = {
    breakfast: 'https://images.unsplash.com/photo-1533089860892-a7c6f0a88666?q=80&w=800',
    lunch: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?q=80&w=800',
    dinner: 'https://images.unsplash.com/photo-1544025162-835c2491a13b?q=80&w=800',
    snacks: 'https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?q=80&w=800',
    drinks: 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?q=80&w=800',
    dessert: 'https://images.unsplash.com/photo-1551024601-bec78aea704b?q=80&w=800'
};

export const getAssetImage = (type, id) => {
    const images = assetImages[type] || assetImages.hotels;
    const index = (id || 0) % images.length;
    return images[index];
};

export const getFoodImage = (cuisineType, foodType, id) => {
    if (cuisineType) {
        const c = cuisineType.toLowerCase().trim();
        for (const key of Object.keys(cuisineMap)) {
            if (c.includes(key)) return cuisineMap[key];
        }
    }
    if (foodType) {
        const f = foodType.toLowerCase().trim();
        for (const key of Object.keys(foodTypeMap)) {
            if (f.includes(key)) return foodTypeMap[key];
        }
    }
    // Fallback to random indexed food image if no match
    return getAssetImage('food', id);
};

export const fallbackImage = 'https://images.unsplash.com/photo-1469474968028-56623f02e42e?q=80&w=800';
