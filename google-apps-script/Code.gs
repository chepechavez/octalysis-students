/**
 * ============================================================================
 * OCTALYSIS STUDENTS — BACKEND MULTI-SALA EN GOOGLE APPS SCRIPT (v2.4.1)
 * ============================================================================
 * Este script convierte cualquier hoja de cálculo de Google (Google Sheet) en
 * un servidor gratuito y sin caducidad para Octalysis Students.
 *
 * Sirve tanto como:
 *   1. Hoja maestra para el modo rápido (múltiples salas aisladas por código).
 *   2. Hoja personal de un docente que prefiera guardar los datos en su Drive.
 *
 * INSTRUCCIONES DE DESPLIEGUE (1 MINUTO):
 *   1. Crea una hoja de cálculo nueva en Google Sheets.
 *   2. Ve al menú Extensiones > Apps Script.
 *   3. Borra el contenido de Código.gs, pega todo este archivo y pulsa GUARDAR (💾 Ctrl+S).
 *   4. Haz clic en "Implementar" (arriba a la derecha) > "Nueva implementación".
 *   5. En tipo, elige "Aplicación web".
 *   6. En "Ejecutar como", selecciona "Yo".
 *   7. En "Quién tiene acceso", selecciona "Cualquier persona" (acceso público sin login).
 *   8. Haz clic en "Implementar", autoriza los permisos y copia la URL (/exec).
 * ============================================================================
 */

const SHEET_ROOMS = 'Salas';
const SHEET_SUBMISSIONS = 'Respuestas';

/**
 * Normaliza un texto para comparaciones de nombres de sala sin tildes ni mayúsculas.
 */
function normalizeText_(str) {
  return String(str || '')
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ');
}

function sanitizeTextField_(val, maxLen) {
  var limit = maxLen || 100;
  return String(val === undefined || val === null ? '' : val)
    .replace(/<[^>]*>/g, '')
    .replace(/[\u0000-\u001F\u007F]+/g, ' ')
    .replace(/\s{2,}/g, ' ')
    .trim()
    .slice(0, limit);
}

function sanitizeSheetCell_(val, maxLen) {
  var clean = sanitizeTextField_(val, maxLen || 250);
  if (/^[\s]*[=+\-@]/.test(clean)) {
    return "'" + clean;
  }
  return clean;
}

function clampNumber_(val, minVal, maxVal, fallback) {
  var num = Number(val);
  if (!isFinite(num)) return fallback;
  return Math.min(maxVal, Math.max(minVal, Math.round(num * 10) / 10));
}

/**
 * Inicializa las pestañas "Salas" y "Respuestas" si aún no existen,
 * y sitúa "Respuestas" en primer lugar para que el docente vea la tabla de inmediato.
 */
function ensureSheets_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) {
    throw new Error('Este script debe crearse desde una hoja de Google Sheets (Extensiones > Apps Script).');
  }

  let subsSheet = ss.getSheetByName(SHEET_SUBMISSIONS);
  if (!subsSheet) {
    subsSheet = ss.insertSheet(SHEET_SUBMISSIONS, 0);
    subsSheet.appendRow([
      'id_respuesta',
      'fecha_hora',
      'codigo_sala',
      'estudiante',
      'cedula',
      'correo',
      'prioridad_1',
      'prioridad_2',
      'prioridad_3',
      'mecanicas_elegidas',
      'CD1',
      'CD2',
      'CD3',
      'CD4',
      'CD5',
      'CD6',
      'CD7',
      'CD8',
      'pct_sombrero_blanco',
      'pct_sombrero_negro',
      'pct_intrinseca',
      'pct_extrinseca',
      'arquetipo',
      'payload_json'
    ]);
    subsSheet.getRange(1, 1, 1, 24).setFontWeight('bold').setBackground('#d9ead3');
    subsSheet.setFrozenRows(1);
  }

  let roomsSheet = ss.getSheetByName(SHEET_ROOMS);
  if (!roomsSheet) {
    roomsSheet = ss.insertSheet(SHEET_ROOMS, 1);
    roomsSheet.appendRow([
      'codigo_sala',
      'nombre_curso',
      'pin_hash',
      'requiere_cedula',
      'requiere_correo',
      'creada_en',
      'actualizada_en'
    ]);
    roomsSheet.getRange(1, 1, 1, 7).setFontWeight('bold').setBackground('#cfe2f3');
    roomsSheet.setFrozenRows(1);
  }

  return { roomsSheet, subsSheet };
}

/**
 * Construye una respuesta JSON compatible con CORS.
 */
function jsonResponse_(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

/**
 * Convierte una fila de la pestaña Salas en objeto de configuración.
 */
function rowToRoomObj_(row) {
  return {
    code: String(row[0] || '').trim().toUpperCase(),
    name: String(row[1] || ''),
    pinHash: String(row[2] || ''),
    requireCedula: row[3] === true || String(row[3]).toLowerCase() === 'true',
    requireEmail: row[4] === true || String(row[4]).toLowerCase() === 'true',
    createdAt: String(row[5] || ''),
    updatedAt: String(row[6] || '')
  };
}

/**
 * Atiende consultas GET:
 *   - ?action=ping
 *   - ?action=listRooms (o ?action=searchRooms&query=...)
 *   - ?action=getRoom&roomId=OCTA-123 (también busca por nombre si no coincide código exacto)
 */
function doGet(e) {
  try {
    const params = (e && e.parameter) ? e.parameter : {};
    const action = params.action || 'getRoom';

    if (action === 'ping') {
      ensureSheets_();
      return jsonResponse_({
        ok: true,
        service: 'Octalysis Students Backend',
        version: '2.4.1'
      });
    }

    const sheets = ensureSheets_();
    const roomRows = sheets.roomsSheet.getDataRange().getValues();

    // Listar o buscar salas por código o nombre de asignatura
    if (action === 'listRooms' || action === 'searchRooms') {
      const qNorm = normalizeText_(params.query || params.roomName || '');
      const rooms = [];
      for (let i = 1; i < roomRows.length; i++) {
        const rObj = rowToRoomObj_(roomRows[i]);
        if (!rObj.code || rObj.code === 'OCTA-INDEX') continue;
        if (!qNorm || normalizeText_(rObj.code).indexOf(qNorm) !== -1 || normalizeText_(rObj.name).indexOf(qNorm) !== -1) {
          rooms.push(rObj);
        }
      }
      return jsonResponse_({ ok: true, rooms: rooms });
    }

    const rawQuery = String(params.roomId || params.sala || params.roomName || '').trim();
    const roomId = rawQuery.toUpperCase();
    if (!rawQuery) {
      return jsonResponse_({ ok: false, error: 'Falta el parámetro roomId o nombre de sala.' });
    }

    // 1. Buscar configuración de la sala (primero por código exacto, luego por nombre exacto)
    let roomConfig = null;
    const matchingRooms = [];
    const queryNorm = normalizeText_(rawQuery);

    for (let i = 1; i < roomRows.length; i++) {
      const candidate = rowToRoomObj_(roomRows[i]);
      if (!candidate.code) continue;
      if (candidate.code === roomId) {
        roomConfig = candidate;
        break;
      }
      if (candidate.code !== 'OCTA-INDEX') {
        const nameNorm = normalizeText_(candidate.name);
        if (nameNorm === queryNorm || nameNorm.indexOf(queryNorm) !== -1) {
          matchingRooms.push(candidate);
        }
      }
    }

    if (!roomConfig && matchingRooms.length === 1) {
      roomConfig = matchingRooms[0];
    }

    const activeCode = roomConfig ? roomConfig.code : roomId;

    // 2. Buscar respuestas asociadas únicamente a esta sala
    const submissions = [];
    if (activeCode && activeCode !== 'OCTA-INDEX') {
      const subRows = sheets.subsSheet.getDataRange().getValues();
      for (let j = 1; j < subRows.length; j++) {
        if (String(subRows[j][2]).trim().toUpperCase() === activeCode) {
          const rawJson = subRows[j][23];
          if (rawJson) {
            try {
              submissions.push(JSON.parse(rawJson));
              continue;
            } catch (parseErr) {
              // Reconstruir desde columnas si el JSON fue editado manualmente
            }
          }
          submissions.push({
            id: String(subRows[j][0]),
            timestamp: String(subRows[j][1]),
            roomId: activeCode,
            studentName: String(subRows[j][3]),
            cedula: String(subRows[j][4] || 'N/A'),
            email: String(subRows[j][5] || 'N/A'),
            priority1: subRows[j][6] ? { id: 0, name: String(subRows[j][6]), cd: 1 } : null,
            priority2: subRows[j][7] ? { id: 0, name: String(subRows[j][7]), cd: 1 } : null,
            priority3: subRows[j][8] ? { id: 0, name: String(subRows[j][8]), cd: 1 } : null,
            selectedMechanics: String(subRows[j][9] || '')
              .split(' | ')
              .filter(Boolean)
              .map(function(n) { return { id: 0, name: n, cd: 1 }; }),
            cdTotals: {
              1: Number(subRows[j][10]) || 0,
              2: Number(subRows[j][11]) || 0,
              3: Number(subRows[j][12]) || 0,
              4: Number(subRows[j][13]) || 0,
              5: Number(subRows[j][14]) || 0,
              6: Number(subRows[j][15]) || 0,
              7: Number(subRows[j][16]) || 0,
              8: Number(subRows[j][17]) || 0
            },
            pctWhite: Number(subRows[j][18]) || 50,
            pctBlack: Number(subRows[j][19]) || 50,
            pctIntrinsic: Number(subRows[j][20]) || 50,
            pctExtrinsic: Number(subRows[j][21]) || 50,
            archetype: String(subRows[j][22] || '')
          });
        }
      }
    }

    return jsonResponse_({
      ok: true,
      room: roomConfig,
      matches: matchingRooms,
      submissions: submissions
    });
  } catch (err) {
    return jsonResponse_({ ok: false, error: String(err) });
  }
}

/**
 * Atiende peticiones POST:
 *   - action: 'saveRoom'
 *   - action: 'submitSurvey'
 *   - action: 'deleteRoom'
 */
function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);

  try {
    const rawBody = (e && e.postData && e.postData.contents) ? e.postData.contents : '{}';
    const body = JSON.parse(rawBody);
    const action = body.action || 'submitSurvey';
    const { roomsSheet, subsSheet } = ensureSheets_();
    const nowIso = new Date().toISOString();

    // 1. CREAR O ACTUALIZAR CONFIGURACIÓN DE SALA
    if (action === 'saveRoom') {
      const room = body.room || {};
      const code = sanitizeTextField_(room.code || '', 24).toUpperCase();
      if (!code) {
        return jsonResponse_({ ok: false, error: 'Código de sala inválido.' });
      }
      const safeRoomName = (code === 'OCTA-INDEX')
        ? String(room.name || '')
        : sanitizeSheetCell_(room.name || '', 80);
      const safePinHash = sanitizeTextField_(room.pinHash || '', 64);

      const rows = roomsSheet.getDataRange().getValues();
      let foundRowIdx = -1;
      let existingHash = '';
      const targetNameNorm = normalizeText_(room.name);

      for (let i = 1; i < rows.length; i++) {
        const rowCode = String(rows[i][0]).trim().toUpperCase();
        if (rowCode === code) {
          foundRowIdx = i + 1;
          existingHash = String(rows[i][2] || '');
          break;
        }
        if (body.checkDuplicateName && code !== 'OCTA-INDEX' && rowCode !== 'OCTA-INDEX') {
          if (normalizeText_(rows[i][1]) === targetNameNorm && targetNameNorm !== '') {
            return jsonResponse_({
              ok: false,
              duplicateName: true,
              existingCode: rowCode,
              error: 'Ya existe una sala con ese nombre.'
            });
          }
        }
      }

      if (foundRowIdx > 0) {
        // Verificar autorización si ya tenía un pinHash registrado
        const authHash = String(body.authPinHash || room.pinHash || '');
        if (existingHash && existingHash !== authHash) {
          return jsonResponse_({ ok: false, error: 'No autorizado para modificar esta sala.' });
        }
        roomsSheet.getRange(foundRowIdx, 2, 1, 6).setValues([[
          safeRoomName,
          safePinHash || existingHash,
          Boolean(room.requireCedula),
          Boolean(room.requireEmail),
          String(room.createdAt || nowIso),
          nowIso
        ]]);
      } else {
        roomsSheet.appendRow([
          code,
          safeRoomName,
          safePinHash,
          Boolean(room.requireCedula),
          Boolean(room.requireEmail),
          String(room.createdAt || nowIso),
          nowIso
        ]);
      }

      return jsonResponse_({ ok: true, code: code });
    }

    // 2. ELIMINAR / VACIAR DATOS DE UNA SALA (SOLICITADO POR SU DOCENTE)
    if (action === 'deleteRoom') {
      const code = String(body.roomId || '').trim().toUpperCase();
      const authHash = String(body.authPinHash || '');
      const deleteConfigToo = Boolean(body.deleteConfig);

      if (!code || !authHash) {
        return jsonResponse_({ ok: false, error: 'Faltan credenciales de la sala.' });
      }

      const roomRows = roomsSheet.getDataRange().getValues();
      let roomRowIdx = -1;
      for (let i = 1; i < roomRows.length; i++) {
        if (String(roomRows[i][0]).trim().toUpperCase() === code) {
          if (String(roomRows[i][2] || '') !== authHash) {
            return jsonResponse_({ ok: false, error: 'PIN no válido para eliminar esta sala.' });
          }
          roomRowIdx = i + 1;
          break;
        }
      }

      // Borrar respuestas de abajo hacia arriba para no desplazar índices
      const subRows = subsSheet.getDataRange().getValues();
      let deletedCount = 0;
      for (let j = subRows.length - 1; j >= 1; j--) {
        if (String(subRows[j][2]).trim().toUpperCase() === code) {
          subsSheet.deleteRow(j + 1);
          deletedCount++;
        }
      }

      if (deleteConfigToo && roomRowIdx > 0) {
        roomsSheet.deleteRow(roomRowIdx);
      }

      return jsonResponse_({ ok: true, deletedSubmissions: deletedCount });
    }

    // 3. REGISTRAR RESPUESTA DE ESTUDIANTE (submitSurvey o payload directo)
    const sub = body.submission || body;
    const roomId = sanitizeTextField_(sub.roomId || '', 24).toUpperCase();
    if (!roomId) {
      return jsonResponse_({ ok: false, error: 'Falta roomId en la respuesta.' });
    }

    const cleanStudentName = sanitizeTextField_(sub.studentName || 'Estudiante', 45) || 'Estudiante';
    const cleanCedula = sanitizeTextField_(sub.cedula || 'N/A', 30) || 'N/A';
    const cleanEmail = sanitizeTextField_(sub.email || 'N/A', 100) || 'N/A';
    const cleanArchetype = sanitizeTextField_(sub.archetype || '', 100);
    const cleanId = sanitizeTextField_(sub.id || ('sub_' + new Date().getTime()), 64);
    const cleanTimestamp = sanitizeTextField_(sub.timestamp || nowIso, 64);
    const cleanP1Name = sub.priority1 ? sanitizeTextField_(sub.priority1.name || '', 120) : '';
    const cleanP2Name = sub.priority2 ? sanitizeTextField_(sub.priority2.name || '', 120) : '';
    const cleanP3Name = sub.priority3 ? sanitizeTextField_(sub.priority3.name || '', 120) : '';

    const cd = sub.cdTotals || {};
    const safeCdTotals = {
      1: clampNumber_(cd[1], 0, 100, 0),
      2: clampNumber_(cd[2], 0, 100, 0),
      3: clampNumber_(cd[3], 0, 100, 0),
      4: clampNumber_(cd[4], 0, 100, 0),
      5: clampNumber_(cd[5], 0, 100, 0),
      6: clampNumber_(cd[6], 0, 100, 0),
      7: clampNumber_(cd[7], 0, 100, 0),
      8: clampNumber_(cd[8], 0, 100, 0)
    };
    const safePctWhite = clampNumber_(sub.pctWhite, 0, 100, 50);
    const safePctBlack = clampNumber_(sub.pctBlack, 0, 100, 50);
    const safePctInt = clampNumber_(sub.pctIntrinsic, 0, 100, 50);
    const safePctExt = clampNumber_(sub.pctExtrinsic, 0, 100, 50);

    const safeMechs = Array.isArray(sub.selectedMechanics)
      ? sub.selectedMechanics.slice(0, 6).map(function(m) {
          if (m && typeof m === 'object') {
            return {
              id: Number(m.id) || 0,
              name: sanitizeTextField_(m.name || '', 120),
              cd: clampNumber_(m.cd, 1, 8, 1)
            };
          }
          return { id: 0, name: sanitizeTextField_(m, 120), cd: 1 };
        })
      : [];
    const mechNames = safeMechs.map(function(m) { return m.name; }).join(' | ');

    const safePayload = {
      id: cleanId,
      roomId: roomId,
      timestamp: cleanTimestamp,
      studentName: cleanStudentName,
      cedula: cleanCedula,
      email: cleanEmail,
      selectedMechanics: safeMechs,
      priority1: sub.priority1 ? { id: Number(sub.priority1.id) || 0, name: cleanP1Name, cd: clampNumber_(sub.priority1.cd, 1, 8, 1) } : null,
      priority2: sub.priority2 ? { id: Number(sub.priority2.id) || 0, name: cleanP2Name, cd: clampNumber_(sub.priority2.cd, 1, 8, 1) } : null,
      priority3: sub.priority3 ? { id: Number(sub.priority3.id) || 0, name: cleanP3Name, cd: clampNumber_(sub.priority3.cd, 1, 8, 1) } : null,
      cdTotals: safeCdTotals,
      pctWhite: safePctWhite,
      pctBlack: safePctBlack,
      pctIntrinsic: safePctInt,
      pctExtrinsic: safePctExt,
      archetype: cleanArchetype
    };

    const rowValues = [
      sanitizeSheetCell_(cleanId, 64),
      sanitizeSheetCell_(cleanTimestamp, 64),
      sanitizeSheetCell_(roomId, 24),
      sanitizeSheetCell_(cleanStudentName, 45),
      sanitizeSheetCell_(cleanCedula, 30),
      sanitizeSheetCell_(cleanEmail, 100),
      sanitizeSheetCell_(cleanP1Name, 120),
      sanitizeSheetCell_(cleanP2Name, 120),
      sanitizeSheetCell_(cleanP3Name, 120),
      sanitizeSheetCell_(mechNames, 800),
      safeCdTotals[1],
      safeCdTotals[2],
      safeCdTotals[3],
      safeCdTotals[4],
      safeCdTotals[5],
      safeCdTotals[6],
      safeCdTotals[7],
      safeCdTotals[8],
      safePctWhite,
      safePctBlack,
      safePctInt,
      safePctExt,
      sanitizeSheetCell_(cleanArchetype, 100),
      JSON.stringify(safePayload)
    ];

    // Desduplicar si el mismo estudiante (por sessionToken o cédula o nombre exacto en la misma sala) reenvía
    const subRows = subsSheet.getDataRange().getValues();
    let existingSubRow = -1;
    const subKey = (cleanCedula && cleanCedula !== 'N/A')
      ? ('ced:' + cleanCedula.toLowerCase())
      : ('nick:' + cleanStudentName.toLowerCase());

    for (let k = 1; k < subRows.length; k++) {
      if (String(subRows[k][2]).trim().toUpperCase() === roomId) {
        const rowCed = String(subRows[k][4] || '').trim().toLowerCase();
        const rowNick = String(subRows[k][3] || '').trim().toLowerCase();
        const rowKey = (rowCed && rowCed !== 'n/a') ? ('ced:' + rowCed) : ('nick:' + rowNick);
        if (String(subRows[k][0]) === cleanId || (subKey && rowKey === subKey)) {
          existingSubRow = k + 1;
          break;
        }
      }
    }

    if (existingSubRow > 0) {
      subsSheet.getRange(existingSubRow, 1, 1, rowValues.length).setValues([rowValues]);
    } else {
      subsSheet.appendRow(rowValues);
    }

    return jsonResponse_({ ok: true, id: rowValues[0] });
  } catch (err) {
    return jsonResponse_({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}
