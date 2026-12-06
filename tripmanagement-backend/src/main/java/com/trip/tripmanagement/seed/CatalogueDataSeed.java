package com.trip.tripmanagement.seed;

import java.math.BigDecimal;
import java.util.List;

public class CatalogueDataSeed {

    public record DestSeed(
            String name, String state, String region, String category, String climate,
            String bestSeason, String crowdLevel, String shortIntro, String description,
            String idealDuration, String attractions, String culture, String cuisines,
            String localTransport, String nearby, String tips, String budgetRange,
            String popularCategories, BigDecimal startingPrice, String imageUrl,
            String gallery, Double lat, Double lon,
            List<HotelSeed> hotels, List<FoodSeed> foods, List<ActivitySeed> activities,
            List<TransportSeed> transports
    ) {}

    public record HotelSeed(
            String name, String locality, String hotelType, int stars, BigDecimal costPerNight,
            int availableRooms, String roomTypes, String amenities, String description, String imageUrl
    ) {}

    public record FoodSeed(
            String restaurantName, String foodType, String cuisineType, String description,
            boolean veg, boolean jain, String mealPlan, String diningTimes, BigDecimal cost, String imageUrl
    ) {}

    public record ActivitySeed(
            String name, String category, String location, int durationHours, BigDecimal cost,
            String ageRestriction, String suitableCategories, String description, String facilities,
            String safetyInfo, String imageUrl
    ) {}

    public record TransportSeed(
            String mode, String provider, String departureCity, String arrivalCity,
            int durationHours, int seats, BigDecimal cost, String vehicleType,
            String description, String imageUrl
    ) {}

    // Diverse curated Unsplash photography per category
    public static final String[] HOTEL_BUDGET_IMGS = {
        "https://images.unsplash.com/photo-1555854877-bab0e564b8d5?q=80&w=900",
        "https://images.unsplash.com/photo-1590490360182-c33d57733427?q=80&w=900",
        "https://images.unsplash.com/photo-1631049307264-da0ec9d70304?q=80&w=900",
        "https://images.unsplash.com/photo-1595576508898-0ad5c879a061?q=80&w=900"
    };
    public static final String[] HOTEL_BOUTIQUE_IMGS = {
        "https://images.unsplash.com/photo-1566073771259-6a8506099945?q=80&w=900",
        "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?q=80&w=900",
        "https://images.unsplash.com/photo-1584132967334-10e028bd69f7?q=80&w=900",
        "https://images.unsplash.com/photo-1571896349842-33c89424de2d?q=80&w=900"
    };
    public static final String[] HOTEL_RESORT_IMGS = {
        "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?q=80&w=900",
        "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?q=80&w=900",
        "https://images.unsplash.com/photo-1571003123894-1f0594d2b5d9?q=80&w=900",
        "https://images.unsplash.com/photo-1564501049412-61c2a3083791?q=80&w=900"
    };
    public static final String[] HOTEL_LUXURY_IMGS = {
        "https://images.unsplash.com/photo-1618773928121-c32242e63f39?q=80&w=900",
        "https://images.unsplash.com/photo-1596436889106-be35e843f6a6?q=80&w=900",
        "https://images.unsplash.com/photo-1551882547-ff40c0d5b9af?q=80&w=900",
        "https://images.unsplash.com/photo-1445019980597-93fa8acb246c?q=80&w=900"
    };

    public static final String[] FOOD_IMGS = {
        "https://images.unsplash.com/photo-1585937421612-70a008356fbe?q=80&w=900",
        "https://images.unsplash.com/photo-1565557623262-b51c2513a641?q=80&w=900",
        "https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?q=80&w=900",
        "https://images.unsplash.com/photo-1601050690597-df0568f70950?q=80&w=900",
        "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?q=80&w=900",
        "https://images.unsplash.com/photo-1504674900247-0877df9cc836?q=80&w=900",
        "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?q=80&w=900",
        "https://images.unsplash.com/photo-1533089860892-a7c6f0a88666?q=80&w=900",
        "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?q=80&w=900",
        "https://images.unsplash.com/photo-1544025162-835c2491a13b?q=80&w=900",
        "https://images.unsplash.com/photo-1551024601-bec78aea704b?q=80&w=900",
        "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?q=80&w=900"
    };

    public static final String[] ACT_WATER_IMG = {
        "https://images.unsplash.com/photo-1544551763-46a013bb70d5?q=80&w=900",
        "https://images.unsplash.com/photo-1530053969600-caed2596d242?q=80&w=900"
    };
    public static final String[] ACT_TREK_IMG = {
        "https://images.unsplash.com/photo-1551632811-561732d1e306?q=80&w=900",
        "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?q=80&w=900"
    };
    public static final String[] ACT_HERITAGE_IMG = {
        "https://images.unsplash.com/photo-1524492412937-b28074a5d7da?q=80&w=900",
        "https://images.unsplash.com/photo-1599661046289-e31897846e41?q=80&w=900"
    };
    public static final String[] ACT_WILDLIFE_IMG = {
        "https://images.unsplash.com/photo-1561731216-c3a4d99437d5?q=80&w=900",
        "https://images.unsplash.com/photo-1516426122078-c23e76319801?q=80&w=900"
    };
    public static final String[] ACT_CAMP_IMG = {
        "https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?q=80&w=900",
        "https://images.unsplash.com/photo-1533240332313-0dbf2f459ea4?q=80&w=900"
    };
    public static final String[] ACT_CULTURE_IMG = {
        "https://images.unsplash.com/photo-1561361513-2d000a50f0dc?q=80&w=900",
        "https://images.unsplash.com/photo-1506744038136-46273834b3fb?q=80&w=900"
    };

    public static final String TRANS_CAR_IMG = "https://images.unsplash.com/photo-1449965024614-23b772437dc9?q=80&w=900";
    public static final String TRANS_SUV_IMG = "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?q=80&w=900";
    public static final String TRANS_BUS_IMG = "https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?q=80&w=900";
    public static final String TRANS_TRAIN_IMG = "https://images.unsplash.com/photo-1474487548417-781cb71495f3?q=80&w=900";
    public static final String TRANS_FLIGHT_IMG = "https://images.unsplash.com/photo-1436491865332-7a61a109cc05?q=80&w=900";
    public static final String TRANS_FERRY_IMG = "https://images.unsplash.com/photo-1500514966906-fe245eea9344?q=80&w=900";

    public static List<DestSeed> getDestinations() {
        return List.of(
            dest("Goa", "Goa", "West India", "Beach", "Tropical Coastal", "November - February", "High",
                "Sun-soaked beaches, Portuguese heritage, vibrant shacks, and thrilling water sports.",
                "Goa blends golden Arabian Sea coastlines with centuries-old Indo-Portuguese architecture, spice plantations, and laid-back coastal villages across North and South Goa.",
                "4-5 Days", "Baga Beach, Fort Aguada, Basilica of Bom Jesus, Dudhsagar Falls, Palolem Beach",
                "Konkani-Portuguese festivals, Shigmo, Carnival, and acoustic sunset beach culture.",
                "Goan Fish Curry, Pork Vindaloo, Prawn Balchao, Chicken Xacuti, Bebinca",
                "Scooter rentals, Konkan Railway (Madgaon/Thivim), Dabolim & Mopa airports, app cabs.",
                "Gokarna (140 km), Karwar (95 km), Tarkarli (110 km)",
                "Rent a two-wheeler for North Goa lanes; choose South Goa (Palolem/Agonda) for quieter stays.",
                "₹8,000 - ₹25,000", "FRIENDS,COLLEGE,HONEYMOON,FAMILY", 7499,
                "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?q=80&w=1200", 15.2993, 74.1240,
                "Goan Coastal", "Baga, Calangute, Candolim, Palolem",
                "Scuba at Grande Island", "Dudhsagar Jeep & Spice Tour", "Mandovi Sunset River Cruise", "Fontainhas Heritage Walk", "Parasailing at Calangute", "Kayaking in Sal Backwaters"),

            dest("Manali", "Himachal Pradesh", "North India", "Hill Station", "Alpine Mountain", "October - June", "High",
                "Snow-dusted Himalayan peaks, pine valleys, cafes in Old Manali, and Solang adventure.",
                "Nestled in the Kullu Valley along the Beas River, Manali is a year-round mountain hub for trekkers, honeymooners, and college groups seeking snow, cedar forests, and alpine passes.",
                "4-6 Days", "Solang Valley, Rohtang Pass, Atal Tunnel, Hadimba Devi Temple, Old Manali, Jogini Falls",
                "Kulluvi folk traditions, Hadimba wood-carved temple architecture, and mountain cafe culture.",
                "Himachali Dham, Siddu, Babru, Trout Fish, Tibetan Thukpa & Momos",
                "Overnight Volvo buses from Delhi/Chandigarh, Bhuntar airport (50 km), local taxis & bikes.",
                "Kasol (75 km), Kullu (40 km), Sissu (40 km via Atal Tunnel)",
                "Carry layered woolens even in summer; book Rohtang permits online in advance.",
                "₹9,000 - ₹22,000", "ADVENTURE,COLLEGE,FRIENDS,HONEYMOON", 8999,
                "https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?q=80&w=1200", 32.2432, 77.1892,
                "Himachali", "Mall Road, Old Manali, Solang Valley, Vashisht",
                "Solang Valley Paragliding", "Beas River White-Water Rafting", "Jogini Waterfall Guided Trek", "Atal Tunnel & Sissu Snow Excursion", "Old Manali Riverside Camping", "Hadimba & Vashisht Cultural Walk"),

            dest("Shimla", "Himachal Pradesh", "North India", "Hill Station", "Cool Temperate", "March - June, Dec - Jan", "Moderate",
                "Colonial-era ridge promenades, toy-train rides, and cedar-lined Himalayan viewpoints.",
                "The former summer capital of British India, Shimla charms visitors with Mall Road, Neo-Gothic Christ Church, Kufri snow ridges, and the UNESCO Kalka-Shimla Toy Train.",
                "3-4 Days", "The Ridge, Mall Road, Jakhu Temple, Kufri, Viceregal Lodge, Mashobra",
                "Pahadi heritage blended with Victorian hill-station architecture and bustling Lakkar Bazaar crafts.",
                "Chana Madra, Babru, Tudkiya Bhath, Sidu, Bakery Pastries on Mall Road",
                "Kalka-Shimla Toy Train, Chandigarh-Shimla highway cabs, local pedestrian Mall Road.",
                "Kufri (16 km), Chail (44 km), Naldehra (22 km)",
                "Mall Road is vehicle-free; wear comfortable walking shoes for steep hill paths.",
                "₹7,500 - ₹18,000", "FAMILY,SCHOOL,HONEYMOON,PARENT", 7999,
                "https://images.unsplash.com/photo-1597074866923-dc0589150358?q=80&w=1200", 31.1048, 77.1734,
                "Pahadi", "Mall Road, The Ridge, Mashobra, Kufri",
                "Kalka-Shimla Heritage Toy Train Experience", "Kufri Alpine Ridge & Yak Ride", "Viceregal Lodge & Colonial Walk", "Mashobra Cedar Forest Nature Trail", "Jakhu Hill Cable Car & Temple Visit", "Lakkar Bazaar Woodcraft & Food Walk"),

            dest("Jaipur", "Rajasthan", "West India", "Heritage", "Semi-Arid", "October - March", "High",
                "The Pink City of royal Rajput forts, astronomical observatories, and vibrant bazaars.",
                "Jaipur, Rajasthan's capital, showcases Amber Fort, Hawa Mahal, City Palace, and Jantar Mantar alongside block-printed textiles, gemstones, and royal Rajasthani hospitality.",
                "3-4 Days", "Amber Fort, Hawa Mahal, City Palace, Jantar Mantar, Nahargarh Fort, Jal Mahal",
                "Rajput royal heritage, puppetry, Ghoomar folk dance, and Johari/Bapu Bazaar craftsmanship.",
                "Dal Baati Churma, Pyaz Kachori, Laal Maas, Ghewar, Lassi at MI Road",
                "Jaipur Metro, e-rickshaws in Walled City, Jaipur International Airport, Shatabdi trains.",
                "Pushkar (145 km), Ajmer (135 km), Abhaneri Stepwell (95 km)",
                "Start fort visits at 8:30 AM to beat midday sun; buy the composite monument ticket.",
                "₹7,000 - ₹20,000", "FAMILY,SCHOOL,COLLEGE,CULTURAL", 6999,
                "https://images.unsplash.com/photo-1599661046289-e31897846e41?q=80&w=1200", 26.9124, 75.7873,
                "Rajasthani", "MI Road, Amber, Bani Park, C-Scheme",
                "Amber Fort & Sheesh Mahal Guided Tour", "Nahargarh Sunset & Stepwell Walk", "Chokhi Dhani Folk & Cultural Evening", "Pink City Heritage & Bazaar Walk", "Block-Printing Craft Workshop at Sanganer", "Jaipur Street Food & Lassi Trail"),

            dest("Udaipur", "Rajasthan", "West India", "Romantic", "Warm Semi-Arid", "September - March", "Moderate",
                "City of Lakes with marble palaces, sunset boat rides, and Aravalli hill views.",
                "Set around Lake Pichola and Fateh Sagar Lake, Udaipur is celebrated for its lakeside havelis, City Palace complex, miniature paintings, and serene rooftop dining.",
                "3-4 Days", "City Palace, Lake Pichola, Jag Mandir, Saheliyon Ki Bari, Monsoon Palace, Bagore Ki Haveli",
                "Mewar royal traditions, Dharohar folk dance, and Pichwai miniature art.",
                "Dal Baati Churma, Ker Sangri, Mirchi Bada, Mewari Thali, Malpua",
                "Auto-rickshaws in Old City, Maharana Pratap Airport, Mewar Express rail.",
                "Kumbhalgarh Fort (84 km), Chittorgarh (115 km), Mount Abu (165 km)",
                "Book rooftop lake-view dinners early during winter peak; Old City lanes are narrow for large buses.",
                "₹9,000 - ₹28,000", "HONEYMOON,COUPLE,FAMILY,LUXURY", 9999,
                "https://images.unsplash.com/photo-1615836245337-f5b9b2303f10?q=80&w=1200", 24.5854, 73.7125,
                "Mewari", "Lake Pichola, Fateh Sagar, Lal Ghat, Ambamata",
                "Lake Pichola Sunset Boat Cruise", "Udaipur City Palace & Crystal Gallery Tour", "Bagore Ki Haveli Folk Dance Show", "Monsoon Palace Aravalli Sunset Drive", "Mewari Miniature Painting Workshop", "Old City Ghat & Spice Walk"),

            dest("Varanasi", "Uttar Pradesh", "North India", "Spiritual", "Subtropical", "October - March", "High",
                "Ancient riverfront ghats, evening Ganga Aarti, and timeless spiritual heritage.",
                "One of the world's oldest continuously inhabited cities, Varanasi centers on the sacred Ganges ghats, Kashi Vishwanath Corridor, Sarnath Buddhist stupas, and Banarasi silk weaving.",
                "2-3 Days", "Dashashwamedh Ghat, Kashi Vishwanath Temple, Assi Ghat, Sarnath, Ramnagar Fort",
                "Classical Hindustani music, dawn boat rituals, and centuries-old Banarasi handloom weaving.",
                "Kachori Sabzi, Tamatar Chaat, Banarasi Paan, Malaiyyo (winter), Thandai & Lassi",
                "Cycle-rickshaws & e-rickshaws near ghats, Lal Bahadur Shastri Airport, Vande Bharat Express.",
                "Sarnath (10 km), Prayagraj (120 km), Vindhyachal (75 km)",
                "Take a sunrise boat ride from Assi Ghat for calm views before crowds gather.",
                "₹5,500 - ₹15,000", "PILGRIMAGE,PARENT,FAMILY,CULTURAL", 5999,
                "https://images.unsplash.com/photo-1561361513-2d000a50f0dc?q=80&w=1200", 25.3176, 82.9739,
                "Banarasi", "Assi Ghat, Dashashwamedh, Cantonment, Sarnath",
                "Sunrise Ganges Boat Ride & Ghat Tour", "Evening Ganga Aarti Reserved Viewing", "Sarnath Buddhist Heritage Excursion", "Banarasi Silk Weaver Quarter Walk", "Old Kashi Street Food & Chaat Trail", "Subah-e-Banaras Classical Music Morning"),

            dest("Rishikesh", "Uttarakhand", "North India", "Adventure", "Foothill Temperate", "September - June", "Moderate",
                "White-water Ganga rafting, yoga ashrams, suspension bridges, and Himalayan camps.",
                "Where the Ganges emerges from the Himalayas, Rishikesh pairs adrenaline-filled Grade III-IV river rafting and bungee jumping with tranquil yoga retreats and riverside aarti.",
                "3-4 Days", "Laxman Jhula, Ram Jhula, Triveni Ghat, Beatles Ashram, Shivpuri, Neer Garh Waterfall",
                "International yoga capital, Parmarth Niketan evening aarti, and riverside acoustic culture.",
                "Ayurvedic Satvik Thali, Aloo Puri, Garhwali Kafuli, Herbal Teas, Riverside Bakery Bowls",
                "Jolly Grant Airport (20 km), Haridwar railway station (25 km), local Vikram autos & scooters.",
                "Haridwar (25 km), Devprayag (70 km), Mussoorie (75 km)",
                "Rishikesh is predominantly vegetarian and alcohol-free; wear quick-dry gear for rafting.",
                "₹6,000 - ₹16,000", "ADVENTURE,COLLEGE,FRIENDS,SOLO", 6499,
                "https://images.unsplash.com/photo-1594951167664-884878a48b32?q=80&w=1200", 30.0869, 78.2676,
                "Garhwali & Satvik", "Tapovan, Shivpuri, Laxman Jhula, Swarg Ashram",
                "Shivpuri to Rishikesh 16km River Rafting", "Riverside Bonfire & Beach Camping", "Sunrise Hatha Yoga & Meditation Session", "Neer Garh Waterfall Trek", "Beatles Ashram Street Art & History Walk", "Parmarth Niketan Evening Ganga Aarti"),

            dest("Darjeeling", "West Bengal", "East India", "Hill Station", "Cool Mountain", "March - May, Oct - Dec", "Moderate",
                "Emerald tea gardens, Kanchenjunga sunrises, and the UNESCO Himalayan Toy Train.",
                "Perched on a Himalayan ridge, Darjeeling is famous for first-flush Orthodox teas, Tiger Hill golden sunrises over Kanchenjunga, and Tibetan-Nepali cultural warmth.",
                "3-5 Days", "Tiger Hill, Batasia Loop, Darjeeling Himalayan Railway, Happy Valley Tea Estate, Padmaja Zoo",
                "Gorkha, Lepcha, and Tibetan heritage, monastery prayer flags, and colonial tea bungalows.",
                "Darjeeling Tea Tasting, Steamed Momos, Thukpa, Churpee, Alu Dum, Glenary's Bakes",
                "Bagdogra Airport (70 km), NJP Railway Station (72 km), shared Sumos & Toy Train.",
                "Mirik (50 km), Kalimpong (50 km), Gangtok (98 km)",
                "Leave by 4:00 AM for Tiger Hill sunrise; carry cash for local tea stalls and markets.",
                "₹8,000 - ₹19,000", "FAMILY,COUPLE,SCHOOL,NATURE", 8499,
                "https://images.unsplash.com/photo-1544634076-a90160ddf44c?q=80&w=1200", 27.0410, 88.2663,
                "Himalayan & Bengali", "Mall Road, Chowrasta, Lebong, Ghoom",
                "Tiger Hill Sunrise & Batasia Loop Tour", "Happy Valley Tea Estate Tasting Walk", "Darjeeling Himalayan Toy Train Joyride", "Ghoom Monastery & Peace Pagoda Circuit", "Himalayan Mountaineering Institute & Zoo", "Chowrasta Momo & Bakery Food Trail"),

            dest("Munnar", "Kerala", "South India", "Nature", "Cool Highland", "September - March", "Moderate",
                "Rolling emerald tea plantations, misty Western Ghats peaks, and spice valleys.",
                "Situated at the confluence of three mountain streams in Kerala's Idukki district, Munnar offers endless carpets of tea estates, Eravikulam National Park, and cardamom hills.",
                "3-4 Days", "Eravikulam National Park, Tea Museum, Mattupetty Dam, Top Station, Echo Point, Kundala Lake",
                "Plantation heritage, Malayalam hospitality, and Nilgiri tahr wildlife conservation.",
                "Kerala Appam & Stew, Malabar Parotta, Puttu & Kadala, Cardamom Tea, Banana Chips",
                "Cochin Airport (110 km), Aluva railway station (110 km), hill-road private cabs.",
                "Thekkady (90 km), Marayoor (40 km), Kochi (130 km)",
                "Eravikulam National Park closes during Feb-Mar calving season; book park tickets early.",
                "₹8,500 - ₹20,000", "HONEYMOON,FAMILY,NATURE,COUPLE", 8999,
                "https://images.unsplash.com/photo-1590050752117-238cb0fb12b1?q=80&w=1200", 10.0889, 77.0595,
                "Kerala Highland", "Chinnakanal, Pallivasal, Munnar Town, Devikulam",
                "Kolukkumalai Sunrise Jeep Safari", "Eravikulam National Park Wildlife Walk", "Tea Plantation & Factory Tasting Tour", "Mattupetty Dam Boating & Echo Point", "Spice Garden Guided Walk", "Kathakali & Kalaripayattu Evening Show"),

            dest("Ooty", "Tamil Nadu", "South India", "Hill Station", "Pleasant Highland", "October - June", "Moderate",
                "Nilgiri Mountain Railway, botanical gardens, and misty eucalyptus-clad hills.",
                "Known as the Queen of Hill Stations, Ooty in the Nilgiris delights families and school groups with Doddabetta Peak, heritage botanical gardens, and homemade chocolates.",
                "3-4 Days", "Botanical Gardens, Ooty Lake, Doddabetta Peak, Nilgiri Mountain Railway, Rose Garden, Pykara Falls",
                "Toda tribal heritage, Nilgiri tea culture, and colonial hill-station estates.",
                "Ooty Homemade Chocolates, Nilgiri Varkey, South Indian Filter Coffee, Chettinad Meals",
                "Coimbatore Airport (88 km), Mettupalayam-Ooty Toy Train, local cabs.",
                "Coonoor (20 km), Mudumalai (40 km), Mysore (125 km)",
                "Include Coonoor's Sim's Park and Dolphin's Nose in your itinerary via the Toy Train.",
                "₹7,000 - ₹17,000", "FAMILY,SCHOOL,HONEYMOON,PARENT", 7499,
                "https://images.unsplash.com/photo-1589308078059-be1415eab4c3?q=80&w=1200", 11.4102, 76.6950,
                "Nilgiri & Tamil", "Charring Cross, Lovedale, Fern Hill, Coonoor Road",
                "Nilgiri Mountain Toy Train Ride", "Doddabetta Peak & Tea Factory Visit", "Ooty Lake Pedal Boating", "Government Botanical & Rose Garden Tour", "Pykara Lake & Waterfalls Excursion", "Artisanal Chocolate & Tea Tasting"),

            dest("Srinagar", "Jammu & Kashmir", "North India", "Romantic", "Alpine Valley", "April - October", "High",
                "Shikara rides on Dal Lake, Mughal terraced gardens, and cedar houseboats.",
                "The summer jewel of Kashmir, Srinagar enchants travelers with Dal and Nigeen Lakes, ornate walnut-wood houseboats, Shalimar Bagh, and snow-capped Zabarwan ranges.",
                "4-5 Days", "Dal Lake, Mughal Gardens (Nishat & Shalimar), Shankaracharya Temple, Hazratbal, Old City",
                "Kashmiri hospitality, Pashmina weaving, papier-mache crafts, and Sufi traditions.",
                "Kashmiri Wazwan, Rogan Josh, Dum Aloo, Noon Chai, Saffron Kahwa, Sheermal",
                "Sheikh ul-Alam Airport (12 km), Shikaras on Dal Lake, local tourist cabs.",
                "Gulmarg (50 km), Pahalgam (90 km), Sonamarg (80 km)",
                "Stay one night in a Dal Lake houseboat and another in a quiet Nigeen or Boulevard hotel.",
                "₹12,000 - ₹30,000", "HONEYMOON,FAMILY,COUPLE,LUXURY", 12999,
                "https://images.unsplash.com/photo-1543739225-c651792697b0?q=80&w=1200", 34.0837, 74.7973,
                "Kashmiri", "Dal Lake Boulevard, Nigeen Lake, Rajbagh, Lal Chowk",
                "Sunset Shikara Ride & Floating Market", "Mughal Gardens Heritage Circuit", "Gulmarg Gondola Day Excursion", "Kashmiri Pashmina & Papier-Mache Studio", "Traditional Wazwan Culinary Experience", "Pahalgam Lidder Valley Day Trip"),

            dest("Leh", "Ladakh", "North India", "Adventure", "High-Altitude Desert", "May - September", "Moderate",
                "Turquoise Pangong Lake, high mountain passes, and centuries-old Buddhist monasteries.",
                "At 3,500 meters, Leh-Ladakh offers stark trans-Himalayan landscapes, Nubra Valley sand dunes, Magnetic Hill, and vibrant Hemis and Thiksey monasteries.",
                "6-8 Days", "Pangong Tso, Nubra Valley, Khardung La, Thiksey Monastery, Shanti Stupa, Magnetic Hill",
                "Tibetan Buddhist monastic festivals, Ladakhi mud-brick architecture, and apricot orchards.",
                "Ladakhi Thukpa, Skyu, Butter Tea (Gur Gur Chai), Apricot Jam, Momos",
                "Kushok Bakula Rimpochee Airport, Leh-Manali/Srinagar highways, local Leh union cabs.",
                "Nubra Valley (120 km), Pangong Lake (160 km), Tso Moriri (220 km)",
                "Rest 24-48 hours in Leh on arrival for altitude acclimatization; carry Inner Line Permits.",
                "₹18,000 - ₹45,000", "ADVENTURE,FRIENDS,COLLEGE,SOLO", 18999,
                "https://images.unsplash.com/photo-1544321689-53e7f9ddfb8d?q=80&w=1200", 34.1526, 77.5771,
                "Ladakhi & Tibetan", "Changspa Road, Fort Road, Karzoo, Shey",
                "Pangong Tso Overnight Lake Camp", "Khardung La & Nubra Valley Camel Safari", "Thiksey & Hemis Monastery Cultural Tour", "Indus & Zanskar Sangam River Rafting", "Shanti Stupa Sunset & Leh Palace Walk", "Ladakhi Kitchen & Apricot Tasting"),

            dest("Andaman", "Andaman & Nicobar", "Islands", "Beach", "Tropical Island", "October - May", "Moderate",
                "Crystal-clear turquoise lagoons, coral reefs, and pristine white-sand beaches.",
                "An archipelago in the Bay of Bengal, the Andaman Islands feature Radhanagar Beach on Havelock, Ross Island ruins, Cellular Jail history, and world-class scuba diving.",
                "5-6 Days", "Radhanagar Beach, Cellular Jail, Elephant Beach, Neil Island, Ross Island, Baratang",
                "Island conservation culture, Cellular Jail Light & Sound history, and marine eco-tourism.",
                "Island Grilled Seafood, Coconut Prawn Curry, Fresh Tropical Fruit Bowls, Bengali & South Indian",
                "Veer Savarkar Airport (Port Blair), Makruzz/Nautika inter-island ferries.",
                "Havelock Island (57 km ferry), Neil Island (37 km ferry)",
                "Pre-book inter-island ferries; mobile data is limited on outer beaches.",
                "₹18,000 - ₹40,000", "HONEYMOON,FAMILY,ADVENTURE,COUPLE", 19999,
                "https://images.unsplash.com/photo-1589135404023-0176201be9fe?q=80&w=1200", 11.6234, 92.7265,
                "Island & Coastal", "Port Blair, Havelock (Swaraj Dweep), Neil Island",
                "Havelock Guided Scuba Diving", "Elephant Beach Snorkelling & Sea Walk", "Cellular Jail & Light-and-Sound Show", "Bioluminescent Night Kayaking", "Ross & North Bay Coral Island Hopping", "Radhanagar Beach Sunset Picnic"),

            dest("Alleppey", "Kerala", "South India", "Nature", "Tropical Backwater", "September - March", "Moderate",
                "Tranquil palm-fringed backwaters, traditional kettuvallam houseboats, and coir villages.",
                "Often called the Venice of the East, Alleppey (Alappuzha) lets visitors glide through lush paddy-lined canals on wooden houseboats and explore Marari Beach.",
                "2-3 Days", "Alleppey Backwaters, Vembanad Lake, Marari Beach, Kuttanad Paddy Fields, Krishnapuram Palace",
                "Kettuvallam boat craftsmanship, snake-boat races, and toddy-shop culinary traditions.",
                "Karimeen Pollichathu, Appam & Duck Roast, Kerala Sadya, Toddy-Shop Seafood, Payasam",
                "Cochin Airport (85 km), Alappuzha railway station, shikara boats & houseboats.",
                "Kumarakom (32 km), Kochi (55 km), Varkala (115 km)",
                "Book a day-cruise shikara for narrow village canals that large houseboats cannot enter.",
                "₹9,000 - ₹24,000", "HONEYMOON,FAMILY,PARENT,COUPLE", 9499,
                "https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?q=80&w=1200", 9.4981, 76.3388,
                "Kerala Backwater", "Finishing Point, Punnamada, Marari Beach, Muhamma",
                "Overnight Luxury Backwater Houseboat", "Sunrise Narrow-Canal Shikara Canoe", "Kuttanad Village & Coir Making Walk", "Ayurvedic Abhyanga Wellness Session", "Marari Beach Sunset & Catamaran", "Alleppey Karimeen Culinary Masterclass"),

            dest("Coorg", "Karnataka", "South India", "Nature", "Tropical Highland", "October - May", "Moderate",
                "Misty coffee estates, Abbey Falls, and Kodava warrior heritage.",
                "Kodagu (Coorg) is a lush Western Ghats plateau of shade-grown Arabica coffee plantations, pepper vines, golden Dubare elephant camps, and misty Raja's Seat viewpoints.",
                "3-4 Days", "Abbey Falls, Raja's Seat, Dubare Elephant Camp, Talakaveri, Namdroling Monastery, Mandalpatti",
                "Distinct Kodava dress, hospitality, and Bylakuppe Tibetan Golden Temple traditions.",
                "Pandi Curry, Akki Roti, Bamboo Shoot Curry, Coorg Filter Coffee, Homemade Wine",
                "Mysore/Mangalore airports, KSRTC buses, estate jeeps & private cabs.",
                "Mysore (120 km), Wayanad (115 km), Chikmagalur (150 km)",
                "4x4 jeeps are required for Mandalpatti Peak; carry rain gear during monsoon.",
                "₹7,500 - ₹19,000", "FAMILY,FRIENDS,COUPLE,NATURE", 7999,
                "https://images.unsplash.com/photo-1582510003544-4d00b7f74220?q=80&w=1200", 12.3375, 75.8069,
                "Kodava & South Indian", "Madikeri, Kushalnagar, Pollibetta, Virajpet",
                "Coffee & Spice Estate Guided Walk", "Mandalpatti 4x4 Jeep Sunrise Ride", "Dubare River Rafting & Elephant Camp", "Bylakuppe Golden Temple Monastery Visit", "Tadiandamol Peak Guided Trek", "Kodava Home-Style Culinary Dinner"),

            dest("Hampi", "Karnataka", "South India", "Heritage", "Warm Dry", "October - February", "Moderate",
                "Surreal boulder-strewn ruins of the Vijayanagara Empire and river coracle rides.",
                "A UNESCO World Heritage landscape, Hampi pairs 14th-century stone chariots and Virupaksha Temple gopurams with banana plantations and sunset views from Matanga Hill.",
                "2-3 Days", "Virupaksha Temple, Vittala Stone Chariot, Lotus Mahal, Matanga Hill, Elephant Stables, Anegundi",
                "Vijayanagara stone-carving artistry, hippie-island river life, and temple festivals.",
                "Jolada Rotti Meals, Bisi Bele Bath, Mango Lassi, Wood-Fired Cafes across Tungabhadra",
                "Hospet Junction railway (13 km), bicycles & mopeds, river coracles.",
                "Badami Caves (140 km), Pattadakal (125 km)",
                "Rent a bicycle to explore the Royal Enclosure; start Matanga Hill climb before sunrise.",
                "₹5,500 - ₹14,000", "COLLEGE,FRIENDS,SOLO,CULTURAL", 5999,
                "https://images.unsplash.com/photo-1600100397608-f010f423b971?q=80&w=1200", 15.3350, 76.4600,
                "North Karnataka", "Hampi Bazaar, Kamalapur, Sanapur, Hospet",
                "Vijayanagara Royal Enclosure Heritage Walk", "Tungabhadra River Coracle Ride", "Matanga Hill Sunrise & Temple Trail", "Sanapur Lake Cliff & Bouldering Session", "Anegundi Village Bicycle Tour", "Hippie Island Sunset Cafe & Music"),

            dest("Pondicherry", "Puducherry", "South India", "Beach", "Warm Coastal", "October - March", "Moderate",
                "Mustard-yellow French Quarter boulevards, Auroville tranquility, and seaside promenades.",
                "Pondicherry blends Gallic colonial villas, bougainvillea-draped White Town streets, spiritual Aurobindo Ashram calm, and breezy Promenade Beach mornings.",
                "2-3 Days", "White Town, Promenade Beach, Auroville Matrimandir, Paradise Beach, Sri Aurobindo Ashram",
                "Franco-Tamil architecture, spiritual mindfulness in Auroville, and artisanal bakeries.",
                "Creole Seafood, Wood-Fired Croissants, French Crepes, Tamil Chettinad Thali, Gelato",
                "Chennai Airport (150 km), bicycles & scooters in White Town, local autos.",
                "Mahabalipuram (95 km), Pichavaram Mangroves (70 km)",
                "Book Matrimandir viewing passes online 2-3 days ahead; explore White Town on foot or cycle.",
                "₹6,500 - ₹17,000", "COUPLE,FRIENDS,SOLO,WEEKEND", 6999,
                "https://images.unsplash.com/photo-1582510003544-4d00b7f74220?q=80&w=1200", 11.9416, 79.8083,
                "Franco-Tamil", "White Town, Serenity Beach, Auroville, Heritage Town",
                "White Town French Quarter Cycle Tour", "Paradise Beach Boat & Mangrove Trip", "Auroville & Pottery Studio Visit", "Serenity Beach Beginner Surfing Lesson", "Promenade Sunrise & Ashram Walk", "French Bakery & Creole Tasting Trail"),

            dest("Jodhpur", "Rajasthan", "West India", "Heritage", "Arid", "October - March", "Moderate",
                "The Blue City crowned by mighty Mehrangarh Fort and vibrant spice markets.",
                "Jodhpur rises dramatically from the Thar edge with indigo-painted Brahmin houses, colossal Mehrangarh Fort ramparts, Umaid Bhawan Palace, and Rao Jodha Desert Rock Park.",
                "2-3 Days", "Mehrangarh Fort, Jaswant Thada, Umaid Bhawan Palace, Clock Tower Market, Toorji Ka Jhalra",
                "Marwari heritage, Rajasthani folk ballads, and traditional indigo-dyed textiles.",
                "Mirchi Bada, Makhaniya Lassi, Mawa Kachori, Ker Sangri, Jodhpuri Kabuli",
                "Jodhpur Airport & Railway Junction, auto-rickshaws, fort zip-line.",
                "Osian Desert (65 km), Bishnoi Villages (25 km)",
                "Don't miss the audio guide inside Mehrangarh Fort and evening stepwell cafes.",
                "₹6,500 - ₹18,000", "FAMILY,CULTURAL,FRIENDS,SCHOOL", 6999,
                "https://images.unsplash.com/photo-1577083552431-6e5fd01aa342?q=80&w=1200", 26.2389, 73.0243,
                "Marwari", "Old Blue City, Ratanada, Paota, Sardarpura",
                "Mehrangarh Fort & Museum Audio Tour", "Blue City Indigo Lanes Walking Tour", "Flying Fox Fort Zipline Adventure", "Bishnoi Village Weaver & Pottery Safari", "Clock Tower Spice & Mirchi Bada Walk", "Umaid Bhawan & Stepwell Evening"),

            dest("Jaisalmer", "Rajasthan", "West India", "Desert", "Desert Arid", "October - March", "Moderate",
                "The Golden City of living sandstone fortresses and starlit Thar Desert dunes.",
                "Rising like a golden mirage from the Thar Desert, Jaisalmer features the living Sonar Quila fort, intricately carved Patwon Ki Haveli, and Sam Sand Dunes camel safaris.",
                "3-4 Days", "Jaisalmer Fort, Patwon Ki Haveli, Sam Sand Dunes, Gadisar Lake, Kuldhara Village",
                "Manganiyar desert folk music, Kalbelia dance, and camel caravan heritage.",
                "Dal Baati, Gatte Ki Sabzi, Ker Sangri, Bhang Lassi, Bajre Ki Roti",
                "Jaisalmer Airport & Railway Station, desert 4x4 jeeps & camel carts.",
                "Longewala Border (110 km), Tanot Mata (120 km)",
                "Split stays: 1-2 nights near the fort and 1 night in a desert camp under the stars.",
                "₹7,500 - ₹20,000", "FRIENDS,COLLEGE,FAMILY,ADVENTURE", 7999,
                "https://images.unsplash.com/photo-1477587458883-47145ed94245?q=80&w=1200", 26.9157, 70.9083,
                "Desert Rajasthani", "Fort Road, Sam Sand Dunes, Gadisar Lake, Khuri",
                "Sam Sand Dunes Camel & Jeep Safari", "Desert Camp Kalbelia Folk & Stargazing", "Sonar Quila & Patwon Haveli Walk", "Gadisar Lake Morning Boating", "Kuldhara Abandoned Village Trail", "Desert Dune Bashing & Parasailing"),

            dest("Ranthambore", "Rajasthan", "West India", "Wildlife", "Semi-Arid Forest", "October - June", "Moderate",
                "Royal Bengal Tiger safaris amid ancient fort ruins and tranquil lakes.",
                "One of India's premier wildlife reserves, Ranthambore National Park blends dry deciduous forests and Padam Talao lakes with the 10th-century Ranthambore Fort.",
                "2-3 Days", "Ranthambore Safari Zones 1-10, Ranthambore Fort, Padam Talao, Trinetra Ganesh Temple",
                "Wildlife conservation culture, Dastkar Ranthambore women's craft cooperative.",
                "Rajasthani Thali, Jungli Maas (resort specialty), Bajra Roti, Masala Chai",
                "Sawai Madhopur Railway Junction (10 km), park Canters & Gypsy jeeps.",
                "Jaipur (160 km), Bundi (125 km)",
                "Book Gypsy/Canter safari permits months in advance; park is closed July-September.",
                "₹10,000 - ₹28,000", "FAMILY,ADVENTURE,SCHOOL,NATURE", 10999,
                "https://images.unsplash.com/photo-1561731216-c3a4d99437d5?q=80&w=1200", 26.0173, 76.5026,
                "Rajasthani Jungle", "Ranthambore Road, Sherpur, Sawai Madhopur",
                "Morning Gypsy Tiger Safari (Core Zone)", "Afternoon Canter Wildlife Safari", "Ranthambore Fort & Trinetra Ganesh Hike", "Chambal River Gharial Boat Safari", "Dastkar Craft & Conservation Walk", "Night Birding & Wildlife Photography"),

            dest("Amritsar", "Punjab", "North India", "Spiritual", "Subtropical", "October - March", "High",
                "The luminous Golden Temple, Wagah Border ceremony, and legendary Punjabi cuisine.",
                "Amritsar is the spiritual heart of Sikhism, anchored by Sri Harmandir Sahib (Golden Temple), Jallianwala Bagh memorial, Partition Museum, and bustling culinary streets.",
                "2-3 Days", "Golden Temple, Jallianwala Bagh, Wagah Border, Partition Museum, Gobindgarh Fort",
                "Sikh seva & langar hospitality, Bhangra folk energy, and Phulkari embroidery.",
                "Amritsari Kulcha, Makki di Roti & Sarson da Saag, Tandoori Fish, Peda Lassi, Pinni",
                "Sri Guru Ram Dass Jee Airport, Shatabdi/Vande Bharat trains, heritage e-rickshaws.",
                "Wagah Border (30 km), Tarn Taran (25 km)",
                "Cover your head and remove shoes at Golden Temple; visit once at dawn and once illuminated at night.",
                "₹5,500 - ₹14,000", "PILGRIMAGE,FAMILY,SCHOOL,CULTURAL", 5999,
                "https://images.unsplash.com/photo-1514222134-b57cbb8ce073?q=80&w=1200", 31.6340, 74.8723,
                "Punjabi", "Heritage Street, Ranjit Avenue, Lawrence Road, Mall Road",
                "Golden Temple Dawn & Langar Experience", "Wagah Border Beating Retreat Ceremony", "Partition Museum & Jallianwala Bagh Tour", "Old Amritsar Kulcha & Lassi Food Walk", "Gobindgarh Fort Cultural & 7D Show", "Sadda Pind Punjabi Village Evening"),

            dest("Spiti Valley", "Himachal Pradesh", "North India", "Adventure", "Cold Desert", "May - October", "Low",
                "Remote high-altitude Tibetan monasteries, fossil villages, and starry Milky Way skies.",
                "A trans-Himalayan cold desert valley bordering Tibet, Spiti amazes travelers with Key Monastery, world's highest post office at Hikkim, and turquoise Chandratal Lake.",
                "6-8 Days", "Key Monastery, Kaza, Kibber, Hikkim, Langza, Chandratal Lake, Tabo Monastery",
                "Ancient Spitian Buddhist culture, mud-plaster homes, and homestay hospitality.",
                "Butter Tea, Thukpa, Seabuckthorn Juice, Tingmo, Local Barley Tsampa",
                "4x4 SUVs via Shimla-Kinnaur or Manali-Kunzum La, HRTC mountain buses.",
                "Kinnaur (150 km), Manali (200 km)",
                "Gradually acclimatize via Shimla-Kinnaur route; carry offline maps and cash.",
                "₹15,000 - ₹32,000", "ADVENTURE,FRIENDS,SOLO,COLLEGE", 15999,
                "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?q=80&w=1200", 32.2461, 78.0349,
                "Spitian & Tibetan", "Kaza, Langza, Tabo, Chandratal",
                "Key Monastery & Kibber Wildlife Drive", "Chandratal Lake Starlit Camping", "Langza Fossil Hunt & Hikkim Post Office", "Tabo 1000-Year-Old Monastery Walk", "Pin Valley National Park Excursion", "Spitian Homestay Cooking Session"),

            dest("Agra", "Uttar Pradesh", "North India", "Heritage", "Warm Semi-Arid", "October - March", "High",
                "Home to the Taj Mahal, Agra Fort, and timeless Mughal architectural marvels.",
                "Standing on the Yamuna banks, Agra showcases the ivory-white Taj Mahal, red sandstone Agra Fort, Fatehpur Sikri, and centuries-old marble inlay craftsmanship.",
                "1-2 Days", "Taj Mahal, Agra Fort, Mehtab Bagh, Fatehpur Sikri, Itmad-ud-Daulah",
                "Mughal pietra dura marble inlay art, zardozi embroidery, and heritage bazaars.",
                "Agra Petha, Bedai & Jalebi, Mughlai Kebabs, Dalmoth, Tandoori Platter",
                "Gatimaan/Vande Bharat trains from Delhi, Yamuna Expressway, e-rickshaws near Taj.",
                "Fatehpur Sikri (38 km), Mathura-Vrindavan (60 km)",
                "Taj Mahal is closed on Fridays; enter at 6:00 AM sunrise for soft light and fewer crowds.",
                "₹5,000 - ₹16,000", "FAMILY,SCHOOL,COUPLE,CULTURAL", 5499,
                "https://images.unsplash.com/photo-1564507592333-c60657451ddc?q=80&w=1200", 27.1767, 78.0081,
                "Mughlai & Braj", "Tajganj, Fatehabad Road, Sadar Bazaar, Dayal Bagh",
                "Taj Mahal Sunrise Guided Tour", "Agra Fort & Mehtab Bagh Sunset Circuit", "Fatehpur Sikri Mughal Capital Excursion", "Pietra Dura Marble Inlay Workshop", "Sadar Bazaar & Kinari Street Food Walk", "Mohabbat-e-Taj Cultural Theatre"),

            dest("Chikmagalur", "Karnataka", "South India", "Nature", "Cool Highland", "September - March", "Moderate",
                "Birthplace of Indian coffee, Mullayanagiri peak treks, and misty estate stays.",
                "Tucked into the Baba Budangiri hills, Chikmagalur offers tranquil coffee estate homestays, Karnataka's highest peak Mullayanagiri, and cascading Hebbe Falls.",
                "2-3 Days", "Mullayanagiri Peak, Baba Budangiri, Hebbe Falls, Bhadra Wildlife, Coffee Museum",
                "Estate plantation life, Malnad hospitality, and Hoysala temple architecture nearby.",
                "Malnad Akki Rotti, Neer Dosa, Kadubu, Freshly Roasted Arabica Coffee",
                "Kadur Railway Station (40 km), Mangalore Airport (150 km), estate jeeps.",
                "Belur & Halebidu (35 km), Kemmanagundi (55 km)",
                "Book coffee estate homestays early for long weekends; hire local jeeps for Hebbe Falls.",
                "₹6,500 - ₹16,000", "FRIENDS,FAMILY,COUPLE,WEEKEND", 6999,
                "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?q=80&w=1200", 13.3161, 75.7720,
                "Malnad", "Mullayanagiri Road, Aldur, Mudigere, Kemmanagundi",
                "Mullayanagiri Peak Sunrise Trek", "Arabica Coffee Plantation & Roasting Tour", "Hebbe Falls 4x4 Forest Jeep Ride", "Belur & Halebidu Hoysala Temple Trip", "Bhadra Wildlife Sanctuary Boat Safari", "Malnad Estate Bonfire & Night Walk"),

            dest("Kovalam", "Kerala", "South India", "Beach", "Tropical Coastal", "October - March", "Moderate",
                "Crescent-shaped beaches, red-and-white Vizhinjam lighthouse, and Ayurvedic spas.",
                "Just south of Trivandrum, Kovalam's Lighthouse Beach, Hawah Beach, and cliffside cafes offer relaxing seaside stays paired with authentic Kerala Ayurveda.",
                "3-4 Days", "Lighthouse Beach, Hawah Beach, Samudra Beach, Vizhinjam Marine Aquarium, Padmanabhaswamy Temple",
                "Coastal Kerala fishing culture, classical Ayurveda wellness, and Kathakali theatre.",
                "Malabar Fish Curry, Appam, Prawn Roast, Banana Fritters, Tender Coconut",
                "Trivandrum International Airport (15 km), Trivandrum Central Railway, local autos.",
                "Varkala (55 km), Kanyakumari (85 km), Poovar Backwaters (18 km)",
                "Choose Samudra Beach for peaceful luxury resorts or Lighthouse Beach for lively cafes.",
                "₹8,500 - ₹22,000", "HONEYMOON,PARENT,FAMILY,COUPLE", 8999,
                "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?q=80&w=1200", 8.4004, 76.9787,
                "Kerala Coastal", "Lighthouse Beach, Samudra Beach, Poovar, Vizhinjam",
                "Poovar Mangrove & Golden Sandbar Cruise", "Authentic Ayurvedic Panchakarma Wellness", "Vizhinjam Lighthouse & Sunset Walk", "Catamaran Fishing Boat Experience", "Trivandrum Heritage & Museum Half-Day", "Coastal Seafood & Sadya Tasting"),

            dest("Kaziranga", "Assam", "Northeast India", "Wildlife", "Subtropical", "November - April", "Low",
                "UNESCO home of the Great Indian One-Horned Rhinoceros and Brahmaputra floodplains.",
                "Stretching along the Brahmaputra River, Kaziranga National Park shelters two-thirds of the world's one-horned rhinos, wild elephants, swamp deer, and Assamese tea estates.",
                "3-4 Days", "Kaziranga Central/Western Ranges, Elephant Safari, Orchid Park, Tea Gardens",
                "Assamese Bihu folk heritage, Mishing tribal weaving, and wildlife conservation.",
                "Assamese Khar, Masor Tenga (Sour Fish), Bamboo Shoot Pork, Pitha, Assam CTC Tea",
                "Jorhat Airport (95 km), Guwahati Airport (215 km), park jeeps.",
                "Majuli River Island (110 km), Guwahati (215 km)",
                "Park is open November to April; book early-morning elephant safaris through forest counters.",
                "₹11,000 - ₹26,000", "FAMILY,NATURE,SCHOOL,ADVENTURE", 11499,
                "https://images.unsplash.com/photo-1516426122078-c23e76319801?q=80&w=1200", 26.5775, 93.1711,
                "Assamese", "Kohora, Bagori, Burapahar, Bokakhat",
                "Central Range Dawn Jeep Safari", "Western Range Rhino & Birding Safari", "Kaziranga National Orchid Park & Folk Show", "Assam Heritage Tea Estate Walk", "Brahmaputra River Dolphin Boat Trip", "Traditional Assamese Thali Experience")
        );
    }

    private static DestSeed dest(
            String name, String state, String region, String category, String climate,
            String bestSeason, String crowdLevel, String shortIntro, String description,
            String idealDuration, String attractions, String culture, String cuisines,
            String localTransport, String nearby, String tips, String budgetRange,
            String popularCategories, int startingPrice, String imageUrl, double lat, double lon,
            String cuisineStyle, String localitiesCsv,
            String act1, String act2, String act3, String act4, String act5, String act6) {

        String[] locs = localitiesCsv.split(",\\s*");
        String l0 = locs[0];
        String l1 = locs.length > 1 ? locs[1] : l0;
        String l2 = locs.length > 2 ? locs[2] : l0;
        String l3 = locs.length > 3 ? locs[3] : l0;

        int hIdx = Math.abs(name.hashCode());
        List<HotelSeed> hotels = List.of(
            new HotelSeed(name + " Backpackers & Dorms", l0 + ", " + name, "Hostel / Budget", 2,
                BigDecimal.valueOf(1500 + (hIdx % 5) * 200), 18, "Dorm Bed, Standard Fan Room, AC Twin",
                "Free Wi-Fi, Locker, Common Lounge, 24h Reception",
                "Clean, social budget accommodation ideal for college groups, backpackers, and solo travelers in " + name + ".",
                HOTEL_BUDGET_IMGS[hIdx % HOTEL_BUDGET_IMGS.length]),
            new HotelSeed("The " + name + " Heritage Homestay", l1 + ", " + name, "Boutique Homestay", 3,
                BigDecimal.valueOf(3200 + (hIdx % 4) * 350), 10, "Standard Heritage, Deluxe Balcony",
                "Home-Cooked Breakfast, Garden Patio, Wi-Fi, Local Guide Desk",
                "Warm locally-hosted boutique stay showcasing " + state + " architecture and personalized hospitality.",
                HOTEL_BOUTIQUE_IMGS[hIdx % HOTEL_BOUTIQUE_IMGS.length]),
            new HotelSeed(name + " Grand Family Resort", l2 + ", " + name, "Family Resort", 4,
                BigDecimal.valueOf(5500 + (hIdx % 5) * 450), 24, "Deluxe Room, Family Suite, Interconnected Rooms",
                "Swimming Pool, Kids Play Zone, Multi-Cuisine Dining, Travel Desk, Parking",
                "Spacious family-friendly resort in " + l2 + " with curated comfort for multi-generational trips and groups.",
                HOTEL_RESORT_IMGS[hIdx % HOTEL_RESORT_IMGS.length]),
            new HotelSeed("Voyager Signature " + name + " Retreat", l3 + ", " + name, "Luxury Villa & Spa", 5,
                BigDecimal.valueOf(10500 + (hIdx % 4) * 1200), 12, "Executive Suite, Private Pool Villa",
                "Spa & Wellness, Infinity View, Fine Dining, Concierge, Airport Transfer",
                "Flagship 5-star retreat in " + name + " offering panoramic views, private suites, and bespoke service.",
                HOTEL_LUXURY_IMGS[hIdx % HOTEL_LUXURY_IMGS.length])
        );

        String[] firstCuisine = cuisines.split(",\\s*");
        String dish1 = firstCuisine[0];
        String dish2 = firstCuisine.length > 1 ? firstCuisine[1] : dish1;
        String dish3 = firstCuisine.length > 2 ? firstCuisine[2] : "Local Thali";

        List<FoodSeed> foods = List.of(
            new FoodSeed(name + " Authentic " + cuisineStyle + " Kitchen (Curated)", "Lunch / Dinner", cuisineStyle,
                "Traditional " + cuisineStyle + " platter featuring " + dish1 + " and regional accompaniments (curated dining option).",
                false, false, "STANDARD", "12:00 PM - 10:30 PM", BigDecimal.valueOf(550), FOOD_IMGS[0]),
            new FoodSeed(name + " Pure Veg & Jain Thali House (Curated)", "Lunch / Dinner", "Pure Vegetarian & Jain",
                "Wholesome regional vegetarian & Jain-friendly thali prepared without onion/garlic on request.",
                true, true, "STANDARD", "11:30 AM - 10:00 PM", BigDecimal.valueOf(450), FOOD_IMGS[2]),
            new FoodSeed(name + " Morning Breakfast & Chai Hub (Curated)", "Breakfast", "Local Breakfast",
                "Fresh morning breakfast spread with regional specialties (" + dish2 + "), seasonal fruits, and masala chai.",
                true, true, "STANDARD", "7:30 AM - 11:00 AM", BigDecimal.valueOf(300), FOOD_IMGS[7]),
            new FoodSeed(name + " Guided Street Food Tasting Walk (Experience)", "Snacks / Evening", "Street Food",
                "Curated evening street-food trail sampling " + dish3 + ", local chaats, and traditional sweets.",
                true, false, "STANDARD", "5:00 PM - 8:30 PM", BigDecimal.valueOf(650), FOOD_IMGS[3]),
            new FoodSeed(name + " Courtyard Fine Dining & Grill (Curated)", "Dinner", "Continental & Indian",
                "Multi-course evening dining experience featuring regional grills, Indian curries, and continental mains.",
                false, false, "HALF_BOARD", "7:00 PM - 11:00 PM", BigDecimal.valueOf(1100), FOOD_IMGS[4]),
            new FoodSeed(name + " Artisan Cafe & Vegan Bowls (Curated)", "Cafe / All-Day", "Cafe & Vegan",
                "Plant-forward smoothie bowls, artisanal coffee, fresh bakes, and light continental lunches.",
                true, true, "STANDARD", "9:00 AM - 9:00 PM", BigDecimal.valueOf(480), FOOD_IMGS[8])
        );

        String img1 = category.equals("Beach") ? ACT_WATER_IMG[0] : category.equals("Wildlife") ? ACT_WILDLIFE_IMG[0] : category.equals("Heritage") ? ACT_HERITAGE_IMG[0] : ACT_TREK_IMG[0];
        String img2 = category.equals("Beach") ? ACT_WATER_IMG[1] : category.equals("Wildlife") ? ACT_WILDLIFE_IMG[1] : ACT_CAMP_IMG[0];

        List<ActivitySeed> activities = List.of(
            new ActivitySeed(act1, category.equals("Beach") ? "Water Sports" : category.equals("Wildlife") ? "Wildlife Safari" : "Adventure",
                l0 + ", " + name, 3, BigDecimal.valueOf(1800 + (hIdx % 4) * 300), "Ages 10+", "FRIENDS,COLLEGE,ADVENTURE,FAMILY",
                "Signature guided experience in " + name + ": " + act1 + " with certified local instructors.",
                "Safety gear, Certified guide, Briefing", "Follow instructor briefing; weather dependent.", img1),
            new ActivitySeed(act2, "Nature & Exploration",
                l1 + ", " + name, 4, BigDecimal.valueOf(1200 + (hIdx % 3) * 250), "All Ages", "FAMILY,SCHOOL,COLLEGE,FRIENDS",
                "Full half-day guided exploration of " + act2 + " around " + name + ".",
                "Local guide, Entry assistance", "Wear comfortable walking footwear and carry water.", img2),
            new ActivitySeed(act3, "Sightseeing & Cruise",
                l2 + ", " + name, 2, BigDecimal.valueOf(950 + (hIdx % 4) * 200), "All Ages", "FAMILY,COUPLE,HONEYMOON,PARENT",
                "Scenic and relaxed experience featuring " + act3 + " in " + name + ".",
                "Reserved seating/pass, Commentary", "Suitable for seniors and children.", ACT_CULTURE_IMG[0]),
            new ActivitySeed(act4, "Heritage & Culture",
                name + " Old Quarter", 3, BigDecimal.valueOf(750), "All Ages", "SCHOOL,COLLEGE,FAMILY,CULTURAL,PARENT",
                "Storyteller-led heritage and cultural immersion: " + act4 + ".",
                "Expert storyteller, Tea/refreshment stop", "Modest attire recommended at heritage/sacred sites.", ACT_HERITAGE_IMG[1]),
            new ActivitySeed(act5, "Outdoor & Trekking",
                l3 + ", " + name, 4, BigDecimal.valueOf(1400), "Ages 12+", "ADVENTURE,COLLEGE,FRIENDS,SOLO",
                "Active outdoor trail and viewpoint experience: " + act5 + ".",
                "Trail guide, First-aid kit", "Moderate fitness required.", ACT_TREK_IMG[1]),
            new ActivitySeed(act6, "Local Experience & Food",
                name + " Central", 2, BigDecimal.valueOf(850), "All Ages", "COUPLE,FAMILY,FRIENDS,SOLO",
                "Evening cultural & culinary immersion: " + act6 + ".",
                "Host guide, Tasting samples", "Inform host of any food allergies beforehand.", ACT_CAMP_IMG[1])
        );

        List<TransportSeed> transports = List.of(
            new TransportSeed("Private Cab (Sedan)", "Voyager Fleet Sedan (Estimated)", "Major Hub / Airport", name,
                4, 4, BigDecimal.valueOf(1800 + (hIdx % 4) * 250), "AC Sedan (Dzire/Etios)",
                "Illustrative private AC sedan transfer for up to 4 passengers with luggage.", TRANS_CAR_IMG),
            new TransportSeed("SUV / Tempo Traveller", "Voyager Group Fleet (Estimated)", "Railway / Airport Hub", name,
                5, 12, BigDecimal.valueOf(3400 + (hIdx % 3) * 400), "AC Innova / 12-Seater Tempo",
                "Illustrative group road transport ideal for families, college squads, and corporate teams.", TRANS_SUV_IMG)
        );

        return new DestSeed(name, state, region, category, climate, bestSeason, crowdLevel,
                shortIntro, description, idealDuration, attractions, culture, cuisines,
                localTransport, nearby, tips, budgetRange, popularCategories,
                BigDecimal.valueOf(startingPrice), imageUrl, imageUrl, lat, lon,
                hotels, foods, activities, transports);
    }
}
