package ru.steam.game;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import java.math.BigDecimal;
import java.util.*;

@RestController
@RequestMapping("/api")
public class GameController {
    private final GameService service;
    private final GenreRepository genres;
    public GameController(GameService service, GenreRepository genres) { this.service = service; this.genres = genres; }
    @GetMapping("/health") public Map<String, String> health() { return Map.of("status", "ok"); }
    @GetMapping("/genres") public List<String> genres() { return genres.findAll().stream().map(g -> g.name).sorted().toList(); }
    @GetMapping("/games")
    public List<GameService.GameView> games(@RequestParam(defaultValue="") String search,
            @RequestParam(defaultValue="") String genre,
            @RequestParam(required=false) BigDecimal min, @RequestParam(required=false) BigDecimal max,
            @RequestParam(defaultValue="false") boolean discount, @RequestParam(defaultValue="title") String sort) {
        if ((min != null && min.signum() < 0) || (max != null && max.signum() < 0) || (min != null && max != null && min.compareTo(max) > 0))
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Неверный диапазон цены");
        return service.catalog(search, genre, min, max, discount, sort);
    }
    @GetMapping("/games/{id}") public Map<String, Object> detail(@PathVariable Integer id,java.security.Principal p) { return service.detail(id,p==null?null:p.getName()); }
}
