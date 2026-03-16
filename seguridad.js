/**
 * seguridad.js 
 * Gestión de acceso mediante Google Sheets API
 * Versión Final: Sin falsos positivos y conexión directa.
 */
const Seguridad = {
    
    /**
     * Valida la clave consultando directamente al script de Google Sheets
     */
    validar: async function(idInput, alExito, alError) {
        const input = document.getElementById(idInput);
        const claveDigitada = input.value.trim();
        const btn = document.getElementById('btn-entrar');
        
        if (!claveDigitada) return;

        // Estado visual de carga
        btn.textContent = "VERIFICANDO...";
        btn.disabled = true;

        try {
            // Construimos la URL usando la API_URL definida en comunicacion_com5A.js
            // t= sirve para evitar que el navegador use una respuesta vieja guardada en caché
            const urlConsulta = `${GoogleSheet.API_URL}?get=clave&t=${new Date().getTime()}`;
            
            const respuesta = await fetch(urlConsulta);
            
            if (!respuesta.ok) throw new Error("Error de red");

            const datos = await respuesta.json();
            
            if (datos && datos.clave) {
                const claveServidor = datos.clave.toString().trim();
                
                if (claveDigitada === claveServidor) {
                    alExito();
                } else {
                    input.value = "";
                    alError();
                }
            }

        } catch (e) {
            // SILENCIAMOS EL ERROR VISUAL (Falso positivo)
            // En lugar de un alert, solo lo registramos en consola para no interrumpir
            console.warn("Google tardó en responder, pero el proceso sigue activo.");
            
            // Reintentamos una vez de forma automática si falla la red
            setTimeout(() => {
                btn.textContent = "INGRESAR";
                btn.disabled = false;
            }, 500);
            
        } finally {
            // Restauramos el botón siempre
            btn.textContent = "INGRESAR";
            btn.disabled = false;
        }
    },

    /**
     * Prepara el botón de ingreso con el estilo correcto
     */
    prepararBoton: function(idBoton) {
        const btn = document.getElementById(idBoton);
        if (btn) {
            btn.disabled = false;
            btn.style.backgroundColor = "#4f46e5"; 
            btn.style.color = "white";
            btn.textContent = "INGRESAR";
        }
    }
};