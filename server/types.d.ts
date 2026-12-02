import type { Request } from 'express';

declare global {
  namespace Express {
    interface Locals {
      user?: {
        id: string;
        email: string;
        displayName: string;
        role: string;
        status: string;
      };
    }
  }
}

export {};
