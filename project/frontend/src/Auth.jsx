import { useState } from 'react';
import { api } from './api';
export default function Auth({ register, onLogin }) {
  const [nickname,setNickname]=useState('');
  const [email,setEmail]=useState('');
  const [password,setPassword]=useState('');
  const [error,setError]=useState('');
  const [busy,setBusy]=useState(false);
  async function submit(e) {
    e.preventDefault(); setBusy(true); setError('');
    try {
      if(register) await api('/auth/register',{method:'POST',body:{nickname,email,password}});
      await api('/auth/login',{method:'POST',body:new URLSearchParams({email,password})});
      onLogin(await api('/auth/me')); window.location.hash='/';
    } catch(e) { setError(e.message); } finally {setBusy(false);}
  }
  return <section className="panel auth"><span className="eyebrow">Аккаунт</span><h1>{register?'Регистрация':'Вход'}</h1><form onSubmit={submit}>{register&&<label>Ник<input required minLength={2} maxLength={50} value={nickname} onChange={e=>setNickname(e.target.value)} autoComplete="nickname"/></label>}<label>Email<input type="email" required maxLength={50} value={email} onChange={e=>setEmail(e.target.value)} autoComplete="email"/></label><label>Пароль<input type="password" required minLength={register?8:1} value={password} onChange={e=>setPassword(e.target.value)} autoComplete={register?'new-password':'current-password'}/></label>{error&&<p className="notice error" role="alert">{error}</p>}<button disabled={busy}>{busy?'Подождите…':register?'Создать аккаунт':'Войти'}</button></form><p>{register?'Уже есть аккаунт?':'Нет аккаунта?'} <a href={register?'#/login':'#/register'}>{register?'Войти':'Зарегистрироваться'}</a></p></section>;
}
