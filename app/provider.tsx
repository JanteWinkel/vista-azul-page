'use client'

import React from "react";
import { usePathname } from "next/navigation";
import Header from "./components/containers/header";

function Provider({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();

    // En la portada el hero queda bajo la barra fija; en las demás páginas se deja su espacio (80 px).
    return (
        <div>
            <Header />
            <div className={pathname === '/' ? undefined : 'mt-20'}>
                {children}
            </div>
        </div>
    );
}

export default Provider;
