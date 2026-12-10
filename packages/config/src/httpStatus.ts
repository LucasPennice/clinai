export enum HttpStatus {
  Ok = 200,

  Created = 201,

  NoContent = 204,

  BadRequest = 400,

  Unauthorized = 401,

  Forbidden = 403,

  NotFound = 404,

  Conflict = 409,

  Gone = 410,

  PayloadTooLarge = 413,

  UnsupportedMediaType = 415,

  UnprocessableEntity = 422,

  TooManyRequests = 429,

  ClientClosedRequest = 499,

  InternalServerError = 500,

  ServiceUnavailable = 503
}
