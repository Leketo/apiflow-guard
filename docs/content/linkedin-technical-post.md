# LinkedIn Technical Post

APIFlow Guard esta construido alrededor de una idea simple:

Los tests de API deberian hablar el lenguaje del negocio.

No:

```text
GET /products
POST /carts/add
```

Sino:

```text
AuthenticatedCartFlow
```

La arquitectura:

```text
Test -> Flow -> Service -> ApiManager -> ApiClient -> External API
```

Por que separar capas:

- `ApiClient` encapsula Axios.
- `ApiManager` concentra headers y auth mode.
- Services representan endpoints de dominio.
- Flows orquestan procesos de negocio.
- Assertions validan reglas.
- Reporting transforma resultados en evidencia.
- AI Failure Analyzer interpreta reportes fallidos.

El detalle importante: la IA no es obligatoria.

El provider local es default, deterministico y testeable. El provider OpenAI-compatible es opcional y se activa por environment variables.

Eso evita que el framework sea fragil, caro o inseguro por defecto.

Repo:
[repo-link]

La leccion tecnica: si una herramienta de testing empieza como software mantenible, escala mucho mejor que una coleccion de scripts.
