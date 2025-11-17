// --- FÁBRICA DE JUGADORES ---
const crearJugador = (nombre, marcador) => {
    return { nombre, marcador };
};

// --- MÓDULO DEL TABLERO (GAMEBOARD) ---
const Gameboard = (() => {
    let tablero = [" ", " ", " ", " ", " ", " ", " ", " ", " "];

    const getTablero = () => tablero;

    const marcarCasilla = (indice, marcador) => {
        if (tablero[indice] === " ") {
            tablero[indice] = marcador;
            return true;
        }
        return false;
    };

    const reiniciarTablero = () => {
        tablero.fill(" "); // Limpia el array
    };

    return { getTablero, marcarCasilla, reiniciarTablero };
})();

// --- MÓDULO DE CONTROL DE JUEGO (LOGICA) ---
const GameController = (() => {
    const jugador1 = crearJugador("Jugador 1", "X");
    const jugador2 = crearJugador("Jugador 2", "O");
    let jugadorActual = jugador1;
    let juegoTerminado = false; // Para bloquear el tablero si alguien gana

    const winningCombinations = [
        [0, 1, 2], [3, 4, 5], [6, 7, 8],
        [0, 3, 6], [1, 4, 7], [2, 5, 8],
        [0, 4, 8], [2, 4, 6]
    ];

    const cambiarTurno = () => {
        jugadorActual = (jugadorActual === jugador1) ? jugador2 : jugador1;
    };

    const getJugadorActual = () => jugadorActual;
    const getJuegoTerminado = () => juegoTerminado;

    const verificarGanador = () => {
        const tablero = Gameboard.getTablero();
        
        for (const combo of winningCombinations) {
            const [a, b, c] = combo;
            if (tablero[a] !== " " && 
                tablero[a] === tablero[b] && 
                tablero[b] === tablero[c]) {
                return true;
            }
        }
        return false;
    };

    const jugarTurno = (indice) => {
        if (juegoTerminado) return; // Si terminó, no deja jugar más

        const jugadaExitosa = Gameboard.marcarCasilla(indice, jugadorActual.marcador);
        
        if (jugadaExitosa) {
            if (verificarGanador()) {
                juegoTerminado = true;
                return `${jugadorActual.nombre} ha ganado!`;
            } else if (!Gameboard.getTablero().includes(" ")) {
                // Empate (si no hay espacios vacíos)
                juegoTerminado = true;
                return "¡Es un empate!";
            } else {
                cambiarTurno();
                return null; // El juego sigue
            }
        }
    };

    const reset = () => {
        jugadorActual = jugador1;
        juegoTerminado = false;
        Gameboard.reiniciarTablero();
    };

    return { jugarTurno, getJugadorActual, getJuegoTerminado, reset };
})();

// --- MÓDULO DE PANTALLA (DOM) ---
const displayController = (() => {
    const mensajeDiv = document.querySelector("#mensaje");
    const tableroDiv = document.querySelector("#gameboard");
    const restartBtn = document.querySelector("#restart-btn");

    const render = () => {
        const tablero = Gameboard.getTablero();
        tableroDiv.innerHTML = ""; // Limpiar

        tablero.forEach((marca, index) => {
            const casilla = document.createElement("div");
            casilla.classList.add("casilla");
            casilla.textContent = marca;

            // Event Listener para cada click
            casilla.addEventListener("click", () => {
                // Si el juego ya terminó o la casilla tiene algo, no hacemos nada
                if (GameController.getJuegoTerminado() || marca !== " ") return;

                const resultado = GameController.jugarTurno(index);
                
                if (resultado) {
                    mensajeDiv.textContent = resultado; // Mostrar ganador
                }
                
                render(); // Volver a pintar
            });

            tableroDiv.appendChild(casilla);
        });
    };

    // Botón de reinicio
    restartBtn.addEventListener("click", () => {
        GameController.reset();
        mensajeDiv.textContent = ""; // Borrar mensaje de ganador
        render();
    });

    // Render inicial
    render();

    return { render };
})();
