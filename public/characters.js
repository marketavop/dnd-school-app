const EDITABLE_FIELDS = new Set([
  'name', 'portrait_path', 'race_code', 'subrace_code', 'class_code', 'level',
  'str', 'dex', 'con', 'int', 'wis', 'cha',
  'xp', 'current_hp', 'max_hp', 'ac', 'ac_note', 'background', 'story_background', 'inventory', 'notes', 'features', 'skill_proficiencies', 'spells', 'spell_slot_state',
]);

function playerRpc(db, token, name, args) {
  if (!token) throw new Error('Chybí session token.');
  return db.rpc(name, { p_session_token: token, ...args }).then(({ data, error }) => {
    if (error) throw error;
    if (!Array.isArray(data) || data.length !== 1) throw new Error('DB nevrátila postavu.');
    return data[0];
  });
}

// Používá již vytvořeného Supabase klienta. NULL vrací beze změny.
export async function loadCharacter(db, characterId, sessionToken = null) {
  try {
    return await playerRpc(db, sessionToken, 'player_character', { p_character_id: characterId });
  } catch (error) {
    console.error('Načtení postavy selhalo:', { characterId, error });
    throw error;
  }
}

// Mění právě jedno povolené pole existujícího řádku; nikdy nevytváří postavu.
export async function updateCharacterField(db, characterId, field, value, sessionToken = null, skillFormat = null) {
  try {
    if (!EDITABLE_FIELDS.has(field)) throw new Error('Nepovolené pole postavy.');
    // undefined by při serializaci zmizelo; prázdná hodnota musí být explicitní NULL.
    if (value === undefined) throw new Error('Hodnota pole nesmí být undefined.');
    if (skillFormat !== null && (field !== 'skill_proficiencies' || skillFormat !== 'states-v1')) throw new Error('Neplatný protokol dovedností.');
    return await playerRpc(db, sessionToken, 'player_update_character', { p_character_id: characterId, p_patch: { [field]: value },
      ...(field === 'features' ? { p_skill_format: null, p_features_format: 'features-v1' }
        : skillFormat === 'states-v1' ? { p_skill_format: skillFormat } : {}) });
  } catch (error) {
    console.error('Uložení pole postavy selhalo:', { characterId, field, error });
    throw error;
  }
}

// Pouze snížení maxima a korekce current HP v jednom atomickém UPDATE.
export async function lowerCharacterHp(db, characterId, maxHp, sessionToken = null) {
  try {
    if (!Number.isInteger(maxHp) || maxHp < 0) throw new Error('Neplatné maximum HP.');
    return await playerRpc(db, sessionToken, 'player_update_character', { p_character_id: characterId, p_patch: { max_hp: maxHp } });
  } catch (error) {
    console.error('Snížení maxima HP selhalo:', { characterId, error });
    throw error;
  }
}
