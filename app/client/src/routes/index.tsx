import { createFileRoute } from '@tanstack/react-router';
import { useState } from 'react';

export const Route = createFileRoute('/')({
    component: RouteComponent,
});

function RouteComponent() {
    const [kings, setKings] = useState<Array<string>>([]);

    function handleChange(e: any) {
        e.preventDefault();
        const input = e.target.value;
        fetch('http://localhost:80/api/kings/' + input)
            .then((res) => res.json())
            .then((data) => {
                const parsed = JSON.parse(data);
                setKings([...parsed]);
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
            {kings.map((king: string, index: number) => {
                return <div key={index}>{king}</div>;
            })}
        </>
    );
}
