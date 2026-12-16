package ru.steam.media;

import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.http.*;
import org.springframework.web.server.ResponseStatusException;
import javax.imageio.ImageIO;
import javax.imageio.ImageReader;
import java.awt.image.BufferedImage;
import java.io.*;
import java.util.*;
import ru.steam.store.StoreSupport;

@RestController
@RequestMapping("/api/media")
public class MediaController {
    private final JdbcTemplate db;
    public MediaController(JdbcTemplate db) { this.db=db; }
    // Разрешаем только ссылки на изображения, а не произвольные схемы URL.
    public static String imageUrl(String url,boolean required) {
        String value=url==null?"":url.trim();
        if(value.isEmpty()&&!required) return null;
        if(value.length()>255 || !(value.matches("/api/media/[0-9a-fA-F-]{36}") || value.matches("/covers/[a-zA-Z0-9_.-]+\\.png") || value.matches("https?://[^\\s]+")))
            throw StoreSupport.bad("Укажите ссылку http(s) на изображение или загрузите PNG/JPG");
        return value;
    }
    @PostMapping public Map<String,String> upload(@RequestParam("file") MultipartFile file) throws IOException {
        if(file.isEmpty() || file.getSize()>5*1024*1024) throw StoreSupport.bad("Размер изображения — до 5 МБ");
        // Считываем размеры перед декодированием и сохраняем как безопасное PNG.
        try(var stream=ImageIO.createImageInputStream(file.getInputStream())) {
            if(stream==null) throw StoreSupport.bad("Не удалось открыть изображение");
            Iterator<ImageReader> readers=ImageIO.getImageReaders(stream);
            if(!readers.hasNext()) throw StoreSupport.bad("Допустимы PNG и JPG");
            ImageReader reader=readers.next();
            try {
                String format=reader.getFormatName();
                if(!format.equalsIgnoreCase("png")&&!format.equalsIgnoreCase("jpeg")) throw StoreSupport.bad("Допустимы PNG и JPG");
                reader.setInput(stream);
                if(reader.getWidth(0)>3000 || reader.getHeight(0)>3000) throw StoreSupport.bad("Размеры изображения — до 3000 × 3000");
                BufferedImage img=reader.read(0);
                var out=new ByteArrayOutputStream(); ImageIO.write(img,"png",out);
                if(out.size()>15*1024*1024) throw StoreSupport.bad("Слишком большое изображение");
                String id=UUID.randomUUID().toString();
                db.update("INSERT INTO media_files(id,content) VALUES(?,?)",id,out.toByteArray());
                return Map.of("url","/api/media/"+id);
            } finally { reader.dispose(); }
        } catch(IOException e) { throw StoreSupport.bad("Не удалось прочитать изображение"); }
    }
    @GetMapping("/{id}") public ResponseEntity<byte[]> get(@PathVariable String id) {
        var files=db.query("SELECT content FROM media_files WHERE id=?", (rs,n)->rs.getBytes(1),id);
        if(files.isEmpty()) throw new ResponseStatusException(HttpStatus.NOT_FOUND,"Изображение не найдено");
        return ResponseEntity.ok().contentType(MediaType.IMAGE_PNG).header("X-Content-Type-Options","nosniff").body(files.get(0));
    }
}
