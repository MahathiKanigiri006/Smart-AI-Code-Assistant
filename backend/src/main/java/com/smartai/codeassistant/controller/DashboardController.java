package com.smartai.codeassistant.controller;

import com.smartai.codeassistant.dto.DashboardResponse;
import com.smartai.codeassistant.service.DashboardService;
import com.smartai.codeassistant.service.auth.CurrentUserService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {

    private final DashboardService dashboardService;
    private final CurrentUserService currentUserService;

    public DashboardController(DashboardService dashboardService, CurrentUserService currentUserService) {
        this.dashboardService = dashboardService;
        this.currentUserService = currentUserService;
    }

    @GetMapping
    public DashboardResponse dashboard() {
        return dashboardService.get(currentUserService.userId());
    }
}
