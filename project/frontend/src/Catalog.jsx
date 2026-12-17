import { useEffect, useState } from 'react';
import { api } from './api';
import { money } from './format';
import { Picture } from './Shared';

export function Cover({ game, large = false }) {
  return <Picture src={game.coverUrl} alt={game.title} kind={large?'large-cover':'cover'}/>;
}
export function Price({game}) { return <div className="price">{game.discountPercent > 0 && <><span className="discount">−{game.discountPercent}%</span><s>{money(game.originalPrice)}</s></>}<strong>{money(game.price)}</strong></div>; }
export default function Catalog() {
  const [games, setGames] = useState([]);
  const [genres, setGenres] = useState([]);
  const [filters, setFilters] = useState({search:'',genre:'',min:'',max:'',discount:false,sort:'title'});
  const [applied, setApplied] = useState(filters);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  useEffect(() => { api('/genres').then(setGenres).catch(e=>setError(e.message)); }, []);
  useEffect(() => {
    let active = true;
    setLoading(true); setError('');
    const params = new URLSearchParams(Object.entries(applied).filter(([,v])=>v !== ''));
    api('/games?' + params).then(data => { if(active) setGames(data); }).catch(e => { if(active) setError(e.message); }).finally(()=>{if(active)setLoading(false);});
    return () => {active=false;};
  }, [applied]);
  const update = (key,value) => setFilters(old => ({...old,[key]:value}));
  return <>
    <section id="catalog" className="catalog"><div className="section-title"><div><h2>Каталог игр</h2></div><span className="muted">{loading ? 'Загрузка…' : `Найдено: ${games.length}`}</span></div>
    <form className="filters" onSubmit={e=>{e.preventDefault();setApplied({...filters});}}>
      <label className="search">Название<input placeholder="Поиск игр" value={filters.search} onChange={e=>update('search',e.target.value)}/></label>
      <label>Жанр<select value={filters.genre} onChange={e=>update('genre',e.target.value)}><option value="">Все жанры</option>{genres.map(g=><option key={g}>{g}</option>)}</select></label>
      <label>Цена от<input type="number" min="0" step="0.01" placeholder="0" value={filters.min} onChange={e=>update('min',e.target.value)}/></label>
      <label>Цена до<input type="number" min="0" step="0.01" placeholder="Любая" value={filters.max} onChange={e=>update('max',e.target.value)}/></label>
      <label>Сортировка<select value={filters.sort} onChange={e=>update('sort',e.target.value)}><option value="title">По названию</option><option value="priceAsc">Сначала дешевле</option><option value="priceDesc">Сначала дороже</option><option value="release">По дате выхода</option><option value="popular">По популярности</option></select></label>
      <label className="check"><input type="checkbox" checked={filters.discount} onChange={e=>update('discount',e.target.checked)}/> Со скидкой</label><button>Применить</button><button type="button" className="secondary" onClick={()=>{const initial={search:'',genre:'',min:'',max:'',discount:false,sort:'title'};setFilters(initial);setApplied(initial)}}>Сбросить</button>
    </form>
    {error ? <p className="notice error" role="alert">{error}</p> : loading ? <p>Загрузка каталога…</p> : games.length===0 ? <p className="panel">Ничего не найдено</p> : <div className="game-grid">{games.map(game=><a className="game-card" key={game.id} href={`#/games/${game.id}`}><Cover game={game}/><div className="card-info"><span className="muted">{game.genres.join(' · ') || 'Без жанра'}</span><h3>{game.title}</h3><p>{game.description}</p><Price game={game}/></div></a>)}</div>}
    </section>
  </>;
}
