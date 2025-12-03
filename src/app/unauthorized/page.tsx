'use client';

import React from 'react';

export default function UnauthorizedPage() {
    return (
        <div className="container">
            <h1 className="error-code">500</h1>
            <h1>Algo deu errado...</h1>
            <p>Estamos trabalhando para resolver o problema o mais rápido possível.</p>
            <a href="javascript:history.back()" className="action-button">Tentar novamente</a>
            <style jsx global>{`
            :root {
                --primary-color: #1c0592;
                --background-color: #f7f7f8;
                --text-color: #111827;
                --subtle-text-color: #414c5e;
                --border-focus-color: #1207e9;
            }
            body {
                font-family: 'Inter', sans-serif;
                background-color: var(--background-color);
                display: flex;
                justify-content: center;
                align-items: center;
                min-height: 100vh;
                margin: 0;
                padding: 1rem;
                box-sizing: border-box;
                color: var(--text-color);
            }
            .container {
                text-align: center;
                max-width: 500px;
                padding: 2rem;
                background-color: #fff;
                border-radius: 16px;
                box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05);
            }
            .error-code {
                font-size: 6rem; /* 96px */
                font-weight: 700;
                color: var(--primary-color);
                line-height: 1;
                margin: 0;
            }
            h1 {
                font-size: 2.25rem; /* 36px */
                font-weight: 700;
                margin: 1.5rem 0 0.5rem 0;
            }
            p {
                color: var(--subtle-text-color);
                margin: 0 0 2.5rem 0;
                font-size: 1.125rem; /* 18px */
                line-height: 1.6;
            }
            .action-button {
                padding: 0.875rem 2rem;
                background-color: var(--primary-color);
                color: #ffffff;
                border: none;
                border-radius: 8px;
                cursor: pointer;
                font-size: 1rem;
                font-weight: 600;
                text-decoration: none;
                display: inline-block;
                transition: background-color 0.2s;
            }
            .action-button:hover {
                background-color: var(--border-focus-color);
            }
        `}</style>
        </div>
    );
}
