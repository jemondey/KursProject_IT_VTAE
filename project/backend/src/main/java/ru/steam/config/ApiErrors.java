package ru.steam.config;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.multipart.MaxUploadSizeExceededException;
import org.springframework.dao.DataIntegrityViolationException;
import java.util.Map;

@RestControllerAdvice
public class ApiErrors {
    @ExceptionHandler(ResponseStatusException.class)
    public ResponseEntity<Map<String,String>> handle(ResponseStatusException ex) {
        return ResponseEntity.status(ex.getStatusCode()).body(Map.of("message",ex.getReason()==null ? "Ошибка запроса" : ex.getReason()));
    }
    @ExceptionHandler(HttpMessageNotReadableException.class)
    public ResponseEntity<Map<String,String>> invalidBody(HttpMessageNotReadableException ex) {
        return ResponseEntity.badRequest().body(Map.of("message","Некорректные данные запроса"));
    }
    @ExceptionHandler(MaxUploadSizeExceededException.class)
    public ResponseEntity<Map<String,String>> tooBig(MaxUploadSizeExceededException ex) {
        return ResponseEntity.status(413).body(Map.of("message","Размер файла превышает 5 МБ"));
    }
    @ExceptionHandler(DataIntegrityViolationException.class)
    public ResponseEntity<Map<String,String>> constraint(DataIntegrityViolationException ex) {
        return ResponseEntity.status(409).body(Map.of("message","Данные конфликтуют с существующими записями или ограничениями базы"));
    }
}
