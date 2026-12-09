import express from 'express';
import { env } from '@backend/infra/env.ts';

express().listen(env.API_PORT);
