import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useState,
} from 'react';

type ToastType = 'success' | 'error' | 'warning' | 'info';

type Toast = {
    id: number;
    title: string;
    message?: string;
    type: ToastType;
    duration: number;
};

type ToastContextType = {
    showToast: (toast: Omit<Toast, 'id'>) => void;
};

const ToastContext = createContext<ToastContextType | null>(null);

export function useToast() {
    const context = useContext(ToastContext);

    if (!context) {
        throw new Error('useToast must be used inside ToastProvider');
    }

    return context;
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
    const [toasts, setToasts] = useState<Toast[]>([]);

    const removeToast = useCallback((id: number) => {
        setToasts((prev) => prev.filter((toast) => toast.id !== id));
    }, []);

    const showToast = useCallback(
        (toast: Omit<Toast, 'id'>) => {
            const id = Date.now() + Math.random();

            setToasts((prev) => [
                ...prev,
                {
                    ...toast,
                    id,
                },
            ]);

            setTimeout(() => {
                removeToast(id);
            }, toast.duration);
        },
        [removeToast]
    );

    return (
        <ToastContext.Provider value={{ showToast }}>
            {children}

            <div className="toast-container">
                {toasts.map((toast) => (
                    <ToastCard
                        key={toast.id}
                        toast={toast}
                        onClose={() => removeToast(toast.id)}
                    />
                ))}
            </div>
        </ToastContext.Provider>
    );
}

function ToastCard({ toast, onClose }: { toast: Toast; onClose: () => void }) {
    return (
        <div className={`toast-card toast-${toast.type}`}>
            <div className="toast-header">
                <span className="toast-title">👑 {toast.title}</span>

                <button className="toast-close" onClick={onClose}>
                    ×
                </button>
            </div>

            {toast.message && (
                <div className="toast-message">{toast.message}</div>
            )}

            <TimerBar duration={toast.duration} />
        </div>
    );
}

function TimerBar({ duration }: { duration: number }) {
    const [width, setWidth] = useState('100%');

    useEffect(() => {
        requestAnimationFrame(() => {
            setWidth('0%');
        });
    }, []);

    return (
        <div className="toast-timer-wrapper">
            <div
                className="toast-timer"
                style={{
                    width,
                    transitionDuration: `${duration}ms`,
                }}
            />
        </div>
    );
}
