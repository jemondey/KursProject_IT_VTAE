package ru.steam.store;

import org.springframework.web.bind.annotation.*;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.jdbc.core.JdbcTemplate;
import java.security.Principal;
import java.math.BigDecimal;
import java.util.*;

@RestController
@RequestMapping("/api")
public class StoreController {
    private final StoreSupport store;
    private final JdbcTemplate db;
    public StoreController(StoreSupport store) { this.store=store; this.db=store.db; }

    @GetMapping("/library") public List<Map<String,Object>> library(Principal p) { return store.library(store.user(p)); }
    @GetMapping("/wishlist") public List<Map<String,Object>> wishlist(Principal p) { return store.wishlist(store.user(p)); }
    @PostMapping("/wishlist/{id}") @ResponseStatus(HttpStatus.CREATED) @Transactional
    public void wish(@PathVariable int id,Principal p) {
        int uid=store.lockUser(p); store.published(id);
        if(store.owned(uid,id)) throw StoreSupport.conflict("Игра уже в библиотеке");
        if(db.update("INSERT INTO wishlist(user_id,game_id) VALUES(?,?) ON CONFLICT DO NOTHING",uid,id)==0)
            throw StoreSupport.conflict("Игра уже в списке желаемого");
    }
    @DeleteMapping("/wishlist/{id}") @ResponseStatus(HttpStatus.NO_CONTENT) @Transactional
    public void unwish(@PathVariable int id,Principal p) {
        db.update("DELETE FROM wishlist WHERE user_id=? AND game_id=?",store.lockUser(p),id);
    }

    public record ReviewForm(String text,Boolean recommended) {}
    @PutMapping("/reviews/{id}") @ResponseStatus(HttpStatus.NO_CONTENT) @Transactional
    public void review(@PathVariable int id,@RequestBody ReviewForm form,Principal p) {
        int uid=store.lockUser(p);
        if(!store.owned(uid,id)) throw new ResponseStatusException(HttpStatus.FORBIDDEN,"Оставить отзыв можно только на купленную игру");
        if(form.text()==null || form.text().trim().isEmpty() || form.text().length()>4000 || form.recommended()==null)
            throw StoreSupport.bad("Введите отзыв (до 4000 символов) и выберите рекомендацию");
        db.update("""
            INSERT INTO reviews(user_id,game_id,text_content,recommended) VALUES(?,?,?,?)
            ON CONFLICT(user_id,game_id) DO UPDATE SET text_content=excluded.text_content,recommended=excluded.recommended,created_at=now()
            """,uid,id,form.text().trim(),form.recommended());
    }
    @DeleteMapping("/reviews/{id}") @ResponseStatus(HttpStatus.NO_CONTENT) @Transactional
    public void deleteReview(@PathVariable int id,Principal p) {
        db.update("DELETE FROM reviews WHERE user_id=? AND game_id=?",store.lockUser(p),id);
    }
    public record Payment(Boolean success) {}
    @PostMapping("/orders") @ResponseStatus(HttpStatus.CREATED) @Transactional
    public Map<String,Object> buy(@RequestBody Payment form,Principal p) {
        int uid=store.lockUser(p);
        if(form.success()==null) throw StoreSupport.bad("Выберите результат демонстрационной оплаты");
        var items=db.queryForList("""
            SELECT c.game_id,g.title,g.published,c.price_at_add AS price
            FROM cart_items c JOIN games g ON g.game_id=c.game_id WHERE c.user_id=? ORDER BY c.cart_id FOR SHARE OF g
            """,uid);
        if(items.isEmpty()) throw StoreSupport.bad("Корзина пуста");
        for(var item:items) {
            int gid=(Integer)item.get("game_id");
            if(!Boolean.TRUE.equals(item.get("published"))) throw StoreSupport.conflict("Игра снята с продажи. Удалите её из корзины.");
            if(store.owned(uid,gid)) throw StoreSupport.conflict("Игра уже куплена. Удалите её из корзины.");
        }
        if(!form.success()) throw StoreSupport.bad("Демонстрационная оплата не прошла. Корзина сохранена.");
        BigDecimal total=items.stream().map(i->(BigDecimal)i.get("price")).reduce(BigDecimal.ZERO,BigDecimal::add);
        Integer order=db.queryForObject("INSERT INTO orders(user_id,total_amount,status) VALUES(?,?,'Оплачен') RETURNING order_id",Integer.class,uid,total);
        for(var item:items) {
            int gid=(Integer)item.get("game_id");
            db.update("INSERT INTO order_items(order_id,game_id,price,title_at_purchase) VALUES(?,?,?,?)",order,gid,item.get("price"),item.get("title"));
            db.update("INSERT INTO library_items(user_id,game_id) VALUES(?,?)",uid,gid);
            db.update("DELETE FROM wishlist WHERE user_id=? AND game_id=?",uid,gid);
        }
        db.update("DELETE FROM cart_items WHERE user_id=?",uid);
        return order(uid,order);
    }
    private Map<String,Object> order(int uid,int id) {
        var rows=db.queryForList("""
            SELECT order_id AS id,total_amount AS total,status,created_at AS "createdAt"
            FROM orders WHERE order_id=? AND user_id=?
            """,id,uid);
        if(rows.isEmpty()) throw new ResponseStatusException(HttpStatus.NOT_FOUND,"Заказ не найден");
        var result=new LinkedHashMap<>(rows.get(0));
        result.put("items",db.queryForList("""
            SELECT oi.game_id AS id,coalesce(oi.title_at_purchase,g.title) AS title,oi.price
            FROM order_items oi JOIN games g ON g.game_id=oi.game_id WHERE oi.order_id=? ORDER BY oi.order_item_id
            """,id));
        return result;
    }
    @GetMapping("/orders/{id}") public Map<String,Object> getOrder(@PathVariable int id,Principal p) { return order(store.user(p),id); }
    @GetMapping("/orders") public List<Map<String,Object>> orders(Principal p) {
        int uid=store.user(p);
        return db.queryForList("SELECT order_id FROM orders WHERE user_id=? ORDER BY created_at DESC,order_id DESC",Integer.class,uid)
                 .stream().map(id->order(uid,id)).toList();
    }
}
