# Speedrun Hub — proyecto orquestado con Docker

Proyecto full stack basado en `speedrun-hub`: backend Django REST + MySQL y frontend React (Vite), ejecutados con un solo comando.

```
Resultado Unidad3/
├── docker-compose.yml
├── .env.example
├── README.md
├── speedrun-hub/     # backend Django + API REST + Swagger + Dockerfile
└── frontend/         # React + Vite + Dockerfile
```

## Arquitectura

| Servicio | Tecnología | Puerto | Red |
|----------|-----------|--------|-----|
| `db` | MySQL 8.0 | 3306 | `app_network` |
| `backend` | Django 5.2 + DRF + drf-yasg | 8000 | `app_network` |
| `frontend` | React 18 + Vite 6 | 5173 | `app_network` |

El backend espera a que MySQL esté saludable (`healthcheck`) y el frontend espera al backend. El nombre de host de la base dentro de la red privada es `db`.

## Instalación

Solo se necesita Docker con el plugin Compose; no requiere Python, Node ni MySQL instalados.

```bash
cp .env.example .env
# Edita .env: MYSQL_ROOT_PASSWORD y DJANGO_SECRET_KEY
docker compose up -d --build
```

También funciona con `docker compose up` sin `-d` para ver los logs en la terminal.

URLs:

- Frontend React: <http://localhost:5173>
- API REST: <http://localhost:8000/api/v1/>
- Swagger UI: <http://localhost:8000/swagger/>
- ReDoc: <http://localhost:8000/redoc/>
- Django admin: <http://localhost:8000/admin/>

## Verificación rápida

```bash
docker ps
curl http://localhost:8000/api/v1/
curl http://localhost:8000/swagger/ -o /dev/null -w '%{http_code}\n'
curl http://localhost:8000/api/v1/games/?limit=3
```

Registro de usuario desde la interfaz: botón **Sign up** en <http://localhost:5173>, luego **Log in** y **Dashboard**.

## Persistencia de datos

Los datos de MySQL viven en el volumen con nombre `db_data` (`/var/lib/mysql`). `docker compose down` detiene y elimina los contenedores, pero **no** borra ese volumen; al ejecutar `docker compose up` los usuarios siguen en la base.

```bash
docker compose down
docker compose up -d
# El usuario registrado puede volver a iniciar sesión
```

Para borrar la base deliberadamente: `docker compose down -v`.

## API REST

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/api/v1/` | Índice de endpoints |
| POST | `/api/v1/auth/register/` | Registro; devuelve token y usuario |
| POST | `/api/v1/auth/login/` | Login; devuelve token |
| GET | `/api/v1/auth/me/` | Usuario autenticado (header `Authorization: Token <token>`) |
| GET | `/api/v1/games/?name=&limit=&offset=` | Juegos de Speedrun.com |
| GET | `/api/v1/games/<id>/` | Detalle de un juego |
| GET | `/api/v1/games/<id>/categories/` | Categorías del juego |

## Pruebas y mantenimiento

```bash
docker compose exec backend python manage.py test
docker compose logs -f backend
docker compose ps
```

El frontend recibe `VITE_API_URL` desde `.env` al arrancar Vite. Si cambias ese valor, recrea el contenedor: `docker compose up -d --force-recreate frontend`.

## Seguridad

`.env` está ignorado por Git y no se copia a las imágenes (`.dockerignore`). `DJANGO_ALLOWED_HOSTS=*` y CORS para `localhost:5173` están configurados para esta práctica de desarrollo local.

Repositorio: <https://github.com/AlekseyRes/resultado_aprendizaje_docker>
