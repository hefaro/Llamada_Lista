/**
 * Servidor de API para Control de Asistencia PWA
 * Configuración: Héctor - Magisterio / Netlify
 */

function doPost(e) {
  // Configuración de CORS para permitir peticiones desde Netlify
  const output = ContentService.createTextOutput();
  
  try {
    const params = JSON.parse(e.postData.contents);
    const action = params.action;
    let result;

    if (action === "getStudents") {
      result = { 
        status: "success", 
        data: getStudentsList() 
      };
    } 
    else if (action === "saveAttendance") {
      const saveStatus = processAttendance(params.data);
      result = { 
        status: "success", 
        message: "Asistencia registrada correctamente",
        details: saveStatus 
      };
    } 
    else {
      result = { status: "error", message: "Acción no reconocida" };
    }

    return output.setMimeType(ContentService.MimeType.JSON)
                 .setContent(JSON.stringify(result));

  } catch (error) {
    return output.setMimeType(ContentService.MimeType.JSON)
                 .setContent(JSON.stringify({ status: "error", message: error.toString() }));
  }
}

// --- FUNCIONES DE APOYO ---

function getStudentsList() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName("Estudiantes");
  // Asume que los nombres están en la Columna A, desde la fila 2
  const values = sheet.getRange("A2:A" + sheet.getLastRow()).getValues();
  return values.flat().filter(String); // Retorna array limpio
}

function processAttendance(attendanceData) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName("Asistencia");
  
  // Si no existe la hoja "Asistencia", la crea
  if (!sheet) {
    sheet = ss.insertSheet("Asistencia");
    sheet.appendRow(["Estudiante"]);
  }

  const today = new Date().toLocaleDateString();
  const headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
  
  // Buscar si la fecha ya tiene una columna, si no, crearla
  let colIndex = headers.indexOf(today) + 1;
  if (colIndex === 0) {
    colIndex = sheet.getLastColumn() + 1;
    sheet.getRange(1, colIndex).setValue(today);
  }

  // Obtener todos los nombres actuales en la hoja de asistencia para saber la fila
  const studentNamesInSheet = sheet.getRange(2, 1, sheet.getLastRow(), 1).getValues().flat();

  attendanceData.forEach(record => {
    let rowIndex = studentNamesInSheet.indexOf(record.name) + 2;
    
    // Si el estudiante no está en la hoja de asistencia, lo agrega al final
    if (rowIndex === 1) { 
      sheet.appendRow([record.name]);
      rowIndex = sheet.getLastRow();
      studentNamesInSheet.push(record.name);
    }
    
    // Guarda el estado (P, F, T) en la celda correspondiente
    sheet.getRange(rowIndex, colIndex).setValue(record.status);
  });

  return "Actualizadas " + attendanceData.length + " entradas.";
}

// Función para probar que el script funciona (opcional)
function doGet() {
  return ContentService.createTextOutput("Servidor de Asistencia Activo. Listo para recibir peticiones de Netlify.");
}