import type { Metadata } from 'next';
export const metadata:Metadata={title:'DinDin Pessoal',description:'Controle financeiro pessoal privado.',robots:{index:false,follow:false,nocache:true,googleBot:{index:false,follow:false}}};
export default function RootLayout({children}:Readonly<{children:React.ReactNode}>){return <html lang="pt-BR"><body>{children}</body></html>;}
