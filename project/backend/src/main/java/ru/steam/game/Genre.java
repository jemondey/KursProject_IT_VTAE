package ru.steam.game;

import jakarta.persistence.*;

@Entity
@Table(name = "genres")
public class Genre {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "genre_id")
    public Integer id;
    public String name;
}
