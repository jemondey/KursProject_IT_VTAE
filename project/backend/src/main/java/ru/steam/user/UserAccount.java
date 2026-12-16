package ru.steam.user;
import jakarta.persistence.*;

@Entity
@Table(name="users")
public class UserAccount {
    @Id @GeneratedValue(strategy=GenerationType.IDENTITY)
    @Column(name="user_id") public Integer id;
    public String email;
    public String nickname;
    public String password;
    public String role = "Клиент";
    public boolean blocked = false;
    public String avatarUrl;
}
