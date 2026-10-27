package devPilot.backend.controllers;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import devPilot.backend.services.RepoService;
import lombok.RequiredArgsConstructor;

@RestController 
@RequestMapping ("/api/repos")
@RequiredArgsConstructor 
public class RepoController {

    private final CurrentUser CurrentUser;
    private final RepoService repoService;
    
}
