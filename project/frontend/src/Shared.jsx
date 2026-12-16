import { useState, useEffect } from 'react';
import { api, uploadImage } from './api';

export function useData(path) {
  const [data,setData]=useState(null), [error,setError]=useState(''), [revision,setRevision]=useState(0);
  useEffect(()=>{
    let active=true; setData(null); setError('');
    api(path).then(d=>{if(active)setData(d)}).catch(e=>{if(active)setError(e.message)});
    return ()=>{active=false};
  },[path,revision]);
  return {data,error,refresh:()=>setRevision(r=>r+1),setData};
}
export function Feedback({error,message}) { return <>{error&&<p className="notice error" role="alert">{error}</p>}{message&&<p className="notice" role="status">{message}</p>}</>; }
export function Loading({error}) { return error ? <Feedback error={error}/> : <p className="muted">Загрузка…</p>; }
export function Picture({src,alt,kind='cover'}) {
  const [failed,setFailed]=useState(false);
  useEffect(()=>setFailed(false),[src]);
  return <div className={'picture '+kind}>{src&&!failed?<img src={src} alt={alt} onError={()=>setFailed(true)}/>:<span>{alt}</span>}</div>;
}
export function Upload({label,onUpload,disabled}) {
  const [busy,setBusy]=useState(false),[error,setError]=useState('');
  async function change(e) {
    const file=e.target.files?.[0]; e.target.value=''; if(!file)return;
    setBusy(true);setError('');try{onUpload(await uploadImage(file))}catch(e){setError(e.message)}finally{setBusy(false)}
  }
  return <div className="upload"><label>{busy?'Загрузка файла…':label}<input type="file" accept="image/png,image/jpeg" disabled={busy||disabled} onChange={change}/></label><Feedback error={error}/></div>;
}
export const date = value => value ? new Date(value).toLocaleString('ru-RU') : '—';
export const playTime = value => Math.floor((value||0)/60)+' ч '+((value||0)%60)+' мин';
