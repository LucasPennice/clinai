# Cifrado en la aplicación para campos sensibles y estudios

Los datos de nivel 1 y 2 se cifran en la API con AES-256-GCM antes de llegar a Postgres o a R2, no en la base con `pgcrypto`. Así un dump, un backup o los logs de la base solo contienen texto cifrado, y la clave nunca viaja a la base. Los campos que se buscan por igualdad (DNI, email) llevan un blind index HMAC. Los estudios se cifran con una clave maestra de archivos distinta de la de campos.

## Considered Options

- `pgcrypto`: permite filtrar en SQL, pero la clave viaja en cada query y puede quedar en los logs de Postgres.
- Solo cifrado en reposo del proveedor: no protege frente a quien tiene acceso a la base.

## Consequences

- No se puede filtrar ni ordenar por campos cifrados en SQL; los indicadores usan solo campos operativos.
- Los estudios no se sirven con URLs prefirmadas de R2: el visor pasa por la API, que verifica permisos, audita la lectura y descifra en streaming.
- El seed y cualquier rotación de clave pasan por código de la aplicación.
