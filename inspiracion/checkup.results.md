# Resultados de evaluación
## npm
## Docker
## Snyk
### Docker
N/A
### Dependencies
```
$ snyk test --all-projects

Testing /home/lair/Develop/pruebas-técnicas-grupo-díaz/Leobardo Javier Rivera/blog_backend...

Organization:      gestor-mbc
Package manager:   npm
Target file:       package-lock.json
Project name:      backend
Open source:       no
Project path:      /home/lair/Develop/pruebas-técnicas-grupo-díaz/Leobardo Javier Rivera/blog_backend
Licenses:          enabled

✔ Tested 91 dependencies for known issues, no vulnerable paths found.

Next steps:
- Run `snyk monitor` to be notified about new related vulnerabilities.
- Run `snyk test` as part of your CI/test.
```
### Code
```
$ snyk code test --all-projects

Testing /home/lair/Develop/pruebas-técnicas-grupo-díaz/Leobardo Javier Rivera/blog_backend ...


╭────────────────────────────────────────────────────────────────────────────────────────────────────────────╮
│ Test Summary                                                                                               │
│                                                                                                            │
│   Organization:      gestor-mbc                                                                            │
│   Test type:         Static code analysis                                                                  │
│   Project path:      /home/lair/Develop/pruebas-técnicas-grupo-díaz/Leobardo Javier Rivera/blog_backend    │
│                                                                                                            │
│   Total issues:   0                                                                                        │
╰────────────────────────────────────────────────────────────────────────────────────────────────────────────╯
    
💡 Tip

   To view ignored issues, use the --include-ignores option.
```

## Incidencias

### 001 - Token de sesión expuesto
#### Respuesta de login
El token llega en el body (hasta aquí todo en orden)
```
HTTP/1.1 200 OK
Content-Security-Policy: default-src 'self';base-uri 'self';font-src 'self' https: data:;form-action 'self';frame-ancestors 'self';img-src 'self' data:;object-src 'none';script-src 'self';script-src-attr 'none';style-src 'self' https: 'unsafe-inline';upgrade-insecure-requests
Cross-Origin-Opener-Policy: same-origin
Cross-Origin-Resource-Policy: same-origin
Origin-Agent-Cluster: ?1
Referrer-Policy: no-referrer
Strict-Transport-Security: max-age=31536000; includeSubDomains
X-Content-Type-Options: nosniff
X-DNS-Prefetch-Control: off
X-Download-Options: noopen
X-Frame-Options: SAMEORIGIN
X-Permitted-Cross-Domain-Policies: none
X-XSS-Protection: 0
Access-Control-Allow-Origin: http://localhost:5173
Vary: Origin
Access-Control-Allow-Credentials: true
X-RateLimit-Limit: 20
X-RateLimit-Remaining: 18
Date: Tue, 09 Jun 2026 04:04:39 GMT
X-RateLimit-Reset: 1780978765
Content-Type: application/json; charset=utf-8
Content-Length: 224
ETag: W/"e0-OmHr/oikkeb+/W0eHIoGD0h7H9U"
Connection: keep-alive
Keep-Alive: timeout=5

{"token_type":"Bearer","expiration":"1h","access_token":"eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MSwidXNlcm5hbWUiOiJ1c3VhcmlvIiwiaWF0IjoxNzgwOTc3ODc5LCJleHAiOjE3ODA5ODE0Nzl9.sRkb-fkyYhIuPBx-bsGtyNFeePrxasPffrntz6E3LFM"}
```
#### Token de sesión expuesto en peticiones
El token de sesión está expuesto en las peticiones subsecuentes al login, es decir, el token vuelve a viajar al servidor api en el header como Bearer
```
GET http://localhost:3000/feed HTTP/1.1
host: localhost:3000
User-Agent: Mozilla/5.0 (X11; Linux x86_64; rv:151.0) Gecko/20100101 Firefox/151.0
Accept: application/json, text/plain, */*
Accept-Language: en-US,en;q=0.9
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MSwidXNlcm5hbWUiOiJ1c3VhcmlvIiwiaWF0IjoxNzgwOTc3ODc5LCJleHAiOjE3ODA5ODE0Nzl9.sRkb-fkyYhIuPBx-bsGtyNFeePrxasPffrntz6E3LFM
Origin: http://localhost:5173
Connection: keep-alive
Referer: http://localhost:5173/
Sec-Fetch-Dest: empty
Sec-Fetch-Mode: cors
Sec-Fetch-Site: same-site


```

#### Propuesta de solución
##### 1) Utilizar opacidad de tokens
Realizar el envío del token de manera ofuscada para que aún cuando sea interceptado no pueda ser utilizado

### 002 - Token de sesión funcional después de cerrar sesión
Cuando se cierra la sesión del usuario el token generado puede seguir resolviendo a peticiones subsecuentes
#### Cierre de sesión
Request
```
NO LANZA PETICIÓN DE CIERRE
```
Response
```
N/A
```
#### Petición al feed (posterior a cierre de sesión)
Request
```
GET http://localhost:3000/feed HTTP/1.1
host: localhost:3000
User-Agent: Mozilla/5.0 (X11; Linux x86_64; rv:151.0) Gecko/20100101 Firefox/151.0
Accept: application/json, text/plain, */*
Accept-Language: en-US,en;q=0.9
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MSwidXNlcm5hbWUiOiJ1c3VhcmlvIiwiaWF0IjoxNzgwOTc4MzQ1LCJleHAiOjE3ODA5ODE5NDV9.fvarNAKVGnAhbiWzPTA2AGitK223ESquiMrEcabPBkY
Origin: http://localhost:5173
Connection: keep-alive
Referer: http://localhost:5173/
Sec-Fetch-Dest: empty
Sec-Fetch-Mode: cors
Sec-Fetch-Site: same-site
content-length: 0


```
Response
```
HTTP/1.1 200 OK
Content-Security-Policy: default-src 'self';base-uri 'self';font-src 'self' https: data:;form-action 'self';frame-ancestors 'self';img-src 'self' data:;object-src 'none';script-src 'self';script-src-attr 'none';style-src 'self' https: 'unsafe-inline';upgrade-insecure-requests
Cross-Origin-Opener-Policy: same-origin
Cross-Origin-Resource-Policy: same-origin
Origin-Agent-Cluster: ?1
Referrer-Policy: no-referrer
Strict-Transport-Security: max-age=31536000; includeSubDomains
X-Content-Type-Options: nosniff
X-DNS-Prefetch-Control: off
X-Download-Options: noopen
X-Frame-Options: SAMEORIGIN
X-Permitted-Cross-Domain-Policies: none
X-XSS-Protection: 0
Access-Control-Allow-Origin: http://localhost:5173
Vary: Origin
Access-Control-Allow-Credentials: true
Content-Type: application/json; charset=utf-8
Content-Length: 58
ETag: W/"3a-RXCnlcCP8TidDNiCQuy4Tv5V8mE"
Date: Tue, 09 Jun 2026 04:15:37 GMT
Connection: keep-alive
Keep-Alive: timeout=5


```
#### Propuesta de solución
##### Los tokens "revocados" no deben ser utilizable posteriormente al cierre de sesión