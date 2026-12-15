import { useEffect, useState } from 'react';
import { api } from './api';
import Catalog from './Catalog';
import GamePage from './GamePage';
import Auth from './Auth';
import Cart from './Cart';
import RandomGames from './RandomGames';
import { Profile, AccountPage } from './AccountLayouts';

const currentPage = () => window.location.hash.slice(1) || '/';

export default function App() {
  const [page, setPage] = useState(currentPage);
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => {
    const change = () => { setPage(currentPage()); setError(''); window.scrollTo(0, 0); };
    window.addEventListener('hashchange', change);
    api('/auth/me').then(setUser).catch(e => { if (e.status !== 401) setError(e.message); }).finally(() => setReady(true));
    return () => window.removeEventListener('hashchange', change);
  }, []);
  async function logout() {
    try { await api('/auth/logout', {method:'POST'}); setUser(null); window.location.hash = '/'; }
    catch (e) { setError(e.message); }
  }
  let content;
  if (page === '/') content = <><RandomGames /><Catalog /></>;
  else if (page === '/catalog') content = <Catalog />;
  else if (/^\/games\/\d+$/.test(page)) content = <GamePage key={page} id={page.split('/')[2]} user={user} />;
  else if (page === '/login' || page === '/register') content = <Auth key={page} register={page === '/register'} onLogin={setUser} />;
  else if (page === '/cart') content = user ? <Cart /> : <LoginRequired />;
  else if (page === '/profile') content = user ? <Profile user={user} /> : <LoginRequired />;
  else if (['/library','/wishlist','/orders'].includes(page)) content = user ? <AccountPage page={page} /> : <LoginRequired />;
  else content = <section className="panel"><h1>Страница не найдена</h1><a href="#/">В магазин</a></section>;
  return <>
    <header className="header"><div className="nav"><a className="brand" href="#/"><span className="logo">Логотип</span></a>
      <nav><a className={page==='/'?'active':''} href="#/">Главная</a><a className={page==='/catalog'?'active':''} href="#/catalog">Каталог</a><a href="#/library">Библиотека</a><a href="#/wishlist">Желаемое</a><a href="#/cart">Корзина</a></nav>
      <div className="account">{user ? <><a href="#/profile">{user.nickname}</a><button className="small secondary" onClick={logout}>Выйти</button></> : <><a href="#/login">Войти</a><a className="button small" href="#/register">Регистрация</a></>}</div>
    </div></header>
    <main className="container">{error && <p className="notice error" role="alert">{error}</p>}{ready ? content : <p>Загрузка…</p>}</main>
    <footer><span>Подвал сайта</span><span>Информация о проекте</span>{user && <a href="#/orders">История заказов</a>}</footer>
  </>;
}
function LoginRequired() { return <section className="panel"><h1>Войдите в аккаунт</h1><p>Эта страница доступна после авторизации.</p><a className="button" href="#/login">Войти</a></section>; }
