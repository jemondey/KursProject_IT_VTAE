package ru.steam.user;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.HttpStatus;
import java.security.Principal;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class AuthController {
    private final AccountService accounts;
    public AuthController(AccountService accounts) { this.accounts=accounts; }
    @GetMapping("/csrf") public Map<String,String> csrf(CsrfToken token) { return Map.of("token",token.getToken(),"headerName",token.getHeaderName()); }
    @PostMapping("/auth/register") @ResponseStatus(HttpStatus.CREATED)
    public AccountService.Profile register(@RequestBody AccountService.Register form) { return accounts.register(form); }
    @GetMapping("/auth/me") public AccountService.Profile me(Principal principal) { return accounts.profile(accounts.current(principal.getName())); }
}
