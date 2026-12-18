import { useEffect, useState } from 'react';
import { api } from './api';
import { Cover, Price } from './Catalog';

// Выбираем до пяти разных игр из опубликованного каталога.
export function chooseGames(games, random = Math.random) {
  const copy = [...games];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, 5);
}

export default function RandomGames() {
  const [games, setGames] = useState([]);
  const [index, setIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    let active = true;
    api('/games').then(data => {
      if (active) { setGames(chooseGames(data)); setIndex(0); }
    }).catch(e => { if (active) setError(e.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);
  useEffect(() => {
    if (paused || games.length < 2) return;
    const timer = setInterval(() => setIndex(i => (i + 1) % games.length), 5000);
    return () => clearInterval(timer);
  }, [paused, games.length]);
  const game = games[index];
  const move = offset => setIndex(i => (i + offset + games.length) % games.length);
  return <section className="panel carousel" aria-label="Поиграйте сегодня!">
    <div className="section-title"><h1>Вам может понравиться</h1>{game && <span className="muted">{index + 1} / {games.length}</span>}</div>
    {loading ? <p>Загрузка игр…</p> : error ? <p role="alert">{error}</p> : !game ? <p>В магазине пока нет игр.</p> : <>
      <div className="carousel-row">
        <button type="button" aria-label="Предыдущая игра" disabled={games.length < 2} onClick={() => move(-1)}>‹</button>
        <a className="slide" href={`#/games/${game.id}`}>
          <Cover game={game} large />
          <div className="slide-info"><h2>{game.title}</h2><p>{game.genres.join(', ') || 'Жанр'}</p><p>{game.description || 'Описание игры'}</p><Price game={game}/><span className="button">Подробнее</span></div>
        </a>
        <button type="button" aria-label="Следующая игра" disabled={games.length < 2} onClick={() => move(1)}>›</button>
      </div>
      <div className="carousel-controls">{games.map((g,i) => <button key={g.id} type="button" className={index === i ? 'selected' : ''} aria-label={`Игра ${i+1}: ${g.title}`} aria-current={index === i ? 'true' : undefined} onClick={() => setIndex(i)}>{i+1}</button>)}</div>
    </>}
  </section>;
}
