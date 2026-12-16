package ru.steam.user;

import org.springframework.stereotype.Service;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;
import java.nio.charset.StandardCharsets;
import java.util.Locale;

@Service
public class AccountService {
    private final UserRepository users;
    private final PasswordEncoder encoder;
    public AccountService(UserRepository users, PasswordEncoder encoder) { this.users=users; this.encoder=encoder; }
    public record Register(String nickname, String email, String password) {}
    public record Profile(Integer id, String nickname, String email, String role, String avatarUrl) {}
    public Profile register(Register form) {
        String nick = form.nickname() == null ? "" : form.nickname().trim();
        String email = form.email() == null ? "" : form.email().trim().toLowerCase(Locale.ROOT);
        String password = form.password();
        if (nick.length()<2 || nick.length()>50 || email.length()>50 || !email.matches("[^\\s@]+@[^\\s@]+\\.[^\\s@]+") || password==null || password.length()<8 || password.getBytes(StandardCharsets.UTF_8).length>72)
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Ник: 2–50 символов; email: до 50; пароль: от 8 символов, не более 72 байт");
        if (users.findByEmailIgnoreCase(email).isPresent() || users.findByNicknameIgnoreCase(nick).isPresent())
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Email или ник уже используется");
        UserAccount user = new UserAccount();
        user.email=email; user.nickname=nick; user.password=encoder.encode(password);
        try { return profile(users.saveAndFlush(user)); }
        catch (DataIntegrityViolationException ex) { throw new ResponseStatusException(HttpStatus.CONFLICT, "Email или ник уже используется"); }
    }
    public UserAccount current(String email) {
        UserAccount user = users.findByEmailIgnoreCase(email).orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Войдите в аккаунт"));
        if (user.blocked) throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Аккаунт заблокирован");
        return user;
    }
    public Profile profile(UserAccount u) { return new Profile(u.id,u.nickname,u.email,u.role,u.avatarUrl); }
}
