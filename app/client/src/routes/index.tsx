import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { useRef, useEffect, useState } from 'react';
import '../styles.css';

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
    const containerRef = useRef<HTMLDivElement>(null);
    const [kings, setKings] = useState<Array<King>>([]);

    function handleChange(e: any): void {
        e.preventDefault();
        const input = e.target.value;
        fetch('http://localhost:80/api/kings/short/' + input)
            .then((res) => res.json())
            .then((data) => {
                const parsed = data;
                const newKings = parsed.map((parts: King) => {
                    return new King(parts.short, parts.name);
                });

                setKings(newKings);
            })
            .catch((err) => console.error(err));
    }

    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (
                containerRef.current &&
                !containerRef.current.contains(event.target as Node)
            )
                setKings([]);
        }

        document.addEventListener('mousedown', handleClickOutside);

        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    return (
        <div className="arpad-container" ref={containerRef}>
            <form className="search-form">
                <input
                    type="search"
                    className="search-input"
                    placeholder="Keresés a dinasztiában..."
                    onChange={handleChange}
                    onFocus={handleChange}
                />
            </form>

            <div className="kings-list">
                {kings.map((king: King, index: number) => {
                    return (
                        <button
                            className="king-button"
                            onClick={() =>
                                navigate({ to: `/kings/${king.name}` })
                            }
                            key={index}
                        >
                            {king.short}
                        </button>
                    );
                })}
            </div>

            <button
                className="add-button"
                onClick={() => navigate({ to: '/kings/create' })}
            >
                + Új uralkodó
            </button>
        </div>
    );
}
