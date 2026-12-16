package ru.steam.cart;

import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.transaction.annotation.Transactional;
import ru.steam.user.AccountService;
import ru.steam.game.*;
import ru.steam.store.StoreSupport;
import java.math.BigDecimal;
import java.security.Principal;
import java.util.*;

@RestController
@RequestMapping("/api/cart")
public class CartController {
    private final JdbcTemplate db;
    private final AccountService accounts;
    private final GameRepository games;
    private final StoreSupport store;
    public CartController(JdbcTemplate db, AccountService accounts, GameRepository games, StoreSupport store) { this.db=db; this.accounts=accounts; this.games=games; this.store=store; }
    @GetMapping public Map<String,Object> cart(Principal principal) {
        int user = accounts.current(principal.getName()).id;
        var items = db.queryForList("SELECT g.game_id AS id, g.title, g.cover_url AS \"coverUrl\", g.published, c.price_at_add AS price FROM cart_items c JOIN games g ON g.game_id=c.game_id WHERE c.user_id=? ORDER BY c.cart_id", user);
        BigDecimal total = items.stream().map(i -> (BigDecimal)i.get("price")).reduce(BigDecimal.ZERO,BigDecimal::add);
        return Map.of("items",items,"total",total);
    }
    @PostMapping("/{id}") @ResponseStatus(HttpStatus.CREATED) @Transactional
    public void add(@PathVariable Integer id, Principal principal) {
        int user = store.lockUser(principal);
        Game game = games.findByIdAndPublishedTrue(id).orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"Игра не найдена"));
        if (Boolean.TRUE.equals(db.queryForObject("SELECT EXISTS(SELECT 1 FROM library_items WHERE user_id=? AND game_id=?)",Boolean.class,user,id)))
            throw new ResponseStatusException(HttpStatus.CONFLICT,"Игра уже в библиотеке");
        int count=db.update("INSERT INTO cart_items(user_id,game_id,price_at_add) VALUES(?,?,?) ON CONFLICT (user_id,game_id) DO NOTHING",user,id,GameService.actualPrice(game));
        if(count==0) throw new ResponseStatusException(HttpStatus.CONFLICT,"Игра уже в корзине");
    }
    @DeleteMapping("/{id}") @ResponseStatus(HttpStatus.NO_CONTENT) @Transactional
    public void remove(@PathVariable Integer id,Principal principal) { db.update("DELETE FROM cart_items WHERE user_id=? AND game_id=?",store.lockUser(principal),id); }
}
