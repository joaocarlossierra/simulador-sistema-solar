import '@testing-library/jest-dom';

// Polyfill: EventSource não existe em JSDOM por padrão; testes que dependem podem mockar localmente.

// Polyfill TextEncoder/TextDecoder (Node/JSDOM)
import { TextEncoder, TextDecoder } from 'util';
(global as any).TextEncoder = TextEncoder;
(global as any).TextDecoder = TextDecoder as any;

// Mock global do Next Router para testes de componentes/páginas
jest.mock('next/router', () => ({
  useRouter: () => ({
    push: jest.fn(),
    prefetch: jest.fn(),
    pathname: '/',
    query: {},
    asPath: '/',
  }),
}));
