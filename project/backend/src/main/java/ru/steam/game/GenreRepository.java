package ru.steam.game;
import org.springframework.data.jpa.repository.JpaRepository;
public interface GenreRepository extends JpaRepository<Genre, Integer> { java.util.Optional<Genre> findByName(String name); }
