import {
    HeadContent,
    Outlet,
    Scripts,
    createRootRoute,
} from '@tanstack/react-router';
import NotFound from './-$';

import { ToastProvider } from './-toast';
import appCss from '../styles.css?url';

export const Route = createRootRoute({
    head: () => ({
        meta: [
            {
                charSet: 'utf-8',
            },
            {
                name: 'viewport',
                content: 'width=device-width, initial-scale=1',
            },
            {
                title: 'Árpád-ház',
            },
        ],

        links: [
            {
                rel: 'stylesheet',
                href: appCss,
            },
        ],
    }),

    component: Outlet,
    shellComponent: RootDocument,
    notFoundComponent: NotFound,
});

function RootDocument({ children }: { children: React.ReactNode }) {
    return (
        <html lang="en" suppressHydrationWarning>
            <head>
                <HeadContent />
            </head>

            <body>
                <ToastProvider>{children}</ToastProvider>
                <Scripts />
            </body>
        </html>
    );
}
