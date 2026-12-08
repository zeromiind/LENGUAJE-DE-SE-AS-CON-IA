
// =====================================
// ELEMENTOS HTML
// =====================================

const video = document.getElementById("video");
const boton = document.getElementById("btn-camera");
const botonDetener = document.getElementById("btn-stop");
const mensaje = document.getElementById("camera-message");
const resultado = document.querySelector(".result");

// =====================================
// CONFIGURACIÓN DEL MODELO
// =====================================

const URL = "https://teachablemachine.withgoogle.com/models/ECYNpdgLu/";
const CONFIDENCE_THRESHOLD = 0.8;
const CONSECUTIVE_FRAMES = 3;

const VOCALES = {
    vocal_a: "A",
    vocal_e: "E",
    vocal_i: "I",
    vocal_o: "O",
    vocal_u: "U"
};

let modelo = null;
let stream = null;
let analizando = false;
let animationFrameId = null;
let ultimaClase = null;
let conteoFrames = 0;

// =====================================
// CARGAR MODELO
// =====================================

async function cargarModelo() {
    if (modelo) return modelo;

    try {
        modelo = await tmImage.load(
            URL + "model.json",
            URL + "metadata.json"
        );
        console.log("Modelo cargado correctamente");
    } catch (error) {
        console.error("Error al cargar el modelo:", error);
    }

    return modelo;
}

// =====================================
// ACTIVAR Y DETENER CÁMARA
// =====================================

boton.addEventListener("click", async () => {
    boton.disabled = true;

    try {
        if (!modelo) {
            mensaje.textContent = "Cargando modelo...";
            await cargarModelo();
        }

        if (!modelo) {
            mensaje.textContent = "No se pudo cargar el modelo.";
            boton.disabled = false;
            return;
        }

        stream = await navigator.mediaDevices.getUserMedia({
            video: true,
            audio: false
        });

        video.srcObject = stream;
        await video.play();

        video.style.display = "block";
        mensaje.style.display = "none";
        boton.style.display = "none";
        botonDetener.hidden = false;

        ultimaClase = null;
        conteoFrames = 0;
        analizando = true;

        reconocerSena();
    } catch (error) {
        mensaje.textContent = "No se pudo acceder a la cámara.";
        boton.disabled = false;
        console.error(error);
    }
});

function detenerCamara() {
    analizando = false;

    if (animationFrameId !== null) {
        cancelAnimationFrame(animationFrameId);
        animationFrameId = null;
    }

    if (stream) {
        stream.getTracks().forEach((track) => track.stop());
        stream = null;
    }

    video.srcObject = null;
    video.style.display = "none";
    mensaje.textContent = "La cámara se mostrará aquí";
    mensaje.style.display = "block";
    boton.style.display = "flex";
    boton.disabled = false;
    botonDetener.hidden = true;

    resultado.textContent = "Inicie la cámara";
    ultimaClase = null;
    conteoFrames = 0;
}

botonDetener.addEventListener("click", detenerCamara);

// =====================================
// RECONOCER SEÑAS
// =====================================

async function reconocerSena() {
    if (!analizando || !modelo) return;

    try {
        if (video.readyState >= 2) {
            const predicciones = await modelo.predict(video, true);

            const mejorPrediccion = predicciones.reduce(
                (anterior, actual) =>
                    actual.probability > anterior.probability
                        ? actual
                        : anterior
            );

            if (mejorPrediccion.probability >= CONFIDENCE_THRESHOLD) {
                if (mejorPrediccion.className === ultimaClase) {
                    conteoFrames += 1;
                } else {
                    ultimaClase = mejorPrediccion.className;
                    conteoFrames = 1;
                }

                if (conteoFrames >= CONSECUTIVE_FRAMES) {
                    if (mejorPrediccion.className === "fondo") {
                        resultado.textContent = "Esperando..";
                    } else {
                        resultado.textContent =
                            VOCALES[mejorPrediccion.className] || "No reconocida";
                    }
                }
            } else {
                ultimaClase = null;
                conteoFrames = 0;
                resultado.textContent = "No reconocida";
            }
        }
    } catch (error) {
        console.error("Error en el reconocimiento:", error);
    }

    if (analizando) {
        animationFrameId = requestAnimationFrame(reconocerSena);
    }
}

// =====================================
// INICIAR MODELO AL CARGAR LA PÁGINA
// =====================================

cargarModelo();
