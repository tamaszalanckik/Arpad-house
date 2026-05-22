import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { useState } from 'react';
import { King } from './-king';
import { useToast } from '../-toast';

export const Route = createFileRoute('/kings/create')({
    component: RouteComponent,
});

function RouteComponent() {
    const navigate = useNavigate();
    const { showToast } = useToast();
    const [king, setKing] = useState<King>(new King('', 0, 0, '', ''));

    return (
        <div className="arpad-form-container">
            <button
                className="home-button"
                onClick={() => navigate({ to: `/` })}
            >
                ← Főoldal
            </button>

            <div className="form-group">
                <label>Uralkodó neve</label>
                <input
                    className="arpad-input"
                    type="text"
                    placeholder="Pl. I. (Szent) István"
                    onChange={(e: any) =>
                        setKing((prev: any) => ({
                            ...prev,
                            name: e.target.value,
                        }))
                    }
                    value={king.name}
                    maxLength={25}
                    required
                />
            </div>

            <div className="form-group">
                <label>Uralkodás kezdete (év)</label>
                <input
                    className="arpad-input"
                    type="number"
                    placeholder="Pl. 1000"
                    onChange={(e: any) =>
                        setKing((prev: any) => ({
                            ...prev,
                            reign_start: e.target.value,
                        }))
                    }
                    value={king.reign_start}
                    required
                />
            </div>

            <div className="form-group">
                <label>Koronázás helyszíne</label>
                <input
                    className="arpad-input"
                    type="text"
                    placeholder="Pl. Esztergom vagy Székesfehérvár"
                    onChange={(e: any) =>
                        setKing((prev: any) => ({
                            ...prev,
                            coronation_place: e.target.value,
                        }))
                    }
                    value={king.coronation_place}
                    maxLength={30}
                    required
                />
            </div>

            <div className="form-group">
                <label>Uralkodás vége (év)</label>
                <input
                    className="arpad-input"
                    type="number"
                    placeholder="Pl. 1038"
                    onChange={(e: any) =>
                        setKing((prev: any) => ({
                            ...prev,
                            reign_end: e.target.value,
                        }))
                    }
                    value={king.reign_end}
                    required
                />
            </div>

            <div className="form-group">
                <label>Történelmi háttér / Leírás</label>
                <input
                    className="arpad-input"
                    type="text"
                    placeholder="Fontosabb tettei, törvényei..."
                    onChange={(e: any) =>
                        setKing((prev: any) => ({
                            ...prev,
                            info: e.target.value,
                        }))
                    }
                    value={king.info}
                    maxLength={300}
                    required
                />
            </div>

            <button
                className="submit-button"
                onClick={() => {
                    if (
                        king.name == '' ||
                        king.coronation_place == '' ||
                        king.info == ''
                    ) {
                        showToast({
                            title: 'Hiányzó mezők',
                            message:
                                'Kérjük, töltsön ki minden kötelező mezőt.',
                            type: 'warning',
                            duration: 4000,
                        });

                        return;
                    }

                    if (
                        !/^[a-zA-Z0-9áéíóöőúüűÁÉÍÓÖŐÚÜŰ() ]+$/.test(king.name)
                    ) {
                        showToast({
                            title: 'Érvénytelen név',
                            message:
                                'A név csak magyar betűket, számokat és zárójeleket tartalmazhat.',
                            type: 'warning',
                            duration: 4000,
                        });

                        return;
                    }

                    const data = {
                        method: 'POST',
                        headers: {
                            Accept: 'application/json',
                            'Content-Type': 'application/json',
                        },
                        body: JSON.stringify(king),
                    };
                    fetch('http://localhost:80/api/kings/create', data)
                        .then(async (res) => {
                            const json = await res.json();

                            showToast({
                                title: json.title,
                                message: json.message,
                                type: json.type,
                                duration: 4000,
                            });

                            if (!res.ok) return;

                            const name = json.name;
                            navigate({ to: `/kings/${name}` });
                        })
                        .catch((err) => {
                            showToast({
                                title: 'Sikertelen kérés',
                                message: err?.message || 'Valami hiba történt.',
                                type: 'error',
                                duration: 4000,
                            });
                        });
                }}
            >
                Bejegyzés a krónikába
            </button>
        </div>
    );
}
