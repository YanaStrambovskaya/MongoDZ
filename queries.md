# Завдання 1: Aggregation Pipeline

## 1. Порахувати кількість товарів у кожній категорії

### Query

```javascript
[
  {
    $group: {
      _id: "$category",
      totalProducts: { $sum: "$stock" },
    },
  },
];
```

### Result

```text
{
  "_id": "food",
  "totalProducts": 50
}

{
  "_id": "electronics",
  "totalProducts": 7
}

{
  "_id": "books",
  "totalProducts": 12
}

{
  "_id": "clothing",
  "totalProducts": 21
}
```

---

## 2. Порахувати середню ціну товарів по кожній категорії

### Query

```javascript
[
  {
    $group: {
      _id: "$category",
      totalProducts: { $avg: "$price" },
    },
  },
];
```

### Result

```text
{
  "_id": "electronics",
  "totalProducts": 1900
}
{
  "_id": "books",
  "totalProducts": 37.5
}
{
  "_id": "clothing",
  "totalProducts": 75
}
{
  "_id": "food",
  "totalProducts": 11.5
}
```

---

## 3. Знайти сумарну вартість складу — суму price \* stock по всіх товарах

### Query

```javascript
[
  {
    $group: {
      _id: null,
      totalValue: {
        $sum: {
          $multiply: ["$price", "$stock"],
        },
      },
    },
  },
];
```

### Result

```text
{
  "_id": null,
  "totalValue": 14900
}
```

---

## 4. Вивести тільки ті категорії, у яких середня ціна більша за 300

### Query

```javascript
[
  {
    $group: {
      _id: "$category",
      avgPrice: { $avg: "$price" },
    },
  },
  {
    $match: {
      avgPrice: { $gt: 300 },
    },
  },
];
```

### Result

```text
{
  "_id": "electronics",
  "avgPrice": 1900
}
```

---

## 5. Порахувати кількість активних та неактивних користувачів

### Query

```javascript
[
  {
    $match: {
      isActive: true,
    },
  },
  {
    $project: {
      _id: 0,
    },
  },
];
```

### Result

```text
{
  "name": "Yana",
  "email": "yana@example.com",
  "age": null,
  "city": "Kyiv",
  "isActive": true
}
{
  "name": "Olena",
  "email": "olena@example.com",
  "age": 28,
  "city": "Kraków",
  "isActive": true
}
```

### Query

```javascript
[
  {
    $match: {
      isActive: false,
    },
  },
  {
    $project: {
      _id: 0,
    },
  },
];
```

### Result

```text
{
  "name": "Igor",
  "email": "igor@example.com",
  "age": 28,
  "city": "Dnipro",
  "isActive": false
}
{
  "name": "Kolya",
  "email": "kolya@example.com",
  "age": 28,
  "city": "Odesa",
  "isActive": false
}
{
  "name": "Sofia",
  "email": "sofia@example.com",
  "age": 28,
  "city": "Rivne",
  "isActive": false
}
```

---

# Завдання 2: Індекси та швидкість запитів

## Що таке індекс у MongoDB, як він влаштований і чому прискорює пошук.

```text
Індекс у MongoDB це важлий інструмент для підвищення швидкості пошуку.

Якщо індексу немає MongoDB використовує алгоритм пошуку який називається COLLSCAN (COLLECTION SCAN). Під час  COLLSCAN  перебираються всі документи колекції і кожен перевіряється на відповідність умовам запиту. Це може бути дуже ресурсозатратно, якщо документів багато.

Для оптимізація використовують індекс. Коли ми створюємо індекс для якогось поля (напр. "category"), то MongoDB створює окрему структуру данних (B+Tree). Ця структура містить значення індексованих полів (наприклад "books", "electronics"...) і посилання на відповідні документи.

Наприклад:
"books" -> _id:1, _id:3;
"electronics": _id:2, _id:4, _id:5.

Таким чином при пошуку документів які відповідають фільтру db.products.find({"category": "books"}) MongoDB не буде проходитися по всім документам, а відрузу використає індекс створенний для поля 'category'. Знайде відповідний ключ в B+Tree, отримає посилання на потрібні документи, прочитає їх і видасть результат. Такий тип пошуку назівается IXSCAN (INDEX SCAN). Але індекс має свої недоліки. Такі нові страктурі данних потребують додаткового місця для зберігання. Також сповільнюється процеси update, insert, delete в документах, так як після змін MongoDB має оновити і відповідні індекси.
```

## Виконайте db.products.getIndexes() та db.users.getIndexes()

### Query

```javascript
db.products.getIndexes();
```

### Result

```text
[
  { v: 2, key: { _id: 1 }, name: '_id_' },
]

Індекс для поля _id створюється автоматично для швидкого пошуку по _id
```

### Query

```javascript
db.users.getIndexes();
```

### Result

```text
[
  { v: 2, key: { _id: 1 }, name: '_id_' },
  { v: 2, key: { email: 1 }, name: 'email_1', unique: true }
]

Індекс для поля _id MongoDB створив автоматично для швидкого пошуку по _id

Індекс для поля email Mongoose створив автоматично так як це поле в моделі userModel.js має властивість unique: true.
```

## Виконайте запит з фільтром по category з .explain("executionStats") і збережіть значення totalDocsExamined, totalKeysExamined та stage.

```text
totalDocsExamined:8
totalKeysExamined:0
stage:COLLSCAN
```

### Створіть індекс на поле category у колекції products.

```text
totalDocsExamined:2
totalKeysExamined:2
stage:IXSCAN
```

## Спробуйте додати користувача з email, який уже існує в колекції. Наведіть текст помилки і поясніть, чому вона виникла.

```text
E11000 duplicate key error collection: shopDB.users index: email_1 dup key: { email: "yana@example.com" }

Ця помилка виникла бо поле email в моделі userModel.js має властивість unique: true. Mongoose створив унікальний індекс email_1 який не дозволяє створювати два документи з однаковим значенням поля email.
```

## Висновок

```text
Кількість переглянутих документів зменшилась з 8 до 2. Це відбулося тому, що MongoDB використовувала індекс створений для поля category. Вона знайшла відповідний ключ в B+Tree, отримала посилання на відповідні документала, прочитала їх і видала результат. І не довелося проходитися по всім 8 документам
```
