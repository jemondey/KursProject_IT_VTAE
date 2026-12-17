import { useEffect, useState } from 'react';
import { api } from './api';
import Catalog from './Catalog';
import GamePage from './GamePage';
import Auth from './Auth';
import Cart from './Cart';
import RandomGames from './RandomGames';
import { Profile, PublicProfile, Library, Wishlist, Orders, Order } from './AccountLayouts';
import { AdminPanel } from './Admin';

const currentPage=()=>window.location.hash.slice(1)||'/';
export default function App() {
  const [page,setPage]=useState(currentPage),[user,setUser]=useState(null),[ready,setReady]=useState(false),[error,setError]=useState('');
  useEffect(()=>{
    const change=()=>{setPage(currentPage());setError('');window.scrollTo(0,0)};
    const ended=e=>{setUser(null);if(e.detail!=='Войдите в аккаунт')setError(e.detail)};
    window.addEventListener('hashchange',change);window.addEventListener('session-ended',ended);
    api('/auth/me').then(setUser).catch(e=>{if(e.status!==401)setError(e.message)}).finally(()=>setReady(true));
    return ()=>{window.removeEventListener('hashchange',change);window.removeEventListener('session-ended',ended)};
  },[]);
  async function logout(){try{await api('/auth/logout',{method:'POST'});setUser(null);window.location.hash='/'}catch(e){setError(e.message)}}
  const admin=user&&['Администратор','Модератор'].includes(user.role);
  const client=user&&user.role!=='Модератор';
  const need=element=>client?element:user?<p>Эта функция доступна клиенту.</p>:<LoginRequired/>;
  let content;
  if(page==='/')content=<><RandomGames/><Catalog/></>;
  else if(page==='/catalog')content=<Catalog/>;
  else if(/^\/games\/\d+$/.test(page))content=<GamePage key={page+':'+(user?.id||0)} id={page.split('/')[2]} user={user}/>;
  else if(page==='/login'||page==='/register')content=<Auth key={page} register={page==='/register'} onLogin={setUser}/>;
  else if(page==='/cart')content=need(<Cart/>);
  else if(page==='/library')content=need(<Library/>);
  else if(page==='/wishlist')content=need(<Wishlist/>);
  else if(page==='/orders')content=need(<Orders/>);
  else if(/^\/orders\/\d+$/.test(page))content=need(<Order key={page} id={page.split('/')[2]}/>);
  else if(page==='/profile')content=user?<Profile onUser={setUser}/>:<LoginRequired/>;
  else if(/^\/users\/\d+$/.test(page))content=<PublicProfile key={page} id={page.split('/')[2]}/>;
  else if(page==='/admin')content=admin?<AdminPanel user={user}/>:<p>Нет доступа к панели управления.</p>;
  else content=<section className="panel"><h1>Страница не найдена</h1><a href="#/">В магазин</a></section>;
  const link=(path,label)=><a key={path} className={page===path?'active':''} href={'#'+path}>{label}</a>;
  return <><header className="header"><div className="nav"><a className="brand" href="#/">Game Store</a><nav>{link('/','Главная')}{link('/catalog','Каталог')}{user?.role!=='Модератор'&&<>{link('/library','Библиотека')}{link('/wishlist','Желаемое')}{link('/cart','Корзина')}</>}{admin&&link('/admin','Управление')}</nav><div className="account">{user?<><a href="#/profile">{user.nickname}</a><button className="small secondary" onClick={logout}>Выйти</button></>:<><a href="#/login">Войти</a><a className="button small" href="#/register">Регистрация</a></>}</div></div></header>
    <main className="container">{error&&<p className="notice error" role="alert">{error}</p>}{ready?content:<p>Загрузка…</p>}</main>
    <footer><span>Game Store · Учебный проект</span>{client&&<a href="#/orders">История заказов</a>}</footer></>;
}
function LoginRequired(){return <section className="panel"><h1>Войдите в аккаунт</h1><p>Эта страница доступна после авторизации.</p><a className="button" href="#/login">Войти</a></section>}
