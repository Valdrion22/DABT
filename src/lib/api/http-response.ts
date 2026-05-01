import { NextResponse } from 'next/server';

type ErrorPayload = {
  error: string;
  details?: string;
};

export function badRequest(error: string, details?: string) {
  return NextResponse.json<ErrorPayload>({ error, details }, { status: 400 });
}

export function unauthorized(details: string = 'Authentication required') {
  return NextResponse.json<ErrorPayload>({ error: 'Unauthorized', details }, { status: 401 });
}

export function forbidden(details: string = 'Insufficient permissions') {
  return NextResponse.json<ErrorPayload>({ error: 'Forbidden', details }, { status: 403 });
}

export function notFound(error: string = 'Not found') {
  return NextResponse.json<ErrorPayload>({ error }, { status: 404 });
}

export function internalServerError(details?: string) {
  return NextResponse.json<ErrorPayload>({ error: 'Internal server error', details }, { status: 500 });
}
