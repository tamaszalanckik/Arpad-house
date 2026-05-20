import { useNavigate } from '@tanstack/react-router';

export default function NotFound() {
    const navigate = useNavigate();

    return (
        <div className="arpad-view-container">
            <div className="form-header">
                <span className="realm-badge">Regnum Hungariae</span>
            </div>

            <div
                style={{
                    textAlign: 'center',
                    padding: '2rem 1rem',
                }}
            >
                <div
                    style={{
                        fontSize: '5rem',
                        color: '#8a1c14',
                        fontWeight: 'bold',
                        lineHeight: 1,
                        textShadow: '2px 2px 0 #b89742',
                    }}
                >
                    404
                </div>

                <h1 className="king-title">
                    Az oldal elveszett a történelemben
                </h1>

                <h2 className="king-meta">
                    Az Árpád-ház krónikái nem őrzik ezt az útvonalat
                </h2>

                <div
                    className="king-info-text"
                    style={{
                        maxWidth: '500px',
                        margin: '1.5rem auto',
                        textAlign: 'center',
                    }}
                >
                    A keresett oldal vagy soha nem létezett, vagy az évszázadok
                    során elveszett. Térj vissza a királyok udvarába, és
                    folytasd utadat a magyar történelemben.
                </div>

                <div
                    style={{
                        marginTop: '2rem',
                        display: 'flex',
                        justifyContent: 'center',
                    }}
                >
                    <button
                        onClick={() => navigate({ to: '/' })}
                        className="btn-primary"
                    >
                        Vissza a főoldalra
                    </button>
                </div>
            </div>
        </div>
    );
}
