import { useState } from 'react';
import { api } from './api';
import { Cover, Price } from './Catalog';
import { useData, Loading, Feedback, Picture, date } from './Shared';

export default function GamePage({ id, user }) {
  const {data,error,refresh}=useData('/games/'+id);
  const [message,setMessage]=useState(''),[actionError,setActionError]=useState(''),[busy,setBusy]=useState(false);
  async function action(path,method,message,body) {
    setBusy(true);setMessage('');setActionError('');
    try { await api(path,{method,body});setMessage(message);refresh(); }
    catch(e){setActionError(e.message)}finally{setBusy(false)}
  }
  if(!data)return <Loading error={error}/>;
  const {game,reviews,rating,screenshots,owned,published,wished}=data;
  const client=user&&user.role!=='Модератор';
  const myReview=reviews.find(r=>r.userId===user?.id);
  return <>
    <a className="back" href="#/catalog">← К каталогу</a>
    <div className="detail-grid"><Cover game={game} large/><section className="panel">
      <span className="muted">{game.genres.join(' · ')}</span><h1>{game.title}</h1><p>{game.description}</p>
      <dl><dt>Разработчик</dt><dd>{game.developer||'—'}</dd><dt>Издатель</dt><dd>{game.publisher||'—'}</dd><dt>Дата выхода</dt><dd>{game.dateOfRelease||'—'}</dd><dt>Рейтинг</dt><dd>{rating===null?'Нет отзывов':rating+'% рекомендуют'} ({reviews.length})</dd></dl>
      {published?<Price game={game}/>:<p className="muted">Игра снята с продажи.</p>}
      <div className="actions">{owned?<a className="button secondary" href="#/library">Уже в библиотеке</a>:published&&client?<><button disabled={busy} onClick={()=>action('/cart/'+id,'POST','Игра добавлена в корзину')}>Купить</button><button className="secondary" disabled={busy} onClick={()=>action('/wishlist/'+id,wished?'DELETE':'POST',wished?'Удалено из желаемого':'Добавлено в желаемое')}>{wished?'Удалить из желаемого':'В список желаемого'}</button><a href="#/cart">Корзина</a></>:published&&!user?<a className="button" href="#/login">Войти для покупки</a>:null}</div>
      <Feedback error={actionError} message={message}/>
    </section></div>
    <section className="panel"><h2>Скриншоты</h2>{screenshots.length?<div className="screenshots">{screenshots.map((url,i)=><Picture key={i} src={url} alt={'Скриншот '+(i+1)} kind="screenshot"/>)}</div>:<p className="muted">Нет скриншотов.</p>}</section>
    <section className="panel"><h2>Системные требования</h2><div className="two-col"><div><h3>Минимальные</h3><p className="pre">{game.minimumRequirements||'Не заполнены'}</p></div><div><h3>Рекомендуемые</h3><p className="pre">{game.recommendedRequirements||'Не заполнены'}</p></div></div></section>
    <section className="panel"><h2>Отзывы</h2>
      {client&&owned?<ReviewForm key={myReview?.text||'new'} initial={myReview} busy={busy} onSave={body=>action('/reviews/'+id,'PUT','Отзыв сохранён',body)} onDelete={()=>action('/reviews/'+id,'DELETE','Отзыв удалён')}/>:<p className="muted">Оставить отзыв можно после покупки игры.</p>}
      {reviews.length?reviews.map(r=><article key={r.userId} className="review"><a href={'#/users/'+r.userId}><strong>{r.nickname}</strong></a> · {r.recommended?'Рекомендует':'Не рекомендует'} <span className="muted">{date(r.created_at)}</span><p className="pre">{r.text}</p></article>):<p className="muted">Отзывов пока нет.</p>}
    </section></>;
}
function ReviewForm({initial,busy,onSave,onDelete}) {
  const [text,setText]=useState(initial?.text||''),[recommended,setRecommended]=useState(initial?.recommended??true);
  return <form className="review-form" onSubmit={e=>{e.preventDefault();onSave({text,recommended})}}><h3>{initial?'Редактировать отзыв':'Написать отзыв'}</h3><label>Рекомендация<select value={String(recommended)} onChange={e=>setRecommended(e.target.value==='true')}><option value="true">Рекомендую</option><option value="false">Не рекомендую</option></select></label><label>Текст отзыва<textarea required maxLength={4000} value={text} onChange={e=>setText(e.target.value)} rows="4"/></label><div className="actions"><button disabled={busy}>Сохранить отзыв</button>{initial&&<button type="button" className="secondary" disabled={busy} onClick={onDelete}>Удалить отзыв</button>}</div></form>;
}
