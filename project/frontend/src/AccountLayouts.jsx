// Заглушки следующих итераций: показывают расположение элементов,
// но не выдают примерные значения за реальные данные пользователя.
export function Profile({ user }) {
  return <section className="panel"><h1>Профиль</h1><div className="profile-layout"><div className="placeholder avatar">Аватар</div><div><h2>{user.nickname}</h2><p>Email: {user.email}</p><p>Роль: {user.role}</p><button disabled>Редактировать профиль</button></div></div><div className="actions"><a className="button" href="#/library">Библиотека</a><a className="button" href="#/wishlist">Список желаемого</a><a className="button" href="#/orders">История заказов</a></div><div className="two-col"><div className="placeholder">Количество игр</div><div className="placeholder">Общее время в играх</div></div><h2>Мои отзывы</h2><div className="placeholder">Список отзывов</div><p className="muted">Статистика, отзывы и редактирование — следующий этап.</p></section>;
}
export function AccountPage({ page }) {
  const names = {'/library':'Библиотека','/wishlist':'Список желаемого','/orders':'История заказов'};
  return <section className="panel"><h1>{names[page]}</h1><p className="muted">Схема страницы — данные будут подключены на следующем этапе.</p>{page === '/orders' ? <div className="placeholder">Номер заказа | Дата | Состав | Сумма | Статус</div> : <div className="cart-row"><div className="placeholder cart-cover">Обложка</div><div><h3>Название игры</h3><p>{page === '/library' ? 'Дата покупки · Время в игре · Последний запуск' : 'Цена игры'}</p></div>{page === '/wishlist' && <><button disabled>В корзину</button><button disabled>Удалить</button></>}</div>}<div className="actions"><a className="button" href="#/catalog">Перейти в каталог</a></div></section>;
}
