package ru.steam.game;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "games")
public class Game {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "game_id")
    public Integer id;
    public String title;
    public String description;
    public BigDecimal price;
    public LocalDate dateOfRelease;
    public String developer;
    public String publisher;
    public String coverUrl;
    public boolean published;
    public int discountPercent;
    public String minimumRequirements;
    public String recommendedRequirements;

    @ManyToMany
    @JoinTable(name = "game_genres", joinColumns = @JoinColumn(name = "game_id"),
            inverseJoinColumns = @JoinColumn(name = "genre_id"))
    public List<Genre> genres = new ArrayList<>();
}
