import { useState } from 'react';
import { api } from './api';
import { money } from './format';
import { useData, Loading, Feedback, Picture } from './Shared';
export default function Cart() {
  const {data:cart,error,refresh}=useData('/cart');
  const [actionError,setActionError]=useState(''),[busy,setBusy]=useState(false),[checkout,setCheckout]=useState(false),[success,setSuccess]=useState(true);
  async function remove(id) {setBusy(true);setActionError('');try{await api('/cart/'+id,{method:'DELETE'});refresh();}catch(e){setActionError(e.message)}finally{setBusy(false)}}
  async function pay(e) {e.preventDefault();setBusy(true);setActionError('');try{const order=await api('/orders',{method:'POST',body:{success}});window.location.hash='/orders/'+order.id;}catch(e){setActionError(e.message)}finally{setBusy(false)}}
  return <section className="panel"><h1>Корзина</h1><Feedback error={actionError}/>{!cart?<Loading error={error}/>:cart.items.length===0?<p>Корзина пуста. <a href="#/catalog">Перейти в каталог</a></p>:<>
    {cart.items.map(item=><div className="cart-row" key={item.id}><Picture src={item.coverUrl} alt={item.title} kind="cart-cover"/><div className="grow"><a href={item.published?'#/games/'+item.id:undefined}>{item.title}</a>{!item.published&&<p className="muted">Снята с продажи</p>}</div><strong>{money(item.price)}</strong><button className="secondary small" disabled={busy} onClick={()=>remove(item.id)}>Удалить</button></div>)}
    <div className="cart-total">Итого: <strong>{money(cart.total)}</strong></div>
    {!checkout?<button disabled={busy} onClick={()=>setCheckout(true)}>Оформить заказ</button>:<form className="checkout" onSubmit={pay}><h2>Демонстрационная оплата</h2><p>Реальные деньги не списываются.</p><label>Результат оплаты<select value={String(success)} onChange={e=>setSuccess(e.target.value==='true')}><option value="true">Успех</option><option value="false">Ошибка</option></select></label><div className="actions"><button disabled={busy}>Подтвердить оплату</button><button type="button" disabled={busy} className="secondary" onClick={()=>setCheckout(false)}>Отмена</button></div></form>}
  </>}</section>;
}
