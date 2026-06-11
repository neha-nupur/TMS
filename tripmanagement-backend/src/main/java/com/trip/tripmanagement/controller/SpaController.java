package com.trip.tripmanagement.controller;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.RequestMapping;

/**
 * Controller to handle Single Page Application (SPA) routing.
 * Any request to the React Router application routes will be forwarded
 * to the index.html page, allowing React Router to perform client-side rendering.
 */
@Controller
public class SpaController {

    @RequestMapping(value = {
        "/",
        "/about",
        "/contact",
        "/privacy",
        "/terms",
        "/login",
        "/signup",
        "/hotels/**",
        "/hotel/**",
        "/activities/**",
        "/activity/**",
        "/food/**",
        "/trips/**",
        "/trip/**",
        "/customize-trip/**",
        "/booking/**",
        "/ticket/**",
        "/dashboard/**"
    })
    public String forward() {
        return "forward:/index.html";
    }
}
