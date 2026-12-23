import type { Config } from 'tailwindcss';
const config: Config = { content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'], theme: { extend: { colors: { ink:'#17234A', gold:'#F4C957', mist:'#F5F7FB' } } }, plugins: [] };
export default config;
