import { useEffect, useState } from 'react';
import { api } from './api';
import { money } from './format';
export default function Cart() {
  const [cart,setCart]=useState(null);
  const [error,setError]=useState('');
  const [busy,setBusy]=useState(false);
  useEffect(()=>{api('/cart').then(setCart).catch(e=>setError(e.message));},[]);
  async function remove(id) {setBusy(true);setError('');try{await api('/cart/'+id,{method:'DELETE'});setCart(await api('/cart'));}catch(e){setError(e.message);}finally{setBusy(false);}}
  return <section className="panel"><span className="eyebrow">Магазин</span><h1>Корзина</h1>{error&&<p className="notice error" role="alert">{error}</p>}{!cart ? (!error&&<p>Загрузка…</p>) : cart.items.length===0 ? <p>Корзина пуста. <a href="#/catalog">Перейти в каталог</a></p> : <>{cart.items.map(item=><div className="cart-row" key={item.id}><div className="placeholder cart-cover">Обложка</div><a href={`#/games/${item.id}`}>{item.title}</a><strong>{money(item.price)}</strong><button className="secondary small" disabled={busy} onClick={()=>remove(item.id)}>Удалить</button></div>)}<div className="cart-total">Итого: <strong>{money(cart.total)}</strong></div><p className="muted">Оформление заказа и демонстрационная оплата будут добавлены на следующем этапе.</p><button disabled>Оформить заказ</button></>}</section>;
}
