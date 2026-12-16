package ru.steam.store;

import org.springframework.stereotype.Component;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;
import ru.steam.user.AccountService;
import java.security.Principal;
import java.util.*;

@Component
public class StoreSupport {
    public final JdbcTemplate db;
    private final AccountService accounts;
    public StoreSupport(JdbcTemplate db, AccountService accounts) { this.db=db; this.accounts=accounts; }
    public int user(Principal principal) {
        if(principal==null) throw new ResponseStatusException(HttpStatus.UNAUTHORIZED,"Войдите в аккаунт");
        return accounts.current(principal.getName()).id;
    }
    // Все изменения корзины, желаемого и покупки одного клиента выполняются последовательно.
    public int lockUser(Principal principal) {
        int id=user(principal);
        if(Boolean.TRUE.equals(db.queryForObject("SELECT blocked FROM users WHERE user_id=? FOR UPDATE",Boolean.class,id)))
            throw new ResponseStatusException(HttpStatus.FORBIDDEN,"Аккаунт заблокирован");
        return id;
    }
    public boolean exists(String sql,Object... args) {
        return Boolean.TRUE.equals(db.queryForObject("SELECT EXISTS("+sql+")",Boolean.class,args));
    }
    public boolean owned(int uid,int gid) {
        return exists("SELECT 1 FROM library_items WHERE user_id=? AND game_id=?",uid,gid);
    }
    public void published(int gid) {
        if(!exists("SELECT 1 FROM games WHERE game_id=? AND published=true",gid))
            throw new ResponseStatusException(HttpStatus.NOT_FOUND,"Игра недоступна в магазине");
    }
    public List<Map<String,Object>> library(int id) {
        return db.queryForList("""
            SELECT g.game_id AS id,g.title,g.cover_url AS "coverUrl",g.published,
              l.purchased_at AS "purchasedAt",l.play_time_minutes AS "playTimeMinutes",l.last_launch_at AS "lastLaunchAt"
            FROM library_items l JOIN games g ON g.game_id=l.game_id
            WHERE l.user_id=? ORDER BY l.purchased_at DESC,l.library_item_id DESC
            """,id);
    }
    public List<Map<String,Object>> wishlist(int id) {
        return db.queryForList("""
            SELECT g.game_id AS id,g.title,g.cover_url AS "coverUrl",g.published,
              round(g.price*(100-g.discount_percent)/100,2) AS price,g.price AS "originalPrice",g.discount_percent AS "discountPercent"
            FROM wishlist w JOIN games g ON g.game_id=w.game_id
            WHERE w.user_id=? ORDER BY w.added_at DESC,w.wishlist_id DESC
            """,id);
    }
    public List<Map<String,Object>> reviews(int id) {
        return db.queryForList("""
            SELECT r.game_id AS "gameId",g.title,r.text_content AS text,r.recommended,r.created_at AS "createdAt"
            FROM reviews r JOIN games g ON g.game_id=r.game_id WHERE r.user_id=?
            ORDER BY r.created_at DESC
            """,id);
    }
    public static ResponseStatusException bad(String text) { return new ResponseStatusException(HttpStatus.BAD_REQUEST,text); }
    public static ResponseStatusException conflict(String text) { return new ResponseStatusException(HttpStatus.CONFLICT,text); }
}
