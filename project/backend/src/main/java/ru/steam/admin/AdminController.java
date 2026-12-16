package ru.steam.admin;

import org.springframework.web.bind.annotation.*;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.dao.DataIntegrityViolationException;
import ru.steam.store.StoreSupport;
import java.security.Principal;
import java.util.*;

@RestController
@RequestMapping("/api/admin")
public class AdminController {
    private final StoreSupport store;
    private final JdbcTemplate db;
    public AdminController(StoreSupport store) { this.store=store; this.db=store.db; }
    @GetMapping("/users") public List<Map<String,Object>> users() {
        return db.queryForList("SELECT user_id AS id,nickname,email,role,blocked,created_at AS \"createdAt\" FROM users ORDER BY user_id");
    }
    public record Change(Boolean blocked,String role) {}
    @PutMapping("/users/{id}") @Transactional @ResponseStatus(HttpStatus.NO_CONTENT)
    public void change(@PathVariable int id,@RequestBody Change form,Principal principal) {
        if(store.user(principal)==id) throw StoreSupport.bad("Нельзя менять собственную роль или блокировать себя");
        if(form.blocked()==null || form.role()==null || !Set.of("Клиент","Модератор","Администратор").contains(form.role()))
            throw StoreSupport.bad("Укажите допустимую роль и статус");
        if(db.update("UPDATE users SET role=?,blocked=? WHERE user_id=?",form.role(),form.blocked(),id)==0)
            throw new ResponseStatusException(HttpStatus.NOT_FOUND,"Пользователь не найден");
    }
    @GetMapping("/genres") public List<Map<String,Object>> genres() { return db.queryForList("SELECT genre_id AS id,name FROM genres ORDER BY name"); }
    public record GenreForm(String name) {}
    private String genre(GenreForm f) {
        if(f.name()==null||f.name().isBlank()||f.name().length()>30) throw StoreSupport.bad("Введите название жанра (до 30 символов)");
        return f.name().trim();
    }
    @PostMapping("/genres") @ResponseStatus(HttpStatus.CREATED)
    public void createGenre(@RequestBody GenreForm f) {
        try { db.update("INSERT INTO genres(name) VALUES(?)",genre(f)); }
        catch(DataIntegrityViolationException e) { throw StoreSupport.conflict("Жанр уже существует"); }
    }
    @PutMapping("/genres/{id}") @ResponseStatus(HttpStatus.NO_CONTENT)
    public void rename(@PathVariable int id,@RequestBody GenreForm f) {
        try { if(db.update("UPDATE genres SET name=? WHERE genre_id=?",genre(f),id)==0) throw new ResponseStatusException(HttpStatus.NOT_FOUND,"Жанр не найден"); }
        catch(DataIntegrityViolationException e) { throw StoreSupport.conflict("Жанр уже существует"); }
    }
    @DeleteMapping("/genres/{id}") @ResponseStatus(HttpStatus.NO_CONTENT) @Transactional
    public void deleteGenre(@PathVariable int id) {
        db.queryForList("SELECT genre_id FROM genres WHERE genre_id=? FOR UPDATE",id);
        if(store.exists("SELECT 1 FROM game_genres WHERE genre_id=?",id)) throw StoreSupport.conflict("Жанр используется в играх. Сначала измените их жанры.");
        if(db.update("DELETE FROM genres WHERE genre_id=?",id)==0) throw new ResponseStatusException(HttpStatus.NOT_FOUND,"Жанр не найден");
    }
}
