// Punto de entrada del frontend. Aquí se arrancarán las vistas de cada funcionalidad
// (listings, bookings, reviews, amenities, users).
import { UndoRedoManager } from '../../shared/structures/undo-redo.js';

type WebState = {
    favorites: string[];
    query: string;
};

const history = new UndoRedoManager<WebState>({
    favorites: [],
    query: '',
});

function render(state: WebState): void {
    // Aquí actualizas la UI con state.favorites y state.query
    document.title = `EstanciaClara | Favoritos: ${state.favorites.length}`;
}

export function applyWebChange(nextState: WebState): void {
    render(history.apply(nextState));
}

window.addEventListener('keydown', (event) => {
    const isMod = event.ctrlKey || event.metaKey;
    if (!isMod) return;

    const key = event.key.toLowerCase();
    if (key === 'z' && !event.shiftKey) {
        event.preventDefault();
        render(history.undo());
    } else if (key === 'y' || (key === 'z' && event.shiftKey)) {
        event.preventDefault();
        render(history.redo());
    }
});

render(history.state);