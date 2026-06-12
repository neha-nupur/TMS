-- ============================================================
-- Voyager TMS — Seed Data for trips table
-- Spring Boot runs this automatically on startup.
-- Uses WHERE NOT EXISTS guard to prevent duplicates on re-run.
-- Matches exactly with Trip.java entity fields.
-- ============================================================

INSERT INTO trips (trip_title, destination, trip_type, purpose_of_travel, suitable_age_group, season, pace_level, risk_level, start_date, end_date, max_capacity)
SELECT 'Manali: The Himalayan Adventure','Manali','Trekking','Adventure & Photography','Ages 18-35','Winter','Moderate','Medium','2025-11-15','2025-11-22',15
WHERE NOT EXISTS (SELECT 1 FROM trips WHERE trip_title = 'Manali: The Himalayan Adventure');

INSERT INTO trips (trip_title, destination, trip_type, purpose_of_travel, suitable_age_group, season, pace_level, risk_level, start_date, end_date, max_capacity)
SELECT 'Goa Party Cruise & Beach Hub','Goa','College','Leisure & Party','Ages 18-25','Monsoon','Fast','Low','2025-08-05','2025-08-10',25
WHERE NOT EXISTS (SELECT 1 FROM trips WHERE trip_title = 'Goa Party Cruise & Beach Hub');

INSERT INTO trips (trip_title, destination, trip_type, purpose_of_travel, suitable_age_group, season, pace_level, risk_level, start_date, end_date, max_capacity)
SELECT 'Rishikesh: River Rafting Spirit','Rishikesh','Family','Religious & Adventure','Ages 12+','Summer','Adventure','Medium','2025-05-12','2025-05-15',12
WHERE NOT EXISTS (SELECT 1 FROM trips WHERE trip_title = 'Rishikesh: River Rafting Spirit');

INSERT INTO trips (trip_title, destination, trip_type, purpose_of_travel, suitable_age_group, season, pace_level, risk_level, start_date, end_date, max_capacity)
SELECT 'Kerala: Alleppey Houseboat Serenity','Kerala','Family','Relaxation','All Ages','Winter','Relaxed','Low','2025-12-20','2025-12-26',8
WHERE NOT EXISTS (SELECT 1 FROM trips WHERE trip_title = 'Kerala: Alleppey Houseboat Serenity');

INSERT INTO trips (trip_title, destination, trip_type, purpose_of_travel, suitable_age_group, season, pace_level, risk_level, start_date, end_date, max_capacity)
SELECT 'Ladakh: The Frozen River Chardar','Ladakh','Adventure','Extreme Trekking','Ages 21-45','Winter','Intense','High','2025-02-10','2025-02-18',5
WHERE NOT EXISTS (SELECT 1 FROM trips WHERE trip_title = 'Ladakh: The Frozen River Chardar');

INSERT INTO trips (trip_title, destination, trip_type, purpose_of_travel, suitable_age_group, season, pace_level, risk_level, start_date, end_date, max_capacity)
SELECT 'Jaipur: The Royal Heritage Tour','Jaipur','Family','Cultural Heritage','All Ages','Winter','Moderate','Low','2025-11-02','2025-11-05',20
WHERE NOT EXISTS (SELECT 1 FROM trips WHERE trip_title = 'Jaipur: The Royal Heritage Tour');

INSERT INTO trips (trip_title, destination, trip_type, purpose_of_travel, suitable_age_group, season, pace_level, risk_level, start_date, end_date, max_capacity)
SELECT 'Andaman: Island Hopping Escape','Andaman','Honeymoon','Beach & Relaxation','Ages 18+','Summer','Relaxed','Low','2025-04-10','2025-04-17',10
WHERE NOT EXISTS (SELECT 1 FROM trips WHERE trip_title = 'Andaman: Island Hopping Escape');

INSERT INTO trips (trip_title, destination, trip_type, purpose_of_travel, suitable_age_group, season, pace_level, risk_level, start_date, end_date, max_capacity)
SELECT 'Varanasi: Spiritual Ganga Aarti Journey','Varanasi','Pilgrimage','Spiritual & Cultural','All Ages','Winter','Moderate','Low','2025-01-14','2025-01-17',30
WHERE NOT EXISTS (SELECT 1 FROM trips WHERE trip_title = 'Varanasi: Spiritual Ganga Aarti Journey');

INSERT INTO trips (trip_title, destination, trip_type, purpose_of_travel, suitable_age_group, season, pace_level, risk_level, start_date, end_date, max_capacity)
SELECT 'Munnar: Tea Valley Trek','Munnar','Nature','Nature & Photography','Ages 15+','Monsoon','Moderate','Low','2025-07-05','2025-07-10',18
WHERE NOT EXISTS (SELECT 1 FROM trips WHERE trip_title = 'Munnar: Tea Valley Trek');

INSERT INTO trips (trip_title, destination, trip_type, purpose_of_travel, suitable_age_group, season, pace_level, risk_level, start_date, end_date, max_capacity)
SELECT 'Kashmir: Dal Lake & Gulmarg Snow','Kashmir','Adventure','Snowboarding & Sightseeing','Ages 16-50','Winter','Moderate','Medium','2025-12-28','2026-01-04',14
WHERE NOT EXISTS (SELECT 1 FROM trips WHERE trip_title = 'Kashmir: Dal Lake & Gulmarg Snow');


INSERT INTO public.hotel
(hotel_id, trip_id, hotel_name, city, address, star_rating, cost_per_night, total_days, total_hotel_cost)
VALUES(1, 1, 'Sea View Resort', 'Goa', 'Baga Beach', 4, 3500.00, 3, 10500.00);
INSERT INTO public.hotel
(hotel_id, trip_id, hotel_name, city, address, star_rating, cost_per_night, total_days, total_hotel_cost)
VALUES(2, 1, 'Ocean Breeze Hotel', 'Goa', 'Calangute Beach', 3, 2500.00, 3, 7500.00);
INSERT INTO public.hotel
(hotel_id, trip_id, hotel_name, city, address, star_rating, cost_per_night, total_days, total_hotel_cost)
VALUES(3, 2, 'Snow Valley Hotel', 'Manali', 'Mall Road', 5, 5000.00, 4, 20000.00);
INSERT INTO public.hotel
(hotel_id, trip_id, hotel_name, city, address, star_rating, cost_per_night, total_days, total_hotel_cost)
VALUES(4, 2, 'Mountain View Lodge', 'Manali', 'Solang Valley', 3, 2500.00, 4, 10000.00);
INSERT INTO public.hotel
(hotel_id, trip_id, hotel_name, city, address, star_rating, cost_per_night, total_days, total_hotel_cost)
VALUES(5, 3, 'Royal Heritage Hotel', 'Jaipur', 'City Palace Road', 4, 3500.00, 2, 7000.00);
INSERT INTO public.hotel
(hotel_id, trip_id, hotel_name, city, address, star_rating, cost_per_night, total_days, total_hotel_cost)
VALUES(6, 3, 'Pink City Palace Stay', 'Jaipur', 'Hawa Mahal Area', 3, 2800.00, 2, 5600.00);
INSERT INTO public.hotel
(hotel_id, trip_id, hotel_name, city, address, star_rating, cost_per_night, total_days, total_hotel_cost)
VALUES(7, 4, 'Backwater Resort', 'Kerala', 'Alleppey', 4, 4000.00, 2, 8000.00);
INSERT INTO public.hotel
(hotel_id, trip_id, hotel_name, city, address, star_rating, cost_per_night, total_days, total_hotel_cost)
VALUES(8, 5, 'Tea Garden Resort', 'Assam', 'Dibrugarh Tea Estate', 4, 3200.00, 2, 6400.00);
INSERT INTO public.hotel
(hotel_id, trip_id, hotel_name, city, address, star_rating, cost_per_night, total_days, total_hotel_cost)
VALUES(9, 6, 'Island Paradise Resort', 'Andaman', 'Havelock Island', 5, 6000.00, 4, 24000.00);
INSERT INTO public.hotel
(hotel_id, trip_id, hotel_name, city, address, star_rating, cost_per_night, total_days, total_hotel_cost)
VALUES(10, 7, 'Adventure Camp Resort', 'Rishikesh', 'Shivpuri', 3, 2000.00, 3, 6000.00);
INSERT INTO public.hotel
(hotel_id, trip_id, hotel_name, city, address, star_rating, cost_per_night, total_days, total_hotel_cost)
VALUES(11, 8, 'Lake Palace Hotel', 'Udaipur', 'Lake Pichola', 5, 7000.00, 2, 14000.00);
INSERT INTO public.hotel
(hotel_id, trip_id, hotel_name, city, address, star_rating, cost_per_night, total_days, total_hotel_cost)
VALUES(12, 9, 'Snow Peak Hotel', 'Shimla', 'Mall Road', 4, 4500.00, 3, 13500.00);
INSERT INTO public.hotel
(hotel_id, trip_id, hotel_name, city, address, star_rating, cost_per_night, total_days, total_hotel_cost)
VALUES(13, 2, 'Snow Valley Hotel', 'Manali', 'Mall Road', 5, 5000.00, 1, 5000.00);
INSERT INTO public.hotel
(hotel_id, trip_id, hotel_name, city, address, star_rating, cost_per_night, total_days, total_hotel_cost)
VALUES(14, 1, 'Sea View Resort', 'Goa', 'Baga Beach', 4, 3500.00, 1, 3500.00);
INSERT INTO public.hotel
(hotel_id, trip_id, hotel_name, city, address, star_rating, cost_per_night, total_days, total_hotel_cost)
VALUES(15, 1, 'Sea View Resort', 'Goa', 'Baga Beach', 4, 3500.00, 1, 3500.00);
INSERT INTO public.hotel
(hotel_id, trip_id, hotel_name, city, address, star_rating, cost_per_night, total_days, total_hotel_cost)
VALUES(16, 1, 'Sea View Resort', 'Goa', 'Baga Beach', 4, 3500.00, 1, 3500.00);
INSERT INTO public.hotel
(hotel_id, trip_id, hotel_name, city, address, star_rating, cost_per_night, total_days, total_hotel_cost)
VALUES(17, 4, 'Backwater Resort', 'Kerala', 'Alleppey', 4, 4000.00, 1, 4000.00);
INSERT INTO public.hotel
(hotel_id, trip_id, hotel_name, city, address, star_rating, cost_per_night, total_days, total_hotel_cost)
VALUES(18, 1, 'Sea View Resort', 'Goa', 'Baga Beach', 4, 3500.00, 1, 3500.00);
INSERT INTO public.hotel
(hotel_id, trip_id, hotel_name, city, address, star_rating, cost_per_night, total_days, total_hotel_cost)
VALUES(19, 5, 'Tea Garden Resort', 'Assam', 'Dibrugarh Tea Estate', 4, 3200.00, 1, 3200.00);
INSERT INTO public.hotel
(hotel_id, trip_id, hotel_name, city, address, star_rating, cost_per_night, total_days, total_hotel_cost)
VALUES(20, 1, 'Sea View Resort', 'Goa', 'Baga Beach', 4, 3500.00, 1, 3500.00);
INSERT INTO public.hotel
(hotel_id, trip_id, hotel_name, city, address, star_rating, cost_per_night, total_days, total_hotel_cost)
VALUES(21, 1, 'Sea View Resort', 'Goa', 'Baga Beach', 4, 3500.00, 1, 3500.00);
INSERT INTO public.hotel
(hotel_id, trip_id, hotel_name, city, address, star_rating, cost_per_night, total_days, total_hotel_cost)
VALUES(22, 1, 'Sea View Resort', 'Goa', 'Baga Beach', 4, 3500.00, 1, 3500.00);
INSERT INTO public.hotel
(hotel_id, trip_id, hotel_name, city, address, star_rating, cost_per_night, total_days, total_hotel_cost)
VALUES(23, 7, 'Adventure Camp Resort', 'Rishikesh', 'Shivpuri', 3, 2000.00, 1, 2000.00);
INSERT INTO public.hotel
(hotel_id, trip_id, hotel_name, city, address, star_rating, cost_per_night, total_days, total_hotel_cost)
VALUES(24, 4, 'Backwater Resort', 'Kerala', 'Alleppey', 4, 4000.00, 1, 4000.00);
INSERT INTO public.hotel
(hotel_id, trip_id, hotel_name, city, address, star_rating, cost_per_night, total_days, total_hotel_cost)
VALUES(25, 1, 'Sea View Resort', 'Goa', 'Baga Beach', 4, 3500.00, 1, 3500.00);
INSERT INTO public.hotel
(hotel_id, trip_id, hotel_name, city, address, star_rating, cost_per_night, total_days, total_hotel_cost)
VALUES(26, 1, 'Ocean Breeze Hotel', 'Goa', 'Calangute Beach', 3, 2500.00, 1, 2500.00);
INSERT INTO public.hotel
(hotel_id, trip_id, hotel_name, city, address, star_rating, cost_per_night, total_days, total_hotel_cost)
VALUES(27, 1, 'Sea View Resort', 'Goa', 'Baga Beach', 4, 3500.00, 1, 3500.00);
INSERT INTO public.hotel
(hotel_id, trip_id, hotel_name, city, address, star_rating, cost_per_night, total_days, total_hotel_cost)
VALUES(28, 1, 'Ocean Breeze Hotel', 'Goa', 'Calangute Beach', 3, 2500.00, 1, 2500.00);
INSERT INTO public.hotel
(hotel_id, trip_id, hotel_name, city, address, star_rating, cost_per_night, total_days, total_hotel_cost)
VALUES(29, 9, 'Snow Peak Hotel', 'Shimla', 'Mall Road', 4, 4500.00, 1, 4500.00);
INSERT INTO public.hotel
(hotel_id, trip_id, hotel_name, city, address, star_rating, cost_per_night, total_days, total_hotel_cost)
VALUES(30, 3, 'Royal Heritage Hotel', 'Jaipur', 'City Palace Road', 4, 3500.00, 1, 3500.00);
INSERT INTO public.hotel
(hotel_id, trip_id, hotel_name, city, address, star_rating, cost_per_night, total_days, total_hotel_cost)
VALUES(31, 3, 'Pink City Palace Stay', 'Jaipur', 'Hawa Mahal Area', 3, 2800.00, 1, 2800.00);
INSERT INTO public.hotel
(hotel_id, trip_id, hotel_name, city, address, star_rating, cost_per_night, total_days, total_hotel_cost)
VALUES(32, 3, 'Pink City Palace Stay', 'Jaipur', 'Hawa Mahal Area', 3, 2800.00, 1, 2800.00);
INSERT INTO public.hotel
(hotel_id, trip_id, hotel_name, city, address, star_rating, cost_per_night, total_days, total_hotel_cost)
VALUES(33, 1, 'Sea View Resort', 'Goa', 'Baga Beach', 4, 3500.00, 1, 3500.00);
INSERT INTO public.hotel
(hotel_id, trip_id, hotel_name, city, address, star_rating, cost_per_night, total_days, total_hotel_cost)
VALUES(34, 6, 'Island Paradise Resort', 'Andaman', 'Havelock Island', 5, 6000.00, 1, 6000.00);
INSERT INTO public.hotel
(hotel_id, trip_id, hotel_name, city, address, star_rating, cost_per_night, total_days, total_hotel_cost)
VALUES(35, 6, 'Island Paradise Resort', 'Andaman', 'Havelock Island', 5, 6000.00, 1, 6000.00);
INSERT INTO public.hotel
(hotel_id, trip_id, hotel_name, city, address, star_rating, cost_per_night, total_days, total_hotel_cost)
VALUES(36, 3, 'Royal Heritage Hotel', 'Jaipur', 'City Palace Road', 4, 3500.00, 1, 3500.00);
INSERT INTO public.hotel
(hotel_id, trip_id, hotel_name, city, address, star_rating, cost_per_night, total_days, total_hotel_cost)
VALUES(37, 1, 'Sea View Resort', 'Goa', 'Baga Beach', 4, 3500.00, 1, 3500.00);
INSERT INTO public.hotel
(hotel_id, trip_id, hotel_name, city, address, star_rating, cost_per_night, total_days, total_hotel_cost)
VALUES(38, 3, 'Royal Heritage Hotel', 'Jaipur', 'City Palace Road', 4, 3500.00, 1, 3500.00);
INSERT INTO public.hotel
(hotel_id, trip_id, hotel_name, city, address, star_rating, cost_per_night, total_days, total_hotel_cost)
VALUES(39, 3, 'Pink City Palace Stay', 'Jaipur', 'Hawa Mahal Area', 3, 2800.00, 1, 2800.00);
INSERT INTO public.hotel
(hotel_id, trip_id, hotel_name, city, address, star_rating, cost_per_night, total_days, total_hotel_cost)
VALUES(40, 1, 'Sea View Resort', 'Goa', 'Baga Beach', 4, 3500.00, 1, 3500.00);
INSERT INTO public.hotel
(hotel_id, trip_id, hotel_name, city, address, star_rating, cost_per_night, total_days, total_hotel_cost)
VALUES(41, 1, 'Sea View Resort', 'Goa', 'Baga Beach', 4, 3500.00, 1, 3500.00);
INSERT INTO public.hotel
(hotel_id, trip_id, hotel_name, city, address, star_rating, cost_per_night, total_days, total_hotel_cost)
VALUES(42, 4, 'Backwater Resort', 'Kerala', 'Alleppey', 4, 4000.00, 1, 4000.00);
INSERT INTO public.hotel
(hotel_id, trip_id, hotel_name, city, address, star_rating, cost_per_night, total_days, total_hotel_cost)
VALUES(43, 2, 'Snow Valley Hotel', 'Manali', 'Mall Road', 5, 5000.00, 1, 5000.00);
INSERT INTO public.hotel
(hotel_id, trip_id, hotel_name, city, address, star_rating, cost_per_night, total_days, total_hotel_cost)
VALUES(44, 1, 'Ocean Breeze Hotel', 'Goa', 'Calangute Beach', 3, 2500.00, 1, 2500.00);


INSERT INTO public.food
(food_id, trip_id, food_type, restaurant_name, meal_date, cuisine_type, "cost")
VALUES(1, 1, 'Seafood', 'Goa Spice Restaurant', NULL, NULL, NULL);
INSERT INTO public.food
(food_id, trip_id, food_type, restaurant_name, meal_date, cuisine_type, "cost")
VALUES(2, 2, 'North Indian', 'Manali Cafe', NULL, NULL, NULL);
INSERT INTO public.food
(food_id, trip_id, food_type, restaurant_name, meal_date, cuisine_type, "cost")
VALUES(3, 3, 'Rajasthani', 'Jaipur Royal Kitchen', NULL, NULL, NULL);
INSERT INTO public.food
(food_id, trip_id, food_type, restaurant_name, meal_date, cuisine_type, "cost")
VALUES(4, 4, 'South Indian', 'Kerala Spice House', NULL, NULL, NULL);
INSERT INTO public.food
(food_id, trip_id, food_type, restaurant_name, meal_date, cuisine_type, "cost")
VALUES(5, 5, 'Tibetan', 'Ladakh Mountain Cafe', NULL, NULL, NULL);
INSERT INTO public.food
(food_id, trip_id, food_type, restaurant_name, meal_date, cuisine_type, "cost")
VALUES(6, 6, 'Cafe', 'Darjeeling Tea Lounge', NULL, NULL, NULL);
INSERT INTO public.food
(food_id, trip_id, food_type, restaurant_name, meal_date, cuisine_type, "cost")
VALUES(7, 7, 'Seafood', 'Island Seafood Shack', NULL, NULL, NULL);
INSERT INTO public.food
(food_id, trip_id, food_type, restaurant_name, meal_date, cuisine_type, "cost")
VALUES(8, 8, 'Indian', 'Rafting Camp Kitchen', NULL, NULL, NULL);
INSERT INTO public.food
(food_id, trip_id, food_type, restaurant_name, meal_date, cuisine_type, "cost")
VALUES(9, 9, 'Multi-cuisine', 'Lakeview Dining', NULL, NULL, NULL);
INSERT INTO public.food
(food_id, trip_id, food_type, restaurant_name, meal_date, cuisine_type, "cost")
VALUES(10, 10, 'Cafe', 'Shimla Snow Cafe', NULL, NULL, NULL);
INSERT INTO public.food
(food_id, trip_id, food_type, restaurant_name, meal_date, cuisine_type, "cost")
VALUES(11, 2, 'North Indian', 'Manali Cafe', '2026-04-10', NULL, NULL);
INSERT INTO public.food
(food_id, trip_id, food_type, restaurant_name, meal_date, cuisine_type, "cost")
VALUES(12, 1, 'Seafood', 'Goa Spice Restaurant', '2026-04-10', NULL, NULL);
INSERT INTO public.food
(food_id, trip_id, food_type, restaurant_name, meal_date, cuisine_type, "cost")
VALUES(13, 1, 'Seafood', 'Goa Spice Restaurant', '2026-04-10', NULL, NULL);
INSERT INTO public.food
(food_id, trip_id, food_type, restaurant_name, meal_date, cuisine_type, "cost")
VALUES(14, 1, 'Seafood', 'Goa Spice Restaurant', '2026-04-10', NULL, NULL);
INSERT INTO public.food
(food_id, trip_id, food_type, restaurant_name, meal_date, cuisine_type, "cost")
VALUES(15, 4, 'South Indian', 'Kerala Spice House', '2026-04-10', NULL, NULL);
INSERT INTO public.food
(food_id, trip_id, food_type, restaurant_name, meal_date, cuisine_type, "cost")
VALUES(16, 1, 'Seafood', 'Goa Spice Restaurant', '2026-04-13', NULL, NULL);
INSERT INTO public.food
(food_id, trip_id, food_type, restaurant_name, meal_date, cuisine_type, "cost")
VALUES(17, 5, 'Tibetan', 'Ladakh Mountain Cafe', '2026-04-13', NULL, NULL);
INSERT INTO public.food
(food_id, trip_id, food_type, restaurant_name, meal_date, cuisine_type, "cost")
VALUES(18, 11, 'Dinner', 'Himalayan Feast', '2025-11-16', 'North Indian', 850.00);
INSERT INTO public.food
(food_id, trip_id, food_type, restaurant_name, meal_date, cuisine_type, "cost")
VALUES(19, 12, 'Lunch', 'Goa Beach Shack', '2025-08-06', 'Seafood', 600.00);
INSERT INTO public.food
(food_id, trip_id, food_type, restaurant_name, meal_date, cuisine_type, "cost")
VALUES(20, 11, 'Dinner', 'Himalayan Feast', '2025-11-16', 'North Indian', 850.00);
INSERT INTO public.food
(food_id, trip_id, food_type, restaurant_name, meal_date, cuisine_type, "cost")
VALUES(21, 11, 'Dinner', 'Himalayan Feast', '2025-11-16', 'North Indian', 850.00);
INSERT INTO public.food
(food_id, trip_id, food_type, restaurant_name, meal_date, cuisine_type, "cost")
VALUES(22, 1, 'Seafood', 'Goa Spice Restaurant', '2026-04-13', NULL, NULL);
INSERT INTO public.food
(food_id, trip_id, food_type, restaurant_name, meal_date, cuisine_type, "cost")
VALUES(23, 1, 'Seafood', 'Goa Spice Restaurant', '2026-04-13', NULL, NULL);
INSERT INTO public.food
(food_id, trip_id, food_type, restaurant_name, meal_date, cuisine_type, "cost")
VALUES(24, 12, 'Lunch', 'Goa Beach Shack', '2025-08-06', 'Seafood', 600.00);
INSERT INTO public.food
(food_id, trip_id, food_type, restaurant_name, meal_date, cuisine_type, "cost")
VALUES(25, 7, 'Seafood', 'Island Seafood Shack', '2026-04-13', NULL, NULL);
INSERT INTO public.food
(food_id, trip_id, food_type, restaurant_name, meal_date, cuisine_type, "cost")
VALUES(26, 4, 'South Indian', 'Kerala Spice House', '2026-04-13', NULL, NULL);
INSERT INTO public.food
(food_id, trip_id, food_type, restaurant_name, meal_date, cuisine_type, "cost")
VALUES(27, 1, 'Seafood', 'Goa Spice Restaurant', '2026-04-13', NULL, NULL);
INSERT INTO public.food
(food_id, trip_id, food_type, restaurant_name, meal_date, cuisine_type, "cost")
VALUES(28, 1, 'Seafood', 'Goa Spice Restaurant', '2026-04-13', NULL, NULL);
INSERT INTO public.food
(food_id, trip_id, food_type, restaurant_name, meal_date, cuisine_type, "cost")
VALUES(29, 12, 'Lunch', 'Goa Beach Shack', '2025-08-06', 'Seafood', 600.00);
INSERT INTO public.food
(food_id, trip_id, food_type, restaurant_name, meal_date, cuisine_type, "cost")
VALUES(30, 1, 'Seafood', 'Goa Spice Restaurant', '2026-04-10', NULL, NULL);
INSERT INTO public.food
(food_id, trip_id, food_type, restaurant_name, meal_date, cuisine_type, "cost")
VALUES(31, 9, 'Multi-cuisine', 'Lakeview Dining', '2026-04-14', NULL, NULL);
INSERT INTO public.food
(food_id, trip_id, food_type, restaurant_name, meal_date, cuisine_type, "cost")
VALUES(32, 3, 'Rajasthani', 'Jaipur Royal Kitchen', '2026-04-14', NULL, NULL);
INSERT INTO public.food
(food_id, trip_id, food_type, restaurant_name, meal_date, cuisine_type, "cost")
VALUES(33, 3, 'Rajasthani', 'Jaipur Royal Kitchen', '2026-04-14', NULL, NULL);
INSERT INTO public.food
(food_id, trip_id, food_type, restaurant_name, meal_date, cuisine_type, "cost")
VALUES(34, 1, 'Seafood', 'Goa Spice Restaurant', '2026-04-13', NULL, NULL);
INSERT INTO public.food
(food_id, trip_id, food_type, restaurant_name, meal_date, cuisine_type, "cost")
VALUES(35, 6, 'Cafe', 'Darjeeling Tea Lounge', '2026-04-14', NULL, NULL);
INSERT INTO public.food
(food_id, trip_id, food_type, restaurant_name, meal_date, cuisine_type, "cost")
VALUES(36, 6, 'Cafe', 'Darjeeling Tea Lounge', '2026-04-14', NULL, NULL);
INSERT INTO public.food
(food_id, trip_id, food_type, restaurant_name, meal_date, cuisine_type, "cost")
VALUES(37, 3, 'Rajasthani', 'Jaipur Royal Kitchen', '2026-04-14', NULL, NULL);
INSERT INTO public.food
(food_id, trip_id, food_type, restaurant_name, meal_date, cuisine_type, "cost")
VALUES(38, 1, 'Seafood', 'Goa Spice Restaurant', '2026-04-13', NULL, NULL);
INSERT INTO public.food
(food_id, trip_id, food_type, restaurant_name, meal_date, cuisine_type, "cost")
VALUES(39, 3, 'Rajasthani', 'Jaipur Royal Kitchen', '2026-04-14', NULL, NULL);
INSERT INTO public.food
(food_id, trip_id, food_type, restaurant_name, meal_date, cuisine_type, "cost")
VALUES(40, 3, 'Rajasthani', 'Jaipur Royal Kitchen', '2026-04-17', NULL, NULL);
INSERT INTO public.food
(food_id, trip_id, food_type, restaurant_name, meal_date, cuisine_type, "cost")
VALUES(41, 1, 'Seafood', 'Goa Spice Restaurant', '2026-04-13', NULL, NULL);
INSERT INTO public.food
(food_id, trip_id, food_type, restaurant_name, meal_date, cuisine_type, "cost")
VALUES(42, 1, 'Seafood', 'Goa Spice Restaurant', '2026-04-13', NULL, NULL);
INSERT INTO public.food
(food_id, trip_id, food_type, restaurant_name, meal_date, cuisine_type, "cost")
VALUES(43, 12, 'Lunch', 'Goa Beach Shack', '2025-08-06', 'Seafood', 600.00);
INSERT INTO public.food
(food_id, trip_id, food_type, restaurant_name, meal_date, cuisine_type, "cost")
VALUES(44, 11, 'Dinner', 'Himalayan Feast', '2025-11-16', 'North Indian', 850.00);
INSERT INTO public.food
(food_id, trip_id, food_type, restaurant_name, meal_date, cuisine_type, "cost")
VALUES(45, 1, 'Seafood', 'Goa Spice Restaurant', '2026-04-13', NULL, NULL);
INSERT INTO public.food
(food_id, trip_id, food_type, restaurant_name, meal_date, cuisine_type, "cost")
VALUES(46, 1, 'Seafood', 'Goa Spice Restaurant (STANDARD Plan)', '2026-04-13', NULL, 0.00);


INSERT INTO public.activity
(activity_id, trip_id, activity_name, "location", activity_date, duration_hours, costs, booking_status, booking_reference, notes)
VALUES(1, 1, 'Scuba Diving', 'Goa Beach', '2026-02-11', 3, 2500.00, NULL, NULL, NULL);
INSERT INTO public.activity
(activity_id, trip_id, activity_name, "location", activity_date, duration_hours, costs, booking_status, booking_reference, notes)
VALUES(2, 2, 'Snow Skiing', 'Manali', '2026-01-06', 4, 3000.00, NULL, NULL, NULL);
INSERT INTO public.activity
(activity_id, trip_id, activity_name, "location", activity_date, duration_hours, costs, booking_status, booking_reference, notes)
VALUES(3, 3, 'City Palace Tour', 'Jaipur', '2026-03-13', 2, 800.00, NULL, NULL, NULL);
INSERT INTO public.activity
(activity_id, trip_id, activity_name, "location", activity_date, duration_hours, costs, booking_status, booking_reference, notes)
VALUES(4, 4, 'Houseboat Ride', 'Kerala Backwaters', '2026-06-02', 5, 3500.00, NULL, NULL, NULL);
INSERT INTO public.activity
(activity_id, trip_id, activity_name, "location", activity_date, duration_hours, costs, booking_status, booking_reference, notes)
VALUES(5, 5, 'Bike Expedition', 'Ladakh', '2026-07-11', 8, 5000.00, NULL, NULL, NULL);
INSERT INTO public.activity
(activity_id, trip_id, activity_name, "location", activity_date, duration_hours, costs, booking_status, booking_reference, notes)
VALUES(6, 6, 'Tea Garden Walk', 'Darjeeling', '2026-04-06', 2, 500.00, NULL, NULL, NULL);
INSERT INTO public.activity
(activity_id, trip_id, activity_name, "location", activity_date, duration_hours, costs, booking_status, booking_reference, notes)
VALUES(7, 7, 'Snorkeling', 'Andaman Beach', '2026-02-21', 2, 2000.00, NULL, NULL, NULL);
INSERT INTO public.activity
(activity_id, trip_id, activity_name, "location", activity_date, duration_hours, costs, booking_status, booking_reference, notes)
VALUES(8, 8, 'River Rafting', 'Rishikesh', '2026-05-13', 3, 1800.00, NULL, NULL, NULL);
INSERT INTO public.activity
(activity_id, trip_id, activity_name, "location", activity_date, duration_hours, costs, booking_status, booking_reference, notes)
VALUES(9, 9, 'Boat Ride', 'Lake Pichola', '2026-03-06', 1, 700.00, NULL, NULL, NULL);
INSERT INTO public.activity
(activity_id, trip_id, activity_name, "location", activity_date, duration_hours, costs, booking_status, booking_reference, notes)
VALUES(10, 10, 'Snow Trekking', 'Shimla', '2026-12-21', 4, 2200.00, NULL, NULL, NULL);
INSERT INTO public.activity
(activity_id, trip_id, activity_name, "location", activity_date, duration_hours, costs, booking_status, booking_reference, notes)
VALUES(11, 1, 'Scuba Diving', 'Goa Beach', '2026-02-11', 3, 2500.00, 'BOOKED', NULL, NULL);
INSERT INTO public.activity
(activity_id, trip_id, activity_name, "location", activity_date, duration_hours, costs, booking_status, booking_reference, notes)
VALUES(12, 1, 'Scuba Diving', 'Goa Beach', '2026-02-11', 3, 2500.00, 'BOOKED', NULL, NULL);
INSERT INTO public.activity
(activity_id, trip_id, activity_name, "location", activity_date, duration_hours, costs, booking_status, booking_reference, notes)
VALUES(13, 1, 'Scuba Diving', 'Goa Beach', '2026-02-11', 3, 2500.00, 'BOOKED', NULL, NULL);
INSERT INTO public.activity
(activity_id, trip_id, activity_name, "location", activity_date, duration_hours, costs, booking_status, booking_reference, notes)
VALUES(14, 4, 'Houseboat Ride', 'Kerala Backwaters', '2026-06-02', 5, 3500.00, 'BOOKED', NULL, NULL);
INSERT INTO public.activity
(activity_id, trip_id, activity_name, "location", activity_date, duration_hours, costs, booking_status, booking_reference, notes)
VALUES(15, 1, 'Scuba Diving', 'Goa Beach', '2026-02-11', 3, 2500.00, 'BOOKED', NULL, NULL);
INSERT INTO public.activity
(activity_id, trip_id, activity_name, "location", activity_date, duration_hours, costs, booking_status, booking_reference, notes)
VALUES(16, 1, 'Scuba Diving', 'Goa Beach', '2026-02-11', 3, 2500.00, 'BOOKED', NULL, NULL);
INSERT INTO public.activity
(activity_id, trip_id, activity_name, "location", activity_date, duration_hours, costs, booking_status, booking_reference, notes)
VALUES(17, 1, 'Scuba Diving', 'Goa Beach', '2026-02-11', 3, 2500.00, 'BOOKED', NULL, NULL);
INSERT INTO public.activity
(activity_id, trip_id, activity_name, "location", activity_date, duration_hours, costs, booking_status, booking_reference, notes)
VALUES(18, 7, 'Snorkeling', 'Andaman Beach', '2026-02-21', 2, 2000.00, 'BOOKED', NULL, NULL);
INSERT INTO public.activity
(activity_id, trip_id, activity_name, "location", activity_date, duration_hours, costs, booking_status, booking_reference, notes)
VALUES(19, 4, 'Houseboat Ride', 'Kerala Backwaters', '2026-06-02', 5, 3500.00, 'BOOKED', NULL, NULL);
INSERT INTO public.activity
(activity_id, trip_id, activity_name, "location", activity_date, duration_hours, costs, booking_status, booking_reference, notes)
VALUES(20, 1, 'Scuba Diving', 'Goa Beach', '2026-02-11', 3, 2500.00, 'BOOKED', NULL, NULL);
INSERT INTO public.activity
(activity_id, trip_id, activity_name, "location", activity_date, duration_hours, costs, booking_status, booking_reference, notes)
VALUES(21, 1, 'Scuba Diving', 'Goa Beach', '2026-02-11', 3, 2500.00, 'BOOKED', NULL, NULL);
INSERT INTO public.activity
(activity_id, trip_id, activity_name, "location", activity_date, duration_hours, costs, booking_status, booking_reference, notes)
VALUES(22, 1, 'Scuba Diving', 'Goa Beach', '2026-02-11', 3, 2500.00, 'BOOKED', NULL, NULL);
INSERT INTO public.activity
(activity_id, trip_id, activity_name, "location", activity_date, duration_hours, costs, booking_status, booking_reference, notes)
VALUES(23, 9, 'Boat Ride', 'Lake Pichola', '2026-03-06', 1, 700.00, 'BOOKED', NULL, NULL);
INSERT INTO public.activity
(activity_id, trip_id, activity_name, "location", activity_date, duration_hours, costs, booking_status, booking_reference, notes)
VALUES(24, 3, 'City Palace Tour', 'Jaipur', '2026-03-13', 2, 800.00, 'BOOKED', NULL, NULL);
INSERT INTO public.activity
(activity_id, trip_id, activity_name, "location", activity_date, duration_hours, costs, booking_status, booking_reference, notes)
VALUES(25, 3, 'City Palace Tour', 'Jaipur', '2026-03-13', 2, 800.00, 'BOOKED', NULL, NULL);
INSERT INTO public.activity
(activity_id, trip_id, activity_name, "location", activity_date, duration_hours, costs, booking_status, booking_reference, notes)
VALUES(26, 1, 'Scuba Diving', 'Goa Beach', '2026-02-11', 3, 2500.00, 'BOOKED', NULL, NULL);
INSERT INTO public.activity
(activity_id, trip_id, activity_name, "location", activity_date, duration_hours, costs, booking_status, booking_reference, notes)
VALUES(27, 6, 'Tea Garden Walk', 'Darjeeling', '2026-04-06', 2, 500.00, 'BOOKED', NULL, NULL);
INSERT INTO public.activity
(activity_id, trip_id, activity_name, "location", activity_date, duration_hours, costs, booking_status, booking_reference, notes)
VALUES(28, 3, 'City Palace Tour', 'Jaipur', '2026-03-13', 2, 800.00, 'BOOKED', NULL, NULL);
INSERT INTO public.activity
(activity_id, trip_id, activity_name, "location", activity_date, duration_hours, costs, booking_status, booking_reference, notes)
VALUES(29, 1, 'Scuba Diving', 'Goa Beach', '2026-02-11', 3, 2500.00, 'BOOKED', NULL, NULL);
INSERT INTO public.activity
(activity_id, trip_id, activity_name, "location", activity_date, duration_hours, costs, booking_status, booking_reference, notes)
VALUES(30, 3, 'City Palace Tour', 'Jaipur', '2026-03-13', 2, 800.00, 'BOOKED', NULL, NULL);
INSERT INTO public.activity
(activity_id, trip_id, activity_name, "location", activity_date, duration_hours, costs, booking_status, booking_reference, notes)
VALUES(31, 3, 'City Palace Tour', 'Jaipur', '2026-03-13', 2, 800.00, 'BOOKED', NULL, NULL);
INSERT INTO public.activity
(activity_id, trip_id, activity_name, "location", activity_date, duration_hours, costs, booking_status, booking_reference, notes)
VALUES(32, 1, 'Scuba Diving', 'Goa Beach', '2026-02-11', 3, 2500.00, 'BOOKED', NULL, NULL);
INSERT INTO public.activity
(activity_id, trip_id, activity_name, "location", activity_date, duration_hours, costs, booking_status, booking_reference, notes)
VALUES(33, 1, 'Scuba Diving', 'Goa Beach', '2026-02-11', 3, 2500.00, 'BOOKED', NULL, NULL);
INSERT INTO public.activity
(activity_id, trip_id, activity_name, "location", activity_date, duration_hours, costs, booking_status, booking_reference, notes)
VALUES(34, 1, 'Scuba Diving', 'Goa Beach', '2026-02-11', 3, 2500.00, 'BOOKED', NULL, NULL);
INSERT INTO public.activity
(activity_id, trip_id, activity_name, "location", activity_date, duration_hours, costs, booking_status, booking_reference, notes)
VALUES(35, 1, 'Scuba Diving (MORNING)', 'Goa Beach', '2026-02-11', 3, 2500.00, 'BOOKED', NULL, NULL);
INSERT INTO public.activity
(activity_id, trip_id, activity_name, "location", activity_date, duration_hours, costs, booking_status, booking_reference, notes)
VALUES(36, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public.activity
(activity_id, trip_id, activity_name, "location", activity_date, duration_hours, costs, booking_status, booking_reference, notes)
VALUES(37, 1, 'Scuba Diving (MORNING)', 'Goa Beach', '2026-02-11', 3, 2500.00, 'BOOKED', NULL, NULL);

INSERT INTO public.users
(user_id, full_name, email, phone, age, gender, life_stage, travel_personality, travel_confidence, created_at, preferred_budget, user_type)
VALUES(1, 'Neha Nupur', 'neha@gmail.com', '9898989898', 22, 'Female', NULL, NULL, NULL, '2026-03-07 13:49:25.820', NULL, NULL);
INSERT INTO public.users
(user_id, full_name, email, phone, age, gender, life_stage, travel_personality, travel_confidence, created_at, preferred_budget, user_type)
VALUES(2, 'Rohan Sharma', 'rohan@gmail.com', '9876543210', 25, 'Male', NULL, NULL, NULL, '2026-03-07 13:49:35.809', NULL, NULL);
INSERT INTO public.users
(user_id, full_name, email, phone, age, gender, life_stage, travel_personality, travel_confidence, created_at, preferred_budget, user_type)
VALUES(3, 'Aditi Singh', 'aditi@gmail.com', '9123456789', 23, 'Female', NULL, NULL, NULL, '2026-03-07 13:49:45.991', NULL, NULL);
INSERT INTO public.users
(user_id, full_name, email, phone, age, gender, life_stage, travel_personality, travel_confidence, created_at, preferred_budget, user_type)
VALUES(4, 'Arjun Verma', 'arjun@gmail.com', '9000000001', 27, 'Male', NULL, NULL, NULL, '2026-03-07 13:50:00.671', NULL, NULL);
INSERT INTO public.users
(user_id, full_name, email, phone, age, gender, life_stage, travel_personality, travel_confidence, created_at, preferred_budget, user_type)
VALUES(5, 'Priya Mehta', 'priya@gmail.com', '9000000002', 24, 'Female', NULL, NULL, NULL, '2026-03-07 13:50:09.193', NULL, NULL);
INSERT INTO public.users
(user_id, full_name, email, phone, age, gender, life_stage, travel_personality, travel_confidence, created_at, preferred_budget, user_type)
VALUES(6, 'Rahul Kapoor', 'rahul@gmail.com', '9000000003', 28, 'Male', NULL, NULL, NULL, '2026-03-07 13:50:19.093', NULL, NULL);
INSERT INTO public.users
(user_id, full_name, email, phone, age, gender, life_stage, travel_personality, travel_confidence, created_at, preferred_budget, user_type)
VALUES(7, 'Sneha Gupta', 'sneha@gmail.com', '9000000004', 21, 'Female', NULL, NULL, NULL, '2026-03-07 13:50:31.210', NULL, NULL);
INSERT INTO public.users
(user_id, full_name, email, phone, age, gender, life_stage, travel_personality, travel_confidence, created_at, preferred_budget, user_type)
VALUES(8, 'Karan Patel', 'karan@gmail.com', '9000000005', 26, 'Male', NULL, NULL, NULL, '2026-03-07 13:50:42.099', NULL, NULL);
INSERT INTO public.users
(user_id, full_name, email, phone, age, gender, life_stage, travel_personality, travel_confidence, created_at, preferred_budget, user_type)
VALUES(9, 'Simran Kaur', 'simran@gmail.com', '9000000006', 23, 'Female', NULL, NULL, NULL, '2026-03-07 13:50:48.924', NULL, NULL);
INSERT INTO public.users
(user_id, full_name, email, phone, age, gender, life_stage, travel_personality, travel_confidence, created_at, preferred_budget, user_type)
VALUES(10, 'Aman Singh', 'aman@gmail.com', '9000000007', 29, 'Male', NULL, NULL, NULL, '2026-03-07 13:50:56.904', NULL, NULL);
INSERT INTO public.users
(user_id, full_name, email, phone, age, gender, life_stage, travel_personality, travel_confidence, created_at, preferred_budget, user_type)
VALUES(11, 'Aashvi Ahuja', 'aashviahuja@gmail.com', '7264827163', 23, 'Female', NULL, NULL, NULL, '2026-04-01 02:52:12.883', NULL, NULL);
INSERT INTO public.users
(user_id, full_name, email, phone, age, gender, life_stage, travel_personality, travel_confidence, created_at, preferred_budget, user_type)
VALUES(12, 'Nisha', 'nisha@gmail.com', '9876543210', 23, 'Female', NULL, NULL, NULL, '2026-04-11 01:10:00.076', NULL, NULL);
INSERT INTO public.users
(user_id, full_name, email, phone, age, gender, life_stage, travel_personality, travel_confidence, created_at, preferred_budget, user_type)
VALUES(13, 'diya', 'diya@gmail.com', '9823482192', 25, 'Female', NULL, NULL, NULL, '2026-04-13 22:03:14.845', NULL, NULL);
INSERT INTO public.users
(user_id, full_name, email, phone, age, gender, life_stage, travel_personality, travel_confidence, created_at, preferred_budget, user_type)
VALUES(17, 'Eshita', 'eshita@gmail.com', '9876543210', 28, 'Female', NULL, NULL, NULL, '2026-04-13 22:57:38.204', NULL, NULL);
INSERT INTO public.users
(user_id, full_name, email, phone, age, gender, life_stage, travel_personality, travel_confidence, created_at, preferred_budget, user_type)
VALUES(18, 'Annu', 'annu@gmail.com', '7839274922', 22, 'Female', NULL, NULL, NULL, '2026-04-14 10:59:10.874', NULL, NULL);
INSERT INTO public.users
(user_id, full_name, email, phone, age, gender, life_stage, travel_personality, travel_confidence, created_at, preferred_budget, user_type)
VALUES(19, 'nishu', 'nishu@gmail.com', '9876543210', 25, 'Male', NULL, NULL, NULL, '2026-04-15 00:28:17.599', NULL, NULL);
INSERT INTO public.users
(user_id, full_name, email, phone, age, gender, life_stage, travel_personality, travel_confidence, created_at, preferred_budget, user_type)
VALUES(20, 'Ritika', 'ritika@gmail.com', '9876543210', 23, 'Female', NULL, NULL, NULL, '2026-04-17 20:54:49.250', NULL, NULL);
INSERT INTO public.users
(user_id, full_name, email, phone, age, gender, life_stage, travel_personality, travel_confidence, created_at, preferred_budget, user_type)
VALUES(21, 'prerna', 'prerna@gmail.com', '9876543210', 23, 'Female', NULL, NULL, NULL, '2026-04-17 21:12:18.261', NULL, NULL);
INSERT INTO public.users
(user_id, full_name, email, phone, age, gender, life_stage, travel_personality, travel_confidence, created_at, preferred_budget, user_type)
VALUES(22, 'Nidhi Nupur', 'nidhi@gmail.com', '+919470480900', 20, 'Female', NULL, NULL, NULL, '2026-05-27 21:53:29.578', NULL, NULL);
INSERT INTO public.users
(user_id, full_name, email, phone, age, gender, life_stage, travel_personality, travel_confidence, created_at, preferred_budget, user_type)
VALUES(23, 'Roshani', 'rosh@gmail.com', '6531907529', 25, 'Female', NULL, NULL, NULL, '2026-06-12 01:55:48.443', NULL, NULL);

INSERT INTO public.trips
(trip_id, trip_title, destination, trip_type, purpose_of_travel, suitable_age_group, season, pace_level, risk_level, start_date, end_date, max_capacity, base_price, budget_level)
VALUES(1, 'Goa Beach Vacation', 'Goa', 'Leisure', 'Vacation', '18-35', 'Winter', 'Relaxed', 'Low', '2026-02-10', '2026-02-15', 20, NULL, NULL);
INSERT INTO public.trips
(trip_id, trip_title, destination, trip_type, purpose_of_travel, suitable_age_group, season, pace_level, risk_level, start_date, end_date, max_capacity, base_price, budget_level)
VALUES(2, 'Manali Snow Adventure', 'Manali', 'Adventure', 'Exploration', '18-40', 'Winter', 'Moderate', 'Medium', '2026-01-05', '2026-01-10', 15, NULL, NULL);
INSERT INTO public.trips
(trip_id, trip_title, destination, trip_type, purpose_of_travel, suitable_age_group, season, pace_level, risk_level, start_date, end_date, max_capacity, base_price, budget_level)
VALUES(3, 'Jaipur Heritage Tour', 'Jaipur', 'Cultural', 'Heritage', '20-50', 'Winter', 'Relaxed', 'Low', '2026-03-12', '2026-03-16', 25, NULL, NULL);
INSERT INTO public.trips
(trip_id, trip_title, destination, trip_type, purpose_of_travel, suitable_age_group, season, pace_level, risk_level, start_date, end_date, max_capacity, base_price, budget_level)
VALUES(4, 'Kerala Backwater Experience', 'Kerala', 'Leisure', 'Nature', '18-45', 'Monsoon', 'Relaxed', 'Low', '2026-06-01', '2026-06-06', 20, NULL, NULL);
INSERT INTO public.trips
(trip_id, trip_title, destination, trip_type, purpose_of_travel, suitable_age_group, season, pace_level, risk_level, start_date, end_date, max_capacity, base_price, budget_level)
VALUES(5, 'Ladakh Bike Expedition', 'Ladakh', 'Adventure', 'Road Trip', '21-40', 'Summer', 'Fast', 'High', '2026-07-10', '2026-07-18', 12, NULL, NULL);
INSERT INTO public.trips
(trip_id, trip_title, destination, trip_type, purpose_of_travel, suitable_age_group, season, pace_level, risk_level, start_date, end_date, max_capacity, base_price, budget_level)
VALUES(6, 'Darjeeling Tea Garden Tour', 'Darjeeling', 'Leisure', 'Relaxation', '20-50', 'Spring', 'Relaxed', 'Low', '2026-04-05', '2026-04-10', 18, NULL, NULL);
INSERT INTO public.trips
(trip_id, trip_title, destination, trip_type, purpose_of_travel, suitable_age_group, season, pace_level, risk_level, start_date, end_date, max_capacity, base_price, budget_level)
VALUES(7, 'Andaman Island Escape', 'Andaman', 'Leisure', 'Vacation', '18-40', 'Winter', 'Relaxed', 'Low', '2026-02-20', '2026-02-25', 20, NULL, NULL);
INSERT INTO public.trips
(trip_id, trip_title, destination, trip_type, purpose_of_travel, suitable_age_group, season, pace_level, risk_level, start_date, end_date, max_capacity, base_price, budget_level)
VALUES(8, 'Rishikesh Adventure Camp', 'Rishikesh', 'Adventure', 'Rafting', '18-35', 'Summer', 'Fast', 'Medium', '2026-05-12', '2026-05-15', 16, NULL, NULL);
INSERT INTO public.trips
(trip_id, trip_title, destination, trip_type, purpose_of_travel, suitable_age_group, season, pace_level, risk_level, start_date, end_date, max_capacity, base_price, budget_level)
VALUES(9, 'Udaipur Lake Tour', 'Udaipur', 'Leisure', 'Sightseeing', '18-50', 'Winter', 'Relaxed', 'Low', '2026-03-05', '2026-03-08', 22, NULL, NULL);
INSERT INTO public.trips
(trip_id, trip_title, destination, trip_type, purpose_of_travel, suitable_age_group, season, pace_level, risk_level, start_date, end_date, max_capacity, base_price, budget_level)
VALUES(10, 'Shimla Snow Escape', 'Shimla', 'Leisure', 'Holiday', '18-40', 'Winter', 'Relaxed', 'Low', '2026-12-20', '2026-12-25', 20, NULL, NULL);
INSERT INTO public.trips
(trip_id, trip_title, destination, trip_type, purpose_of_travel, suitable_age_group, season, pace_level, risk_level, start_date, end_date, max_capacity, base_price, budget_level)
VALUES(11, 'Manali: The Himalayan Adventure', 'Manali', 'Trekking', 'Adventure & Photography', 'Ages 18-35', 'Winter', 'Moderate', 'Medium', '2025-11-15', '2025-11-22', 15, 6500.00, 'LOW');
INSERT INTO public.trips
(trip_id, trip_title, destination, trip_type, purpose_of_travel, suitable_age_group, season, pace_level, risk_level, start_date, end_date, max_capacity, base_price, budget_level)
VALUES(12, 'Goa Party Cruise & Beach Hub', 'Goa', 'College', 'Leisure & Party', 'Ages 18-25', 'Monsoon', 'Fast', 'Low', '2025-08-05', '2025-08-10', 25, 4500.00, 'LOW');
INSERT INTO public.trips
(trip_id, trip_title, destination, trip_type, purpose_of_travel, suitable_age_group, season, pace_level, risk_level, start_date, end_date, max_capacity, base_price, budget_level)
VALUES(13, 'Rishikesh: River Rafting Spirit', 'Rishikesh', 'Family', 'Religious & Adventure', 'Ages 12+', 'Summer', 'Adventure', 'Medium', '2025-05-12', '2025-05-15', 12, 7500.00, 'MEDIUM');
INSERT INTO public.trips
(trip_id, trip_title, destination, trip_type, purpose_of_travel, suitable_age_group, season, pace_level, risk_level, start_date, end_date, max_capacity, base_price, budget_level)
VALUES(14, 'Kerala: Alleppey Houseboat Serenity', 'Kerala', 'Family', 'Relaxation', 'All Ages', 'Winter', 'Relaxed', 'Low', '2025-12-20', '2025-12-26', 8, 11000.00, 'MEDIUM');
INSERT INTO public.trips
(trip_id, trip_title, destination, trip_type, purpose_of_travel, suitable_age_group, season, pace_level, risk_level, start_date, end_date, max_capacity, base_price, budget_level)
VALUES(15, 'Ladakh: The Frozen River Chardar', 'Ladakh', 'Adventure', 'Extreme Trekking', 'Ages 21-45', 'Winter', 'Intense', 'High', '2025-02-10', '2025-02-18', 5, 23000.00, 'HIGH');
INSERT INTO public.trips
(trip_id, trip_title, destination, trip_type, purpose_of_travel, suitable_age_group, season, pace_level, risk_level, start_date, end_date, max_capacity, base_price, budget_level)
VALUES(16, 'Jaipur: The Royal Heritage Tour', 'Jaipur', 'Family', 'Cultural Heritage', 'All Ages', 'Winter', 'Moderate', 'Low', '2025-11-02', '2025-11-05', 20, 8500.00, 'MEDIUM');
INSERT INTO public.trips
(trip_id, trip_title, destination, trip_type, purpose_of_travel, suitable_age_group, season, pace_level, risk_level, start_date, end_date, max_capacity, base_price, budget_level)
VALUES(17, 'Andaman: Island Hopping Escape', 'Andaman', 'Honeymoon', 'Beach & Relaxation', 'Ages 18+', 'Summer', 'Relaxed', 'Low', '2025-04-10', '2025-04-17', 10, 18500.00, 'HIGH');
INSERT INTO public.trips
(trip_id, trip_title, destination, trip_type, purpose_of_travel, suitable_age_group, season, pace_level, risk_level, start_date, end_date, max_capacity, base_price, budget_level)
VALUES(18, 'Varanasi: Spiritual Ganga Aarti Journey', 'Varanasi', 'Pilgrimage', 'Spiritual & Cultural', 'All Ages', 'Winter', 'Moderate', 'Low', '2025-01-14', '2025-01-17', 30, 3500.00, 'LOW');
INSERT INTO public.trips
(trip_id, trip_title, destination, trip_type, purpose_of_travel, suitable_age_group, season, pace_level, risk_level, start_date, end_date, max_capacity, base_price, budget_level)
VALUES(19, 'Munnar: Tea Valley Trek', 'Munnar', 'Nature', 'Nature & Photography', 'Ages 15+', 'Monsoon', 'Moderate', 'Low', '2025-07-05', '2025-07-10', 18, 5500.00, 'LOW');
INSERT INTO public.trips
(trip_id, trip_title, destination, trip_type, purpose_of_travel, suitable_age_group, season, pace_level, risk_level, start_date, end_date, max_capacity, base_price, budget_level)
VALUES(20, 'Kashmir: Dal Lake & Gulmarg Snow', 'Kashmir', 'Adventure', 'Snowboarding & Sightseeing', 'Ages 16-50', 'Winter', 'Moderate', 'Medium', '2025-12-28', '2026-01-04', 14, 15000.00, 'HIGH');

INSERT INTO public.contact_messages
(id, email, full_name, message, submitted_at)
VALUES(1, 'shikha@gmail.com', 'Shikha', 'Hello Voyager, I have some query.', '2026-04-14 02:16:49.112');
INSERT INTO public.contact_messages
(id, email, full_name, message, submitted_at)
VALUES(2, 'fsj@gmail.com', 'sd', 'dsfsfsd', '2026-04-14 11:03:06.810');
INSERT INTO public.contact_messages
(id, email, full_name, message, submitted_at)
VALUES(3, 'nishu@gmail.com', 'Nishu', 'Hello Neha, I''m your friend, Nishu :)', '2026-04-15 00:30:00.943');
INSERT INTO public.contact_messages
(id, email, full_name, message, submitted_at)
VALUES(4, 'nisha@gmail.com', 'Nisha Sharma', 'Hello. This is just a test message.', '2026-06-12 01:12:54.970');


