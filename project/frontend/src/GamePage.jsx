import { useEffect, useState } from 'react';
import { api } from './api';
import { Cover, Price } from './Catalog';
export default function GamePage({ id, user }) {
  const [data,setData] = useState(null);
  const [error,setError] = useState('');
  const [message,setMessage] = useState('');
  const [busy,setBusy] = useState(false);
  useEffect(()=>{let active=true;api('/games/'+id).then(d=>{if(active)setData(d);}).catch(e=>{if(active)setError(e.message);});return()=>{active=false;};},[id]);
  async function add() { setBusy(true);setError('');setMessage('');try { await api('/cart/'+id,{method:'POST'});setMessage('Игра добавлена в корзину'); } catch(e){setError(e.message);} finally{setBusy(false);} }
  if(!data) return <p role="status">{error || 'Загрузка игры…'}</p>;
  const {game,reviews,rating,screenshots}=data;
  return <><a className="back" href="#/catalog">← К каталогу</a><div className="detail-grid"><Cover game={game} large/><section className="panel"><span className="eyebrow">{game.genres.join(' / ')}</span><h1>{game.title}</h1><p>{game.description}</p><dl><dt>Разработчик</dt><dd>{game.developer||'—'}</dd><dt>Издатель</dt><dd>{game.publisher||'—'}</dd><dt>Дата выхода</dt><dd>{game.dateOfRelease||'—'}</dd><dt>Рейтинг</dt><dd>{rating===null?'Нет отзывов':rating+'% рекомендуют'}</dd></dl><Price game={game}/><div className="actions">{user?<button onClick={add} disabled={busy}>В корзину</button>:<a className="button" href="#/login">Войдите для покупки</a>}<a className="button secondary" href="#/cart">Корзина</a><button type="button" disabled title="Следующий этап">В список желаемого</button></div>{message&&<p className="notice" role="status">{message}</p>}{error&&<p className="notice error" role="alert">{error}</p>}</section></div>
  <section className="panel"><h2>Скриншоты</h2><div className="screenshots">{Array.from({length: screenshots.length || 3}, (_,i)=><div className="placeholder screenshot" key={i}>Скриншот {i+1}</div>)}</div>{!screenshots.length && <p className="muted">Места для будущих скриншотов.</p>}</section>
  <section className="panel"><h2>Системные требования</h2><div className="two-col"><div><h3>Минимальные</h3><p>{game.minimumRequirements||'Не заполнены'}</p></div><div><h3>Рекомендуемые</h3><p>{game.recommendedRequirements||'Не заполнены'}</p></div></div></section>
  <section className="panel"><h2>Отзывы</h2>{reviews.length?reviews.map((r,i)=><article key={i} className="review"><strong>{r.nickname} — {r.recommended?'Рекомендует':'Не рекомендует'}</strong><p>{r.text}</p></article>):<p className="muted">Отзывов пока нет.</p>}</section></>;
}
