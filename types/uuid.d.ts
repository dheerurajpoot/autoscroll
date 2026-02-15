declare module 'uuid' {
  export function v4(): string;
  export function v1(): string;
  export function parse(uuid: string): Uint8Array;
  export function stringify(buffer: Uint8Array): string;
  export const NIL: string;
  export const MAX: string;
}