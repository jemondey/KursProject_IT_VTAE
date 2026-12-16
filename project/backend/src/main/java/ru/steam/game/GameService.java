package ru.steam.game;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.http.HttpStatus;
import java.math.*;
import java.time.LocalDate;
import java.util.*;

@Service
public class GameService {
    private final GameRepository games;
    private final JdbcTemplate db;
    public GameService(GameRepository games, JdbcTemplate db) { this.games = games; this.db = db; }

    public record GameView(Integer id, String title, String description, BigDecimal price,
            BigDecimal originalPrice, int discountPercent, LocalDate dateOfRelease,
            String developer, String publisher, String coverUrl, List<String> genres,
            String minimumRequirements, String recommendedRequirements) {}

    public static BigDecimal actualPrice(Game game) {
        return game.price.multiply(BigDecimal.valueOf(100 - game.discountPercent))
                .divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);
    }
    private GameView view(Game g) {
        return new GameView(g.id, g.title, g.description, actualPrice(g), g.price,
                g.discountPercent, g.dateOfRelease, g.developer, g.publisher, g.coverUrl,
                g.genres.stream().map(genre -> genre.name).sorted().toList(),
                g.minimumRequirements, g.recommendedRequirements);
    }

    @Transactional(readOnly = true)
    public List<GameView> catalog(String search, String genre, BigDecimal min, BigDecimal max, boolean discount, String sort) {
        String query = search.toLowerCase(Locale.ROOT).trim();
        Comparator<GameView> comparator = switch (sort) {
            case "priceAsc" -> Comparator.comparing(GameView::price);
            case "priceDesc" -> Comparator.comparing(GameView::price).reversed();
            case "release" -> Comparator.comparing(GameView::dateOfRelease, Comparator.nullsLast(Comparator.reverseOrder()));
            case "popular" -> {
                Map<Integer, Long> counts = new HashMap<>();
                db.query("SELECT game_id, count(*) AS n FROM library_items GROUP BY game_id", rs -> {
                    counts.put(rs.getInt("game_id"), rs.getLong("n"));
                });
                yield Comparator.comparingLong((GameView g) -> counts.getOrDefault(g.id(), 0L)).reversed();
            }
            default -> Comparator.comparing(GameView::title, String.CASE_INSENSITIVE_ORDER);
        };
        return games.findByPublishedTrue().stream().map(this::view)
                .filter(g -> g.title().toLowerCase(Locale.ROOT).contains(query))
                .filter(g -> genre.isBlank() || g.genres().contains(genre))
                .filter(g -> min == null || g.price().compareTo(min) >= 0)
                .filter(g -> max == null || g.price().compareTo(max) <= 0)
                .filter(g -> !discount || g.discountPercent() > 0)
                .sorted(comparator.thenComparing(GameView::id)).toList();
    }

    @Transactional(readOnly = true)
    public Map<String, Object> detail(Integer id, String email) {
        Game game = games.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Игра не найдена"));
        boolean owned = email != null && Boolean.TRUE.equals(db.queryForObject("SELECT EXISTS(SELECT 1 FROM library_items l JOIN users u ON u.user_id=l.user_id WHERE l.game_id=? AND u.email=?)",Boolean.class,id,email));
        if(!game.published && !owned) throw new ResponseStatusException(HttpStatus.NOT_FOUND,"Игра не найдена");
        var result = new LinkedHashMap<String, Object>();
        result.put("game", view(game));
        result.put("published",game.published);
        result.put("owned",owned);
        result.put("wished",email != null && Boolean.TRUE.equals(db.queryForObject("SELECT EXISTS(SELECT 1 FROM wishlist w JOIN users u ON u.user_id=w.user_id WHERE w.game_id=? AND u.email=?)",Boolean.class,id,email)));
        result.put("screenshots", db.queryForList("SELECT image_url FROM screenshots WHERE game_id=? ORDER BY screenshot_id", String.class, id));
        var reviews = db.queryForList("SELECT u.nickname, u.user_id AS \"userId\", r.text_content AS text, r.recommended, r.created_at FROM reviews r JOIN users u ON u.user_id=r.user_id WHERE r.game_id=? ORDER BY r.created_at DESC", id);
        result.put("reviews", reviews);
        long recommended = reviews.stream().filter(r -> Boolean.TRUE.equals(r.get("recommended"))).count();
        result.put("rating", reviews.isEmpty() ? null : Math.round(100.0 * recommended / reviews.size()));
        return result;
    }
}
