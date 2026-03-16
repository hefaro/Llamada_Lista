// Usamos la URL que ya tienes configurada en comunicacion_com5A.js
const URL_API = GoogleSheet.API_URL; 

const listaAlumnos = document.getElementById('lista-alumnos');
const btnGuardar = document.getElementById('btn-guardar');

/**
 * Trae los estudiantes usando la lógica exacta de la plataforma original
 */
async function cargarEstudiantesPorGrupo(grupo) {
    listaAlumnos.innerHTML = "<p class='text-center animate-pulse'>Buscando estudiantes en Google Sheets...</p>";
    
    try {
        // Usamos la función original. El [nombres] extrae el primer elemento del array que devuelve
        const [nombres] = await GoogleSheet.obtenerNombres(grupo);
        
        if (!nombres || nombres.length === 0) {
            listaAlumnos.innerHTML = `<p class='text-center text-red-500'>No se encontraron nombres en la pestaña "${grupo}"</p>`;
            return;
        }

        dibujarLista(nombres);
    } catch (error) {
        console.error("Error al cargar:", error);
        listaAlumnos.innerHTML = "<p class='text-center text-red-500'>Error de conexión con la base de datos</p>";
    }
}

// Función para dibujar la lista con etiquetas completas
function dibujarLista(nombres) {
    listaAlumnos.innerHTML = "";
    nombres.forEach((nombre, i) => {
        const div = document.createElement('div');
        div.className = "bg-white p-4 rounded-xl shadow-sm flex flex-col gap-3 border border-gray-100 mb-3";
        div.innerHTML = `
            <span class="font-bold text-gray-700">${nombre}</span>
            <div class="flex gap-2">
                ${[
                    {id: "Presente", val: "Presente"}, 
                    {id: "Falta", val: "Ausente"}, 
                    {id: "Tarde", val: "Tarde"}
                ].map(estado => `
                    <label class="flex-1 text-center">
                        <input type="radio" name="al-${i}" value="${estado.val}" class="hidden peer" ${estado.id === 'Presente' ? 'checked' : ''}>
                        <div class="border-2 border-gray-100 py-2 rounded-lg font-bold text-gray-400 cursor-pointer peer-checked:bg-indigo-600 peer-checked:text-white peer-checked:border-indigo-600 transition-all text-sm">
                            ${estado.id}
                        </div>
                    </label>
                `).join('')}
            </div>`;
        listaAlumnos.appendChild(div);
    });
}

// Lógica de guardado con cambio de color en el botón
btnGuardar.addEventListener('click', async () => {
    const grupo = document.getElementById('select-grupo').value;
    const clase = document.getElementById('select-clase').value;
    
    // Formato: clase1_10-03-2026
    const hoy = new Date();
    const dia = hoy.getDate().toString().padStart(2, '0');
    const mes = (hoy.getMonth() + 1).toString().padStart(2, '0');
    const anio = hoy.getFullYear();
    const columnaDinamica = `${clase}_${dia}-${mes}-${anio}`;

    const cards = listaAlumnos.querySelectorAll('.bg-white');
    const asistenciaTotal = {};
    
    cards.forEach(card => {
        const nombre = card.querySelector('span').textContent.trim();
        const estado = card.querySelector('input:checked').value;
        asistenciaTotal[nombre] = estado; // Guardará "Presente", "Ausente" o "Tarde"
    });

    // --- CAMBIO VISUAL DEL BOTÓN ---
    const colorOriginal = "bg-slate-900";
    btnGuardar.textContent = "⌛ PROCESANDO...";
    btnGuardar.classList.remove(colorOriginal);
    btnGuardar.classList.add("bg-amber-500");
    btnGuardar.disabled = true;

    try {
        await GoogleSheet.guardarResultado(GoogleSheet.API_URL, {
            accion: "asistencia_masiva",
            grupo: grupo,
            juego: columnaDinamica,
            datos: asistenciaTotal
        });
        
        // ÉXITO: Botón verde
        btnGuardar.textContent = "✅ ¡GUARDADO CON ÉXITO!";
        btnGuardar.classList.remove("bg-amber-500");
        btnGuardar.classList.add("bg-emerald-500");

        // Regresar al estado original después de 3 segundos
        setTimeout(() => {
            btnGuardar.textContent = "REGISTRAR EN GOOGLE SHEETS";
            btnGuardar.classList.remove("bg-emerald-500");
            btnGuardar.classList.add(colorOriginal);
            btnGuardar.disabled = false;
        }, 3000);

    } catch (e) {
        btnGuardar.textContent = "❌ ERROR AL GUARDAR";
        btnGuardar.classList.remove("bg-amber-500");
        btnGuardar.classList.add("bg-red-600");
        
        setTimeout(() => {
            btnGuardar.textContent = "REINTENTAR REGISTRO";
            btnGuardar.classList.remove("bg-red-600");
            btnGuardar.classList.add(colorOriginal);
            btnGuardar.disabled = false;
        }, 3000);
    }
});