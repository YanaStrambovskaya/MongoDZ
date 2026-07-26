Файл README.md з інструкцією: як встановити залежності, які змінні потрібні в .env, як запустити проєкт

## Обробка помилок

### 1. Невалідний ObjectId

**Запит**

GET /api/products/fgg

**Відповідь**

Status: 400 Bad Request

```json
{
  "message": "Id is not valid"
}
```

---

### 2. Перевірте, що станеться при спробі створити товар з категорією toys

**Запит**

POST api/products/

Body

```json
{
  "name": "phone new",
  "price": "40",
  "category": "toys", // enum: ["electronics", "books", "clothing", "food"],
  "stock": 2
}
```

**Відповідь**

Status: 400 Bad Request

```json
{
  "message": "Product validation failed: category: `toys` is not a valid enum value for path `category`."
}
```

---

### 3. Зробіть так, щоб при помилці валідації Mongoose API повертав статус 400 і список полів

**Запит**

POST api/products/

Body

```json
{
  "name": "phone new",
  "price": "20", // min 30
  "category": "toys", // enum: ["electronics", "books", "clothing", "food"],
  "stock": 2
}
```

**Відповідь**

Status: 400 Bad Request

```json
{
  "message": "Validation failed",
  "errors": [
    {
      "field": "price",
      "message": "Path `price` (20) is less than minimum allowed value (30)."
    },
    {
      "field": "category",
      "message": "`toys` is not a valid enum value for path `category`."
    }
  ]
}
```

---

### 5.

**Запит**

GET api/nonexistent

**Відповідь**

Status: 400 Bad Request

```json
{
  "message": "Route http://localhost:3000/api/nonexistent not found"
}
```

## Кешування

```text
Якщо хтось створить новий товар через POST /api/products, або внесе зміни через PUT, або видалить документ, то кеш буде местити не актуальні дані. Тому його треба почитстити. І наступний новий запит GET /api/products буде братися з бази даних.
```
