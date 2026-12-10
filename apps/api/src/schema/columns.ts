import { customType } from 'drizzle-orm/pg-core';
import { blindIndex, decryptField, encryptField } from '@backend/infra/crypto.ts';

export const encryptedText = customType<{ data: string; driverData: string }>({
  dataType: () => 'text',
  toDriver: (value) => encryptField(value),
  fromDriver: (value) => decryptField(value)
});

export const encryptedJson = <TData>() =>
  customType<{ data: TData; driverData: string }>({
    dataType: () => 'text',
    toDriver: (value) => encryptField(JSON.stringify(value)),
    fromDriver: (value) => JSON.parse(decryptField(value))
  });

export const normalizeDni = (dni: string) => dni.replace(/\D/g, '');

export const normalizeEmail = (email: string) => email.trim().toLowerCase();

export const blindIndexed = (normalize: (value: string) => string) =>
  customType<{ data: string; driverData: string }>({
    dataType: () => 'text',
    toDriver: (value) => blindIndex(normalize(value))
  });
