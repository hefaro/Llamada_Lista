//gestionClave.js

/**
 * gestionClave.js
 * Módulo independiente para leer la clave desde la pestaña 'gestion' celda A2.
 */
const GestionClave = {
    /**
     * Obtiene la clave desde el Google Sheet.
     * @returns {Promise<string|null>} La clave encontrada o null si falla.
     */
    obtenerClave: async function() {
        try {
            // Usamos la URL que ya tienes configurada en tu archivo de comunicación
            // t= sirve para forzar la actualización y evitar datos viejos (caché)
            const urlConsulta = `${GoogleSheet.API_URL}?grupo=gestion&t=${new Date().getTime()}`;
            
            const respuesta = await fetch(urlConsulta);
            if (!respuesta.ok) throw new Error("Error de red");

            const datos = await respuesta.json();
            
            // Si el array tiene datos, devolvemos el primero (A2)
            if (Array.isArray(datos) && datos.length > 0 && datos[0] !== "") {
                return datos[0].toString().trim();
            }
            
            return null; // No se encontró dato válido
        } catch (error) {
            console.error("Error en GestionClave:", error);
            return null;
        }
    }
};