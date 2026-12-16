package ru.steam.admin;

import org.springframework.web.bind.annotation.*;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import ru.steam.game.*;
import ru.steam.store.StoreSupport;
import ru.steam.media.MediaController;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.*;

@RestController
@RequestMapping("/api/moderator")
public class ModeratorController {
    private final GameRepository games;
    private final GenreRepository genres;
    private final JdbcTemplate db;
    public ModeratorController(GameRepository games,GenreRepository genres,JdbcTemplate db) { this.games=games; this.genres=genres; this.db=db; }
    public record GameForm(String title,String description,BigDecimal price,LocalDate dateOfRelease,String developer,
                           String publisher,String coverUrl,Integer discountPercent,String minimumRequirements,
                           String recommendedRequirements,List<String> genres,List<String> screenshots) {}
    private String required(String value,String label,int max) {
        if(value==null||value.isBlank()||value.length()>max) throw StoreSupport.bad("Заполните поле «"+label+"» (до "+max+" символов)");
        return value.trim();
    }
    private Game find(int id) { return games.findById(id).orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"Игра не найдена")); }
    private Map<String,Object> form(Game g) {
        var result=new LinkedHashMap<String,Object>();
        result.put("id",g.id); result.put("published",g.published);
        result.put("title",g.title); result.put("description",g.description); result.put("price",g.price);
        result.put("dateOfRelease",g.dateOfRelease); result.put("developer",g.developer); result.put("publisher",g.publisher);
        result.put("coverUrl",g.coverUrl); result.put("discountPercent",g.discountPercent);
        result.put("minimumRequirements",g.minimumRequirements); result.put("recommendedRequirements",g.recommendedRequirements);
        result.put("genres",g.genres.stream().map(ge->ge.name).toList());
        result.put("screenshots",db.queryForList("SELECT image_url FROM screenshots WHERE game_id=? ORDER BY screenshot_id",String.class,g.id));
        return result;
    }
    @GetMapping("/games") @Transactional(readOnly=true)
    public List<Map<String,Object>> list() { return games.findAll(org.springframework.data.domain.Sort.by("id")).stream().map(this::form).toList(); }
    @PostMapping("/games") @Transactional @ResponseStatus(HttpStatus.CREATED)
    public Map<String,Object> create(@RequestBody GameForm f) { return save(new Game(),f); }
    @PutMapping("/games/{id}") @Transactional
    public Map<String,Object> edit(@PathVariable int id,@RequestBody GameForm f) {
        // Блокировка согласована с покупкой, чтобы не менять игру во время оформления.
        db.queryForList("SELECT game_id FROM games WHERE game_id=? FOR UPDATE",id);
        return save(find(id),f);
    }
    private Map<String,Object> save(Game g,GameForm f) {
        g.title=required(f.title(),"Название",200); g.description=required(f.description(),"Описание",10000);
        g.developer=required(f.developer(),"Разработчик",100); g.publisher=required(f.publisher(),"Издатель",100);
        g.minimumRequirements=required(f.minimumRequirements(),"Минимальные требования",4000);
        g.recommendedRequirements=required(f.recommendedRequirements(),"Рекомендуемые требования",4000);
        g.coverUrl=MediaController.imageUrl(f.coverUrl(),true);
        if(f.price()==null || f.price().signum()<0 || f.price().compareTo(new BigDecimal("99999999.99"))>0 || f.price().stripTrailingZeros().scale()>2)
            throw StoreSupport.bad("Укажите цену от 0 до 99999999,99 (до двух знаков после запятой)");
        if(f.dateOfRelease()==null) throw StoreSupport.bad("Укажите дату выхода");
        if(f.discountPercent()==null||f.discountPercent()<0||f.discountPercent()>100) throw StoreSupport.bad("Скидка — от 0 до 100%");
        if(f.genres()==null||f.genres().isEmpty()) throw StoreSupport.bad("Выберите хотя бы один жанр");
        var selected=new ArrayList<Genre>();
        for(String name:new LinkedHashSet<>(f.genres())) {
            selected.add(genres.findByName(name).orElseThrow(()->StoreSupport.bad("Неизвестный жанр: "+name)));
        }
        if(f.screenshots()==null||f.screenshots().isEmpty()||f.screenshots().size()>12) throw StoreSupport.bad("Добавьте от 1 до 12 скриншотов");
        var shots=f.screenshots().stream().map(url->MediaController.imageUrl(url,true)).toList();
        g.price=f.price(); g.dateOfRelease=f.dateOfRelease(); g.discountPercent=f.discountPercent();
        g.genres.clear(); g.genres.addAll(selected);
        games.saveAndFlush(g);
        db.update("DELETE FROM screenshots WHERE game_id=?",g.id);
        for(String url:shots) db.update("INSERT INTO screenshots(game_id,image_url) VALUES(?,?)",g.id,url);
        return form(g);
    }
    public record Publication(Boolean published) {}
    @PutMapping("/games/{id}/publication") @Transactional @ResponseStatus(HttpStatus.NO_CONTENT)
    public void publish(@PathVariable int id,@RequestBody Publication form) {
        if(form.published()==null) throw StoreSupport.bad("Укажите статус публикации");
        db.queryForList("SELECT game_id FROM games WHERE game_id=? FOR UPDATE",id);
        Game g=find(id);
        if(form.published()) {
            required(g.title,"Название",200); required(g.description,"Описание",10000);
            required(g.developer,"Разработчик",100); required(g.publisher,"Издатель",100);
            required(g.minimumRequirements,"Минимальные требования",4000);
            required(g.recommendedRequirements,"Рекомендуемые требования",4000);
            MediaController.imageUrl(g.coverUrl,true);
            if(g.dateOfRelease==null || g.genres.isEmpty() || db.queryForObject("SELECT count(*) FROM screenshots WHERE game_id=?",Long.class,id)==0)
                throw StoreSupport.bad("Перед публикацией заполните дату выхода, жанры и скриншоты");
        }
        g.published=form.published(); games.saveAndFlush(g);
    }
}
