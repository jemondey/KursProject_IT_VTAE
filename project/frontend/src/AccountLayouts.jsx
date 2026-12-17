import { useState } from 'react';
import { api } from './api';
import { money } from './format';
import { useData, Loading, Feedback, Picture, Upload, date, playTime } from './Shared';

function Reviews({reviews}) {
  return reviews.length?reviews.map(r=><article className="review" key={r.gameId}><strong>{r.title}</strong> · {r.recommended?'Рекомендует':'Не рекомендует'}<p className="pre">{r.text}</p><small>{date(r.createdAt)}</small></article>):<p className="muted">Отзывов нет.</p>;
}
function ProfileForm({user,onSaved}) {
  const [nickname,setNickname]=useState(user.nickname),[avatarUrl,setAvatarUrl]=useState(user.avatarUrl||'');
  const [busy,setBusy]=useState(false),[error,setError]=useState('');
  async function save(e){e.preventDefault();setBusy(true);setError('');try{onSaved(await api('/profile',{method:'PUT',body:{nickname,avatarUrl}}))}catch(e){setError(e.message)}finally{setBusy(false)}}
  return <form className="form-grid" onSubmit={save}><label>Ник<input required minLength={2} maxLength={50} value={nickname} onChange={e=>setNickname(e.target.value)}/></label><label>Аватар (ссылка)<input value={avatarUrl} maxLength={255} onChange={e=>setAvatarUrl(e.target.value)}/></label><Upload label="Или загрузите аватар (PNG/JPG)" disabled={busy} onUpload={setAvatarUrl}/><label>Email (не изменяется)<input readOnly value={user.email}/></label><Feedback error={error}/><button disabled={busy}>Сохранить</button></form>
}
export function Profile({onUser}) {
  const {data,error,refresh}=useData('/profile'),[editing,setEditing]=useState(false),[message,setMessage]=useState('');
  if(!data)return <Loading error={error}/>;
  return <><section className="panel"><h1>Мой профиль</h1><div className="profile-layout"><Picture src={data.user.avatarUrl} alt="Аватар" kind="avatar"/><div><h2>{data.user.nickname}</h2><p>{data.user.email}</p><p>Роль: {data.user.role}</p><button className="secondary" onClick={()=>setEditing(v=>!v)}>{editing?'Закрыть':'Редактировать профиль'}</button></div></div>
    {editing&&<ProfileForm user={data.user} onSaved={u=>{onUser(u);setEditing(false);setMessage('Профиль обновлён');refresh()}}/>}<Feedback message={message}/>
    <div className="two-col stats"><div><strong>{data.gameCount}</strong><span>Игр в библиотеке</span></div><div><strong>{playTime(data.playTimeMinutes)}</strong><span>Общее время в играх</span></div></div>
    <div className="actions"><a className="button secondary" href="#/library">Библиотека</a><a className="button secondary" href="#/wishlist">Желаемое</a><a className="button secondary" href="#/orders">История заказов</a></div>
  </section><section className="panel"><h2>Мои отзывы</h2><Reviews reviews={data.reviews}/></section><section className="panel"><h2>Список желаемого</h2>{data.wishlist.length?data.wishlist.map(g=><p key={g.id}>{g.published?<a href={'#/games/'+g.id}>{g.title}</a>:g.title} — {money(g.price)}</p>):<p className="muted">Список пуст.</p>}</section></>
}
export function PublicProfile({id}) {
  const {data,error}=useData('/profiles/'+id);
  if(!data)return <Loading error={error}/>;
  return <section className="panel"><div className="profile-layout"><Picture src={data.avatarUrl} alt="Аватар" kind="avatar"/><h1>{data.nickname}</h1></div><h2>Публичные отзывы</h2><Reviews reviews={data.reviews}/></section>;
}
export function Library() {
  const {data,error}=useData('/library');
  return <section className="panel"><h1>Библиотека</h1>{!data?<Loading error={error}/>:!data.length?<p>У вас пока нет игр. <a href="#/catalog">Перейти в каталог</a></p>:data.map(g=><div className="cart-row" key={g.id}><Picture src={g.coverUrl} alt={g.title} kind="cart-cover"/><div className="grow"><h3><a href={'#/games/'+g.id}>{g.title}</a></h3><p className="muted">Куплена: {date(g.purchasedAt)} · Время в игре: {playTime(g.playTimeMinutes)} · Последний запуск: {date(g.lastLaunchAt)}</p>{!g.published&&<span className="muted">Снята с продажи</span>}</div><a className="button secondary" href={'#/games/'+g.id}>Об игре / отзыв</a></div>)}</section>;
}
export function Wishlist() {
  const {data,error,refresh}=useData('/wishlist'),[actionError,setError]=useState(''),[message,setMessage]=useState(''),[busy,setBusy]=useState(false);
  async function action(g,remove){setBusy(true);setError('');setMessage('');try{await api((remove?'/wishlist/':'/cart/')+g.id,{method:remove?'DELETE':'POST'});setMessage(remove?'Игра удалена':'Игра добавлена в корзину');if(remove)refresh()}catch(e){setError(e.message)}finally{setBusy(false)}}
  return <section className="panel"><h1>Список желаемого</h1><Feedback error={actionError} message={message}/>{!data?<Loading error={error}/>:!data.length?<p>Список пуст. <a href="#/catalog">Перейти в каталог</a></p>:data.map(g=><div className="cart-row" key={g.id}><Picture src={g.coverUrl} alt={g.title} kind="cart-cover"/><div className="grow">{g.published?<a href={'#/games/'+g.id}>{g.title}</a>:<span>{g.title} (снята с продажи)</span>}</div><strong>{money(g.price)}</strong><button disabled={busy||!g.published} onClick={()=>action(g,false)}>В корзину</button><button className="secondary" disabled={busy} onClick={()=>action(g,true)}>Удалить</button></div>)}</section>
}
function OrderDetails({order}) { return <><div className="order-top"><strong>Заказ №{order.id}</strong><span className="status">{order.status}</span><span>{date(order.createdAt)}</span></div>{order.items.map((g,i)=><div className="order-item" key={i}><span>{g.title}</span><strong>{money(g.price)}</strong></div>)}<p className="cart-total">Итого: <strong>{money(order.total)}</strong></p></> }
export function Orders() {
  const {data,error}=useData('/orders');
  return <><h1>История заказов</h1>{!data?<Loading error={error}/>:!data.length?<p>Заказов пока нет.</p>:data.map(o=><section className="panel" key={o.id}><OrderDetails order={o}/><a className="button secondary" href={'#/orders/'+o.id}>Посмотреть подтверждение</a></section>)}</>;
}
export function Order({id}) {
  const {data,error}=useData('/orders/'+id);
  return <section className="panel"><h1>Подтверждение покупки</h1>{!data?<Loading error={error}/>:<><Feedback message="Заказ оформлен. Игры добавлены в библиотеку."/><OrderDetails order={data}/><div className="actions"><a className="button" href="#/library">В библиотеку</a><a className="button secondary" href="#/orders">История заказов</a></div></>}</section>;
}
