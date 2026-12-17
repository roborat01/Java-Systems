# Task API contract

Both the plain Java and Spring Boot implementations use this contract. The React client defaults to `http://localhost:8080` and appends the routes below. The API and frontend run in separate processes.

## Task

```json
{"id": 1, "title": "Review Java", "complete": false}
```

The server assigns IDs as positive 32-bit integers in increasing order. A task has a string `title` and a boolean `complete` flag. The default storage for the backend comparison is an empty in-memory store that resets when the process restarts.

## List tasks

`GET /api/tasks` returns `200 OK` and a JSON array ordered by descending ID, with the newest task first. An empty store returns `[]`.

## Add a task

`POST /api/tasks` accepts `Content-Type: application/json` and a body like this.

```json
{"title": "  Review Java  "}
```

The server removes spaces, tabs, carriage returns, and newlines from both ends of the title. The resulting title must be nonempty. The response is `201 Created` with the new task and `complete: false`.

## Complete a task

`PATCH /api/tasks/{id}` accepts `Content-Type: application/json` and the following body.

```json
{"complete": true}
```

The response is `200 OK` with the updated task. Repeating the request for the same task returns the same completed state. The completion operation accepts only the boolean `true`.

## Errors

Task responses and application errors use JSON. Write requests must have a JSON object as the body. Unrecognized properties in an otherwise valid object are ignored.

```json
{"error": {"code": "INVALID_TITLE", "message": "A task title is required."}}
```

| Status | Code | When it applies |
| --- | --- | --- |
| 400 | `INVALID_JSON` | A write body is empty, malformed, or a JSON value other than an object. |
| 400 | `INVALID_TITLE` | The POST title is missing, is not a string, or is empty after trimming. |
| 400 | `INVALID_COMPLETE` | The PATCH body is missing `complete` or its value is anything other than the boolean `true`. |
| 400 | `INVALID_ID` | A PATCH path contains an ID segment that is not a positive decimal integer in the 32-bit range. |
| 404 | `TASK_NOT_FOUND` | A PATCH targets a valid ID with no matching task. |
| 404 | `ROUTE_NOT_FOUND` | The request path matches neither tasks route. |
| 405 | `METHOD_NOT_ALLOWED` | The route exists but does not support this HTTP method. The response includes an `Allow` header. |
| 415 | `UNSUPPORTED_MEDIA_TYPE` | A write request lacks an `application/json` content type. A charset parameter is accepted. |

For PATCH, check the ID first. For both write methods, check the content type, parse the JSON, and validate the fields in that order. For PATCH, look up the task after validating the body. The client displays the server’s error message when available.

## Local browser access

Allow the frontend origins `http://localhost:5174` for development and `http://localhost:4174` for preview, plus the corresponding `127.0.0.1` origins. Include `Access-Control-Allow-Origin` for permitted origins on successful and error responses. For preflight, return `204 No Content` and allow the requested `GET`, `POST`, or `PATCH` method and `Content-Type` header. The frontend sends no credentials. [MDN guide to CORS](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CORS)
