# API

## GET `/api/post`

最新20件の投稿を 降順（配列の末尾）で取得します。

### リクエスト
```http
GET /api/post HTTP/1.1
Host: example.com
Cookie: sessionId=xxxxxxxxxxxx
```
* 認証： 必須
* クエリパラメータ： なし

### レスポンス
* ステータス： 200 OK
* Content-Type： `application/json`

* ボディ：
```json
[
  {
    "id": 0,
    "title": "最初の投稿",
    "content": "こんにちは",
    "author": "alice"
  },
  {
    "id": 1,
    "title": "二つ目の投稿",
    "content": "おはよう",
    "author": "bob"
  }
]
```
### エラー
|ステータス|意味|ボディ|
|---|---|---|
|401|未ログイン|{"error":"Unauthorized"}|

## GET `/api/post/:id`

指定した投稿 ID の詳細を取得します。

### リクエスト
```http
GET /api/post/3 HTTP/1.1
Host: example.com
Cookie: sessionId=xxxxxxxxxxxx
```
* 認証： 必須
* パスパラメータ
    * `id` (整数)：投稿のユニーク ID
* クエリパラメータ： なし

### レスポンス
* ステータス： 200 OK
* Content-Type： `application/json`

* ボディ：
```json
{
  "id": 3,
  "title": "三つ目の投稿",
  "content": "こんばんは",
  "author": "charlie"
}
```
### エラー
|ステータス|意味|ボディ|
|---|---|---|
|401|未ログイン|{"error":"Unauthorized"}|
|404|指定 ID の投稿が存在しない|{"error":"not found"}|

## POST `/api/post`

新しい投稿を作成します。

### リクエスト
```http
POST /api/post HTTP/1.1
Host: example.com
Cookie: sessionId=xxxxxxxxxxxx
Content-Type: `application/json`

{
  "title": "新規投稿のタイトル",
  "content": "ここに本文を入力します"
}
```
* 認証： 必須
* ボディプロパティ
    * title (文字列, 必須)
    * content (文字列, 必須)

### レスポンス
* ステータス： 201 Created
* Content-Type： `application/json`

* ボディ：
```json
{
  "id": 5,
  "title": "新規投稿のタイトル",
  "content": "ここに本文を入力します",
  "author": "alice"
}
```
### エラー
|ステータス|意味|ボディ|
|---|---|---|
|400|リクエストボディのバリデーション失敗|{"statusCode":400,"code":"FST_ERR_VALIDATION","error":"Bad Request","message":"body must have required property 'title'"}|
|401|未ログイン|{"error":"Unauthorized"}|

