import type { Metadata } from 'next';
import './globals.css';
export const metadata: Metadata = { title: 'AnimaSiKeun! — AI Creative Studio', description: 'Dari ide menjadi karya bergerak.' };
export default function RootLayout({ children }: Readonly<{children: React.ReactNode}>) { return <html lang="id"><body>{children}</body></html>; }
