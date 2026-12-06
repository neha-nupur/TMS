package com.trip.tripmanagement.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;

@Entity
@Table(name = "destinations")
public class Destination {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "destination_id")
    private Integer destinationId;

    @Column(name = "destination_name")
    private String destinationName;

    @Column(name = "state")
    private String state;

    @Column(name = "country")
    private String country;

    @Column(name = "climate")
    private String climate;

    @Column(name = "best_season")
    private String bestSeason;

    @Column(name = "crowd_level")
    private String crowdLevel;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(name = "image_url", length = 500)
    private String imageUrl;

    private String region;

    private String category;

    @Column(columnDefinition = "TEXT")
    private String attractions;

    @Column(name = "starting_price")
    private BigDecimal startingPrice;

    private Boolean active = true;

    @Column(name = "short_intro", length = 500)
    private String shortIntro;

    @Column(name = "ideal_duration")
    private String idealDuration;

    @Column(name = "culture_traditions", columnDefinition = "TEXT")
    private String cultureTraditions;

    @Column(name = "famous_cuisines", columnDefinition = "TEXT")
    private String famousCuisines;

    @Column(name = "local_transport_info", columnDefinition = "TEXT")
    private String localTransportInfo;

    @Column(name = "nearby_attractions", columnDefinition = "TEXT")
    private String nearbyAttractions;

    @Column(name = "travel_tips", columnDefinition = "TEXT")
    private String travelTips;

    @Column(name = "budget_range")
    private String budgetRange;

    @Column(name = "popular_categories")
    private String popularCategories;

    @Column(name = "gallery_images", columnDefinition = "TEXT")
    private String galleryImages;

    private Double latitude;
    private Double longitude;

    // ===== GETTERS & SETTERS =====

    public Integer getDestinationId() { return destinationId; }
    public void setDestinationId(Integer destinationId) { this.destinationId = destinationId; }

    public String getDestinationName() { return destinationName; }
    public void setDestinationName(String destinationName) { this.destinationName = destinationName; }

    public String getState() { return state; }
    public void setState(String state) { this.state = state; }

    public String getCountry() { return country; }
    public void setCountry(String country) { this.country = country; }

    public String getClimate() { return climate; }
    public void setClimate(String climate) { this.climate = climate; }

    public String getBestSeason() { return bestSeason; }
    public void setBestSeason(String bestSeason) { this.bestSeason = bestSeason; }

    public String getCrowdLevel() { return crowdLevel; }
    public void setCrowdLevel(String crowdLevel) { this.crowdLevel = crowdLevel; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public String getImageUrl() { return imageUrl; }
    public void setImageUrl(String imageUrl) { this.imageUrl = imageUrl; }

    public String getRegion() { return region; }
    public void setRegion(String region) { this.region = region; }

    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }

    public String getAttractions() { return attractions; }
    public void setAttractions(String attractions) { this.attractions = attractions; }

    public BigDecimal getStartingPrice() { return startingPrice; }
    public void setStartingPrice(BigDecimal startingPrice) { this.startingPrice = startingPrice; }

    public Boolean getActive() { return active; }
    public void setActive(Boolean active) { this.active = active; }

    public String getShortIntro() { return shortIntro; }
    public void setShortIntro(String shortIntro) { this.shortIntro = shortIntro; }

    public String getIdealDuration() { return idealDuration; }
    public void setIdealDuration(String idealDuration) { this.idealDuration = idealDuration; }

    public String getCultureTraditions() { return cultureTraditions; }
    public void setCultureTraditions(String cultureTraditions) { this.cultureTraditions = cultureTraditions; }

    public String getFamousCuisines() { return famousCuisines; }
    public void setFamousCuisines(String famousCuisines) { this.famousCuisines = famousCuisines; }

    public String getLocalTransportInfo() { return localTransportInfo; }
    public void setLocalTransportInfo(String localTransportInfo) { this.localTransportInfo = localTransportInfo; }

    public String getNearbyAttractions() { return nearbyAttractions; }
    public void setNearbyAttractions(String nearbyAttractions) { this.nearbyAttractions = nearbyAttractions; }

    public String getTravelTips() { return travelTips; }
    public void setTravelTips(String travelTips) { this.travelTips = travelTips; }

    public String getBudgetRange() { return budgetRange; }
    public void setBudgetRange(String budgetRange) { this.budgetRange = budgetRange; }

    public String getPopularCategories() { return popularCategories; }
    public void setPopularCategories(String popularCategories) { this.popularCategories = popularCategories; }

    public String getGalleryImages() { return galleryImages; }
    public void setGalleryImages(String galleryImages) { this.galleryImages = galleryImages; }

    public Double getLatitude() { return latitude; }
    public void setLatitude(Double latitude) { this.latitude = latitude; }

    public Double getLongitude() { return longitude; }
    public void setLongitude(Double longitude) { this.longitude = longitude; }
}
