package ru.steam.game;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface GameRepository extends JpaRepository<Game, Integer> {
    List<Game> findByPublishedTrue();
    Optional<Game> findByIdAndPublishedTrue(Integer id);
}
