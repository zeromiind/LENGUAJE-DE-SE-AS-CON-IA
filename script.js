
// =====================================
// ELEMENTOS HTML
// =====================================

const video = document.getElementById("video");
const boton = document.getElementById("btn-camera");
const mensaje = document.getElementById("camera-message");
const resultado = document.querySelector(".result");

// =====================================
// CONFIGURACIÓN DEL MODELO
// =====================================

const URL = "https://teachablemachine.withgoogle.com/models/rGS4yZImU/";

let modelo = null;
let stream = null;
let analizando = false;

// =====================================
// CARGAR MODELO
// =====================================

async function cargarModelo() {
    try {
        modelo = await tmImage.load(
            URL + "model.json",
            URL + "metadata.json"
        );

        console.log("Modelo cargado correctamente");

    } catch (error) {
        console.error("Error al cargar el modelo:", error);
    }
}

// =====================================
// ACTIVAR CÁMARA
// =====================================

boton.addEventListener("click", async () => {
    try {
        if (!modelo) {
            mensaje.textContent = "Cargando modelo...";
            await cargarModelo();
        }

        if (!modelo) {
            mensaje.textContent = "No se pudo cargar el modelo.";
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

        analizando = true;

        reconocerSena();

    } catch (error) {
        mensaje.textContent = "No se pudo acceder a la cámara.";
        console.error(error);
    }
});

// =====================================
// RECONOCER SEÑAS
// =====================================

async function reconocerSena() {

    if (!analizando || !modelo) return;

    try {
        const predicciones = await modelo.predict(video);

        const mejorPrediccion = predicciones.reduce(
            (anterior, actual) =>
                actual.probability > anterior.probability
                    ? actual
                    : anterior
        );

        const vocales = {
            vocal_a: "A",
            vocal_e: "E",
            vocal_i: "I",
            vocal_o: "O",
            vocal_u: "U"
        };

        resultado.textContent =
            vocales[mejorPrediccion.className] || "No reconocida";

    } catch (error) {
        console.error("Error en el reconocimiento:", error);
    }

    if (analizando) {
        requestAnimationFrame(reconocerSena);
    }
}

// =====================================
// INICIAR MODELO AL CARGAR LA PÁGINA
// =====================================

cargarModelo();
