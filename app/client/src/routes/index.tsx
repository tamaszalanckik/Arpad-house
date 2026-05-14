import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { useState } from 'react';

export const Route = createFileRoute('/')({
    component: RouteComponent,
});

class King {
    public short: string;
    public name: string;

    constructor(short: string, name: string) {
        this.short = short;
        this.name = name;
    }
}

function RouteComponent() {
    const navigate = useNavigate();
    const [kings, setKings] = useState<Array<King>>([]);

    function handleChange(e: any): void {
        e.preventDefault();
        const input = e.target.value;
        fetch('http://localhost:80/api/kings/short/' + input)
            .then((res) => res.json())
            .then((data) => {
                const parsed = JSON.parse(data);
                const newKings = parsed.map((parts: King) => {
                    return new King(parts.short, parts.name);
                });

                setKings(newKings);
            })
            .catch((err) => console.error(err));
    }

    return (
        <>
            <form>
                <input
                    type="search"
                    onChange={handleChange}
                    onFocus={handleChange}
                />
            </form>
            {kings.map((king: King, index: number) => {
                return (
                    <button
                        onClick={() => navigate({ to: `/kings/${king.name}` })}
                        key={index}
                    >
                        {king.short}
                    </button>
                );
            })}
        </>
    );
}
