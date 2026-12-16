"""Проверка реального API. Запуск после docker compose up --build -d.
Создаёт двух тестовых клиентов, одну покупку и отзыв в используемой БД.
Не запускайте против рабочей БД с реальными данными.
"""
import json, os, sys, uuid
from urllib.request import build_opener, HTTPCookieProcessor, Request
from urllib.error import HTTPError
from urllib.parse import urlencode
from http.cookiejar import CookieJar

BASE = sys.argv[1].rstrip("/") if len(sys.argv)>1 else "http://localhost:8081"
BASE += "/api"
suffix = uuid.uuid4().hex[:8]
class Session:
    def __init__(self):
        self.opener=build_opener(HTTPCookieProcessor(CookieJar()))
    def call(self,path,method="GET",body=None,status=200,form=False):
        headers={}
        if method!="GET":
            csrf=self.call("/csrf")
            headers[csrf["headerName"]]=csrf["token"]
        data=None
        if body is not None:
            data=(urlencode(body) if form else json.dumps(body)).encode("utf-8")
            headers["Content-Type"]="application/x-www-form-urlencoded" if form else "application/json"
        request=Request(BASE+path,data=data,headers=headers,method=method)
        try:
            with self.opener.open(request,timeout=15) as result:
                actual,raw=result.status,result.read()
        except HTTPError as e:
            actual,raw=e.code,e.read()
        assert actual==status, f"{method} {path}: ожидался HTTP {status}, получен {actual}: {raw[:400]}"
        return json.loads(raw) if raw else None

def register(session, name):
    form={"nickname":name+suffix,"email":name+suffix+"@example.com","password":"DemoPass123"}
    result=session.call("/auth/register","POST",form,201)
    assert result["role"]=="Клиент"
    return form,result["id"]
def login(session,form,status=204):
    session.call("/auth/login","POST",{"email":form["email"],"password":form["password"]},status,True)

a,b=Session(),Session()
a.call("/health")
catalog=a.call("/games"); assert catalog, "Нужна хотя бы одна опубликованная игра"
game=catalog[0];gid=game["id"]
assert any(g["id"]==gid for g in a.call("/games?"+urlencode({"search":game["title"]})))
assert a.call("/games?search=not-found-"+suffix)==[]
a.call("/cart",status=401)
form,uid=register(a,"client")
a.call("/auth/register","POST",form,409)
login(a,dict(form,password="wrong"),401)
login(a,form)
assert a.call("/library")==[]
a.call("/admin/users",status=403)
a.call("/moderator/games",status=403)
a.call("/reviews/"+str(gid),"PUT",{"text":"До покупки","recommended":True},403)
a.call("/wishlist/"+str(gid),"POST",status=201)
a.call("/wishlist/"+str(gid),"POST",status=409)
a.call("/cart/"+str(gid),"POST",status=201)
a.call("/cart/"+str(gid),"POST",status=409)
before=a.call("/cart")
a.call("/auth/logout","POST",status=204)
a.call("/cart",status=401)
login(a,form)
assert a.call("/cart")==before
a.call("/orders","POST",{"success":False},400)
assert a.call("/orders")==[] and a.call("/cart")==before and a.call("/library")==[]
order=a.call("/orders","POST",{"success":True},201)
assert order["status"]=="Оплачен" and order["total"]==before["total"]
assert a.call("/cart")["items"]==[] and a.call("/wishlist")==[]
assert [g["id"] for g in a.call("/library")]==[gid]
a.call("/cart/"+str(gid),"POST",status=409)
a.call("/reviews/"+str(gid),"PUT",{"text":"Первая версия","recommended":True},204)
a.call("/reviews/"+str(gid),"PUT",{"text":"Обновлённый отзыв","recommended":False},204)
review=[r for r in a.call("/games/"+str(gid))["reviews"] if r["userId"]==uid]
assert len(review)==1 and review[0]["text"]=="Обновлённый отзыв" and review[0]["recommended"] is False
profile=a.call("/profile");assert profile["gameCount"]==1
a.call("/profile","PUT",{"nickname":"new"+suffix,"avatarUrl":"","email":"ignored@example.com"})
assert a.call("/auth/me")["email"]==form["email"]
assert a.call("/auth/me")["nickname"]=="new"+suffix
public=b.call("/profiles/"+str(uid));assert "email" not in public and "wishlist" not in public and "reviews" in public
other,other_id=register(b,"other")
login(b,other)
assert b.call("/cart")["items"]==[] and b.call("/library")==[]
b.call("/orders/"+str(order["id"]),status=404)
a.call("/auth/logout","POST",status=204);login(a,form)
assert a.call("/orders/"+str(order["id"]))==order
print("PASS: каталог, регистрация, вход, права, корзина, желаемое, оплата, библиотека, отзыв, профиль, история и изоляция данных")

# Необязательно: заранее создайте администратора вручную и передайте переменные среды.
if os.getenv("ADMIN_EMAIL") and os.getenv("ADMIN_PASSWORD"):
    admin=Session();login(admin,{"email":os.environ["ADMIN_EMAIL"],"password":os.environ["ADMIN_PASSWORD"]})
    me=admin.call("/auth/me");assert me["role"]=="Администратор"
    admin.call("/admin/users/"+str(me["id"]),"PUT",{"role":"Клиент","blocked":True},400)
    admin.call("/admin/users/"+str(other_id),"PUT",{"role":"Клиент","blocked":True},204)
    b.call("/cart",status=403)
    login(b,other,401)
    admin.call("/admin/users/"+str(other_id),"PUT",{"role":"Модератор","blocked":False},204)
    login(b,other)
    b.call("/admin/users",status=403)
    b.call("/moderator/games")
    b.call("/moderator/games","POST",{},400)
    genres=admin.call("/genres")
    form_game={"title":"Test game "+suffix,"description":"Demo test","price":150,"dateOfRelease":"2026-01-01","developer":"Test","publisher":"Test","coverUrl":"/covers/city-builder.png","discountPercent":0,"minimumRequirements":"8 GB","recommendedRequirements":"16 GB","genres":[genres[0]],"screenshots":["/covers/city-builder-scene.png"]}
    draft=b.call("/moderator/games","POST",form_game,201);did=draft["id"]
    a.call("/games/"+str(did),status=404)
    b.call("/moderator/games/"+str(did)+"/publication","PUT",{"published":True},204)
    a.call("/games/"+str(did))
    a.call("/cart/"+str(did),"POST",status=201)
    a.call("/orders","POST",{"success":True},201)
    b.call("/moderator/games/"+str(did)+"/publication","PUT",{"published":False},204)
    assert a.call("/games/"+str(did))["owned"]
    assert all(g["id"]!=did for g in a.call("/games"))
    print("PASS: блокировка активной сессии, роли, модерация, снятая с продажи игра остаётся у владельца")
else:
    print("Проверку администратора и модератора можно включить через ADMIN_EMAIL и ADMIN_PASSWORD.")
