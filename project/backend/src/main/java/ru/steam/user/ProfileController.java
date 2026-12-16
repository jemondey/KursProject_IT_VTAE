package ru.steam.user;
import org.springframework.web.bind.annotation.*;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.dao.DataIntegrityViolationException;
import ru.steam.store.StoreSupport;
import ru.steam.media.MediaController;
import java.security.Principal;
import java.util.*;

@RestController
@RequestMapping("/api")
public class ProfileController {
    private final StoreSupport store;
    private final JdbcTemplate db;
    private final AccountService accounts;
    public ProfileController(StoreSupport store,AccountService accounts) { this.store=store; this.db=store.db; this.accounts=accounts; }
    @GetMapping("/profile") public Map<String,Object> profile(Principal p) {
        int uid=store.user(p);
        var result=new LinkedHashMap<String,Object>();
        result.put("user",accounts.profile(accounts.current(p.getName())));
        result.put("gameCount",db.queryForObject("SELECT count(*) FROM library_items WHERE user_id=?",Long.class,uid));
        result.put("playTimeMinutes",db.queryForObject("SELECT coalesce(sum(play_time_minutes),0) FROM library_items WHERE user_id=?",Long.class,uid));
        result.put("reviews",store.reviews(uid)); result.put("wishlist",store.wishlist(uid));
        return result;
    }
    public record Edit(String nickname,String avatarUrl) {}
    @PutMapping("/profile") @Transactional
    public AccountService.Profile edit(@RequestBody Edit form,Principal p) {
        int uid=store.lockUser(p);
        String nick=form.nickname()==null?"":form.nickname().trim();
        if(nick.length()<2 || nick.length()>50) throw StoreSupport.bad("Ник должен содержать от 2 до 50 символов");
        String avatar=MediaController.imageUrl(form.avatarUrl(),false);
        if(store.exists("SELECT 1 FROM users WHERE lower(nickname)=lower(?) AND user_id<>?",nick,uid))
            throw StoreSupport.conflict("Этот ник уже используется");
        try { db.update("UPDATE users SET nickname=?,avatar_url=? WHERE user_id=?",nick,avatar,uid); }
        catch(DataIntegrityViolationException e) { throw StoreSupport.conflict("Этот ник уже используется"); }
        var current=accounts.current(p.getName());
        return new AccountService.Profile(uid,nick,current.email,current.role,avatar);
    }
    @GetMapping("/profiles/{id}") public Map<String,Object> publicProfile(@PathVariable int id) {
        var rows=db.queryForList("SELECT user_id AS id,nickname,avatar_url AS \"avatarUrl\" FROM users WHERE user_id=?",id);
        if(rows.isEmpty()) throw new ResponseStatusException(HttpStatus.NOT_FOUND,"Пользователь не найден");
        var result=new LinkedHashMap<String,Object>(rows.get(0)); result.put("reviews",store.reviews(id)); return result;
    }
}
