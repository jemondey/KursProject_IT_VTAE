import { useState } from 'react';
import { api } from './api';
import { Feedback, Loading, Upload, Picture, useData } from './Shared';
import { money } from './format';

const emptyGame={title:'',description:'',price:'',dateOfRelease:'',developer:'',publisher:'',coverUrl:'',discountPercent:0,minimumRequirements:'',recommendedRequirements:'',genres:[],screenshots:[]};
export function AdminPanel({user}) {
  const [tab,setTab]=useState('games');
  return <><h1>Панель управления</h1><div className="tabs"><button className={tab==='games'?'':'secondary'} onClick={()=>setTab('games')}>Игры</button>{user.role==='Администратор'&&<><button className={tab==='genres'?'':'secondary'} onClick={()=>setTab('genres')}>Жанры</button><button className={tab==='users'?'':'secondary'} onClick={()=>setTab('users')}>Пользователи</button></>}</div>{tab==='games'?<GamesAdmin/>:tab==='genres'?<GenresAdmin/>:<UsersAdmin user={user}/>}</>;
}
function GamesAdmin() {
  const {data,error,refresh}=useData('/moderator/games'),{data:genres,error:genreError}=useData('/genres');
  const [editing,setEditing]=useState(null),[actionError,setError]=useState(''),[message,setMessage]=useState(''),[busy,setBusy]=useState(false);
  async function publish(g){setError('');setMessage('');setBusy(true);try{await api('/moderator/games/'+g.id+'/publication',{method:'PUT',body:{published:!g.published}});setMessage(g.published?'Игра снята с публикации':'Игра опубликована');refresh()}catch(e){setError(e.message)}finally{setBusy(false)}}
  return <section className="panel"><div className="section-title"><h2>Игры</h2><button onClick={()=>setEditing({...emptyGame})}>Создать игру</button></div><Feedback error={actionError||genreError} message={message}/>
    {editing&&genres&&<GameEditor key={editing.id||'new'} initial={editing} genres={genres} onClose={()=>setEditing(null)} onSaved={()=>{setEditing(null);setMessage('Игра сохранена');refresh()}}/>}
    {!data?<Loading error={error}/>:<div className="table-scroll"><table><thead><tr><th>Название</th><th>Цена</th><th>Статус</th><th>Действия</th></tr></thead><tbody>{data.map(g=><tr key={g.id}><td>{g.title}</td><td>{money(g.price)}</td><td>{g.published?'Опубликована':'Черновик'}</td><td><div className="actions"><button className="small secondary" disabled={busy} onClick={()=>setEditing(g)}>Редактировать</button><button className="small" disabled={busy} onClick={()=>publish(g)}>{g.published?'Снять с публикации':'Опубликовать'}</button></div></td></tr>)}</tbody></table></div>}
  </section>;
}
function GameEditor({initial,genres,onClose,onSaved}) {
  const [form,setForm]=useState({...emptyGame,...initial,coverUrl:initial.coverUrl||'',screenshots:initial.screenshots||[],genres:initial.genres||[]});
  const [busy,setBusy]=useState(false),[error,setError]=useState('');
  const update=(k,v)=>setForm(f=>({...f,[k]:v}));
  const change=k=>e=>update(k,e.target.value);
  const fields=[['Название','title',200],['Разработчик','developer',100],['Издатель','publisher',100]];
  async function save(e){e.preventDefault();setBusy(true);setError('');try{await api('/moderator/games'+(initial.id?'/'+initial.id:''),{method:initial.id?'PUT':'POST',body:{...form,price:Number(form.price),discountPercent:Number(form.discountPercent)}});onSaved()}catch(e){setError(e.message)}finally{setBusy(false)}}
  function addShot(url){setForm(f=>({...f,screenshots:[...f.screenshots,url].slice(0,12)}))}
  return <form className="editor form-grid" onSubmit={save}><h2>{initial.id?'Редактирование игры':'Новая игра'}</h2>
    <div className="two-col">{fields.map(([label,k,max])=><label key={k}>{label}<input required maxLength={max} value={form[k]||''} onChange={change(k)}/></label>)}<label>Дата выхода<input type="date" required value={form.dateOfRelease||''} onChange={change('dateOfRelease')}/></label><label>Цена (₽)<input type="number" min="0" max="99999999.99" step=".01" required value={form.price} onChange={change('price')}/></label><label>Скидка (%)<input type="number" min="0" max="100" step="1" required value={form.discountPercent} onChange={change('discountPercent')}/></label></div>
    <label>Описание<textarea required maxLength={10000} value={form.description||''} onChange={change('description')} rows="4"/></label>
    <fieldset><legend>Жанры</legend><div className="checks">{genres.map(g=><label className="check" key={g}><input type="checkbox" checked={form.genres.includes(g)} onChange={e=>update('genres',e.target.checked?[...form.genres,g]:form.genres.filter(x=>x!==g))}/>{g}</label>)}</div></fieldset>
    <label>Обложка (ссылка)<input required maxLength={255} value={form.coverUrl} onChange={change('coverUrl')}/></label><Upload label="Или загрузите обложку" disabled={busy} onUpload={url=>update('coverUrl',url)}/>{form.coverUrl&&<Picture src={form.coverUrl} alt="Обложка" kind="preview-cover"/>}
    <fieldset><legend>Скриншоты (1–12)</legend>{form.screenshots.map((url,i)=><div className="image-row" key={i}><input aria-label={'Ссылка на скриншот '+(i+1)} required maxLength={255} value={url} onChange={e=>update('screenshots',form.screenshots.map((v,j)=>j===i?e.target.value:v))}/><button type="button" className="secondary small" onClick={()=>update('screenshots',form.screenshots.filter((_,j)=>j!==i))}>Удалить</button></div>)}{form.screenshots.length<12&&<><button type="button" className="secondary small" onClick={()=>addShot('')}>Добавить ссылку</button><Upload label="Загрузить скриншот" disabled={busy} onUpload={addShot}/></>}</fieldset>
    <label>Минимальные системные требования<textarea required rows="3" maxLength={4000} value={form.minimumRequirements||''} onChange={change('minimumRequirements')}/></label>
    <label>Рекомендуемые системные требования<textarea required rows="3" maxLength={4000} value={form.recommendedRequirements||''} onChange={change('recommendedRequirements')}/></label>
    <Feedback error={error}/><div className="actions"><button disabled={busy}>Сохранить</button><button type="button" disabled={busy} className="secondary" onClick={onClose}>Отмена</button></div>
  </form>;
}
function GenresAdmin(){
  const {data,error,refresh}=useData('/admin/genres'),[editing,setEditing]=useState(null),[name,setName]=useState(''),[actionError,setError]=useState(''),[message,setMessage]=useState(''),[busy,setBusy]=useState(false);
  async function action(path,method,body){setBusy(true);setMessage('');setError('');try{await api(path,{method,body});setEditing(null);setName('');setMessage('Изменения сохранены');refresh()}catch(e){setError(e.message)}finally{setBusy(false)}}
  return <section className="panel"><h2>Жанры</h2><form className="inline-form" onSubmit={e=>{e.preventDefault();action('/admin/genres'+(editing?'/'+editing:''),editing?'PUT':'POST',{name})}}><label>Название жанра<input required maxLength={30} value={name} onChange={e=>setName(e.target.value)}/></label><button disabled={busy}>{editing?'Сохранить':'Добавить'}</button>{editing&&<button type="button" className="secondary" onClick={()=>{setEditing(null);setName('')}}>Отмена</button>}</form><Feedback error={actionError} message={message}/>{!data?<Loading error={error}/>:<div className="table-scroll"><table><thead><tr><th>Название</th><th>Действия</th></tr></thead><tbody>{data.map(g=><tr key={g.id}><td>{g.name}</td><td><div className="actions"><button className="secondary small" onClick={()=>{setEditing(g.id);setName(g.name)}}>Изменить</button><button className="secondary small" disabled={busy} onClick={()=>{if(confirm('Удалить жанр?'))action('/admin/genres/'+g.id,'DELETE')}}>Удалить</button></div></td></tr>)}</tbody></table></div>}</section>
}
function UsersAdmin({user}){
  const {data,error,refresh}=useData('/admin/users'),[actionError,setError]=useState(''),[message,setMessage]=useState(''),[busy,setBusy]=useState(false);
  async function change(u,patch){setBusy(true);setError('');setMessage('');try{await api('/admin/users/'+u.id,{method:'PUT',body:{role:u.role,blocked:u.blocked,...patch}});setMessage('Пользователь обновлён');refresh()}catch(e){setError(e.message)}finally{setBusy(false)}}
  return <section className="panel"><h2>Пользователи</h2><Feedback error={actionError} message={message}/>{!data?<Loading error={error}/>:<div className="table-scroll"><table><thead><tr><th>Ник</th><th>Email</th><th>Роль</th><th>Статус</th><th>Действия</th></tr></thead><tbody>{data.map(u=><tr key={u.id}><td>{u.nickname}{u.id===user.id?' (вы)':''}</td><td>{u.email}</td><td><select aria-label={'Роль '+u.nickname} value={u.role} disabled={busy||u.id===user.id} onChange={e=>change(u,{role:e.target.value})}><option>Клиент</option><option>Модератор</option><option>Администратор</option></select></td><td>{u.blocked?'Заблокирован':'Активен'}</td><td><button className="small secondary" disabled={busy||u.id===user.id} onClick={()=>change(u,{blocked:!u.blocked})}>{u.blocked?'Разблокировать':'Заблокировать'}</button></td></tr>)}</tbody></table></div>}</section>
}
