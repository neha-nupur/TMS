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
