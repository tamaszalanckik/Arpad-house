import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { useEffect, useState } from 'react';

export const Route = createFileRoute('/kings/$name')({
    component: PostComponent,
});

class King {
    public name: string;
    public reign_start: number;
    public reign_end: number;
    public coronation_place: string;
    public info: string;

    constructor(
        name: string,
        reign_start: number,
        reign_end: number,
        coronation_place: string,
        info: string
    ) {
        this.name = name;
        this.reign_start = reign_start;
        this.reign_end = reign_end;
        this.coronation_place = coronation_place;
        this.info = info;
    }
}

function PostComponent() {
    const navigate = useNavigate();
    const { name } = Route.useParams();
    const [king, setKing] = useState<King>();
    const [originKing, setOriginKing] = useState<King>();
    const [update, setUpdate] = useState<boolean>(false);

    useEffect(() => {
        fetch('http://localhost:80/api/kings/' + name)
            .then((res) => res.json())
            .then((data) => {
                const parsed = JSON.parse(data)[0];
                const name = parsed.name;
                const reign_start = parsed.reign_start;
                const reign_end = parsed.reign_end;
                const coronation_place = parsed.coronation_place;
                const info = parsed.info;
                const temp = new King(
                    name,
                    reign_start,
                    reign_end,
                    coronation_place,
                    info
                );
                setKing(temp);
                setOriginKing(temp);
            })
            .catch((err) => console.log(err));
    }, [update]);
    return (
        <>
            <button onClick={() => navigate({ to: `/` })}>home</button>
            {update ? (
                <>
                    <input
                        type="text"
                        onChange={(e: any) =>
                            setKing((prev: any) => ({
                                ...prev,
                                name: e.target.value,
                            }))
                        }
                        value={king?.name}
                    ></input>
                    <input
                        type="number"
                        onChange={(e: any) =>
                            setKing((prev: any) => ({
                                ...prev,
                                reign_start: e.target.value,
                            }))
                        }
                        value={king?.reign_start}
                    ></input>
                    <input
                        type="text"
                        onChange={(e: any) =>
                            setKing((prev: any) => ({
                                ...prev,
                                coronation_place: e.target.value,
                            }))
                        }
                        value={king?.coronation_place}
                    ></input>
                    <input
                        type="number"
                        onChange={(e: any) =>
                            setKing((prev: any) => ({
                                ...prev,
                                reign_end: e.target.value,
                            }))
                        }
                        value={king?.reign_end}
                    ></input>
                    <input
                        type="text"
                        onChange={(e: any) =>
                            setKing((prev: any) => ({
                                ...prev,
                                info: e.target.value,
                            }))
                        }
                        value={king?.info}
                    ></input>
                </>
            ) : (
                <>
                    <h1>{king?.name}</h1>
                    <h2>
                        {king?.reign_start} ({king?.coronation_place}) -{' '}
                        {king?.reign_end}
                    </h2>
                    <pre>{king?.info}</pre>
                </>
            )}

            <button
                onClick={() => {
                    if (update) {
                        const data = {
                            method: 'PUT',
                            headers: {
                                Accept: 'application/json',
                                'Content-Type': 'application/json',
                            },
                            body: JSON.stringify({ king }),
                        };
                        fetch(
                            'http://localhost:80/api/kings/update/' +
                                encodeURIComponent(
                                    originKing?.name +
                                        '|' +
                                        originKing?.reign_start
                                ),
                            data
                        ).catch((err: any) => console.log(err));
                    }
                    setTimeout(() => setUpdate(!update), 100);
                }}
            >
                update
            </button>
            <button>delete</button>
        </>
    );
}
