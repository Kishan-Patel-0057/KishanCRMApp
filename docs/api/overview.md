# API Overview

Base URL: `/api`

## Auth

- `POST /auth/login`
- `POST /auth/logout`

## Core resources

- `GET|POST /leads`
- `GET|PUT|DELETE /leads/:id`
- `GET|POST /contacts`
- `GET|PUT|DELETE /contacts/:id`
- `GET|POST /companies`
- `GET|PUT|DELETE /companies/:id`
- `GET|POST /deals`
- `GET|PUT|DELETE /deals/:id`
- `GET|POST /tasks`
- `GET|PUT|DELETE /tasks/:id`
- `GET|POST /notes`
- `GET|PUT|DELETE /notes/:id`

## Supporting resources

- `GET /users`
- `POST /users`
- `GET /dashboard`
- `GET /reports`

## Query conventions

- `page`: default `1`
- `pageSize`: default `10`
- `search`: optional free-text search
- `sortBy`: optional selected field alias
- `sortOrder`: `asc` or `desc`

## Create users

`POST /users` is admin-only and accepts:

```json
{
  "fullName": "New Sales Rep",
  "email": "rep2@crmapp.local",
  "password": "StrongPass123",
  "role": "sales_rep",
  "isActive": true
}
```
