import { createFileRoute, notFound, useNavigate } from '@tanstack/react-router';
import { useState } from 'react';
import { King } from './-king';
import { useToast } from '../-toast';
import '../../styles.css';

export const Route = createFileRoute('/kings/$name')({
    loader: async ({ params }) => {
        const res = await fetch('http://localhost:80/api/kings/' + params.name);

        if (!res.ok) {
            throw notFound();
        }

        const data = await res.json();
        const parsed = data[0];

        if (!parsed) {
            throw notFound();
        }

        return {
            name: parsed.name,
            reign_start: parsed.reign_start,
            reign_end: parsed.reign_end,
            coronation_place: parsed.coronation_place,
            info: parsed.info,
        };
    },
    component: PostComponent,
});

function PostComponent() {
    const navigate = useNavigate();
    const { showToast } = useToast();
    const loadedKing = Route.useLoaderData();

    const [king, setKing] = useState<King>(
        new King(
            loadedKing.name,
            loadedKing.reign_start,
            loadedKing.reign_end,
            loadedKing.coronation_place,
            loadedKing.info
        )
    );
    const [originKing, setOriginKing] = useState<King>(
        new King(
            loadedKing.name,
            loadedKing.reign_start,
            loadedKing.reign_end,
            loadedKing.coronation_place,
            loadedKing.info
        )
    );

    const [update, setUpdate] = useState<boolean>(false);

    return (
        <div className="arpad-view-container">
            <div className="form-header">
                <button
                    className="home-button"
                    onClick={() => navigate({ to: `/` })}
                >
                    ← Főoldal
                </button>
                <span className="realm-badge">Regnum Hungariae</span>
            </div>

            {update ? (
                <div className="edit-form-grid">
                    <div className="form-group">
                        <label>Uralkodó neve</label>
                        <input
                            className="arpad-input"
                            type="text"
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
                        <textarea
                            className="arpad-input"
                            rows={4}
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
                </div>
            ) : (
                <div className="chronicle-page">
                    <h1 className="king-title">{king.name}</h1>
                    <h2 className="king-meta">
                        {king.reign_start} – {king.reign_end} &nbsp;|&nbsp;
                        Koronázva: {king.coronation_place}
                    </h2>
                    <p className="king-info-text">{king.info}</p>
                </div>
            )}

            <div className="action-actions">
                <button
                    className={update ? 'btn-secondary' : 'btn-primary'}
                    onClick={() => {
                        if (update) {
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
                                !/^[a-zA-Z0-9áéíóöőúüűÁÉÍÓÖŐÚÜŰ() ]+$/.test(
                                    king.name
                                )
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

                            if (
                                king.name == originKing.name &&
                                king.reign_start == originKing.reign_start &&
                                king.coronation_place ==
                                    originKing.coronation_place &&
                                king.reign_end == originKing.reign_end &&
                                king.info == originKing.info
                            ) {
                                showToast({
                                    title: 'Nincs változás',
                                    message:
                                        'Kérjük, módosítson legalább egy mezőt.',
                                    type: 'warning',
                                    duration: 4000,
                                });

                                return;
                            }

                            const data = {
                                method: 'PUT',
                                headers: {
                                    Accept: 'application/json',
                                    'Content-Type': 'application/json',
                                },
                                body: JSON.stringify(king),
                            };
                            fetch(
                                'http://localhost:80/api/kings/' +
                                    encodeURIComponent(
                                        originKing.name +
                                            '|' +
                                            originKing.reign_start
                                    ),
                                data
                            )
                                .then(async (res) => {
                                    const json = await res.json();

                                    showToast({
                                        title: json.title,
                                        message: json.message,
                                        type: json.type,
                                        duration: 4000,
                                    });

                                    if (!res.ok) return;

                                    setUpdate(!update);

                                    setOriginKing(
                                        new King(
                                            king.name,
                                            king.reign_start,
                                            king.reign_end,
                                            king.coronation_place,
                                            king.info
                                        )
                                    );
                                })
                                .catch((err) => {
                                    showToast({
                                        title: 'Sikertelen kérés',
                                        message:
                                            err?.message ||
                                            'Valami hiba történt.',
                                        type: 'error',
                                        duration: 4000,
                                    });
                                });
                        } else setUpdate(!update);
                    }}
                >
                    {update ? 'Módosítások mentése' : 'Adatok szerkesztése'}
                </button>

                <button
                    className="btn-danger"
                    onClick={() => {
                        const data = {
                            method: 'DELETE',
                            headers: {
                                Accept: 'application/json',
                                'Content-Type': 'application/json',
                            },
                        };
                        fetch(
                            'http://localhost:80/api/kings/' +
                                encodeURIComponent(
                                    originKing.name +
                                        '|' +
                                        originKing.reign_start
                                ),
                            data
                        )
                            .then(async (res) => {
                                const json = await res.json();

                                showToast({
                                    title: json.title,
                                    message: json.message,
                                    type: json.type,
                                    duration: 4000,
                                });

                                if (!res.ok) return;

                                navigate({ to: `/` });
                            })
                            .catch((err) => {
                                showToast({
                                    title: 'Sikertelen kérés',
                                    message:
                                        err?.message || 'Valami hiba történt.',
                                    type: 'error',
                                    duration: 4000,
                                });
                            });
                    }}
                >
                    Törlés
                </button>
            </div>
        </div>
    );
}
