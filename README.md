# Встановлення залежностей

```bash
npm install
```

# Створення `.env` файлу

Створіть `.env` файл в корені проекту зі змінними:

```env
PORT=3000
MONGO_URI=your_mongodb_connection_string
```

Замініть значення змінних своїми значеннями.

# Запустити проект

```bash
npm run dev
```

# Обробка помилок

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
Якщо хтось створить новий товар через POST /api/products, або внесе зміни через PUT, або видалить документ, то кеш міститиме неактуальні дані. Тому cache треба очистити. Тоді наступний запит GET /api/products звернеться до бази даних, візьме актуальні дані і збереже їх в cache
```
